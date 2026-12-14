import dotenv from 'dotenv';
import { neon } from '@neondatabase/serverless';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import type { HistoryEntry } from '../src/store/useHistoryStore';

dotenv.config({ path: ['.env.local', '.env'] });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('Falta DATABASE_URL. Configúrala en .env.local o en el entorno del servidor.');
}

const sql = neon(databaseUrl);
const app = express();
const sessionCookie = 'optigraf_session';
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isProduction =
  process.env.NODE_ENV === 'production' || process.argv.includes('--production');

app.disable('x-powered-by');
app.use(express.json({ limit: '5mb' }));

function ownerIdFor(req: Request, res: Response): string {
  const cookieValue = req
    .header('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${sessionCookie}=`))
    ?.slice(sessionCookie.length + 1);

  if (cookieValue && uuidPattern.test(cookieValue)) return cookieValue;

  const ownerId = crypto.randomUUID();
  const secure = isProduction ? '; Secure' : '';
  res.append(
    'Set-Cookie',
    `${sessionCookie}=${ownerId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`
  );
  return ownerId;
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const entry = value as Partial<HistoryEntry>;
  return (
    typeof entry.id === 'string' && entry.id.length > 0 && entry.id.length <= 128 &&
    typeof entry.nombre === 'string' && entry.nombre.trim().length > 0 && entry.nombre.length <= 200 &&
    typeof entry.fecha === 'string' && Number.isInteger(entry.metodoId) &&
    typeof entry.metodoNombre === 'string' && typeof entry.categoria === 'string' &&
    Array.isArray(entry.pasos) && entry.datosEntrada !== undefined &&
    Boolean(
      entry.resultado && typeof entry.resultado === 'object' &&
      typeof entry.resultado.valor === 'string' &&
      typeof entry.resultado.interpretacion === 'string' &&
      typeof entry.resultado.variables === 'object' && entry.resultado.variables !== null
    )
  );
}

app.get('/api/health', async (_req, res) => {
  try {
    await sql`SELECT 1`;
    res.json({ ok: true, database: 'connected' });
  } catch {
    res.status(503).json({ ok: false, database: 'unavailable' });
  }
});

app.get('/api/history', async (req, res) => {
  try {
    const ownerId = ownerIdFor(req, res);
    const rows = (await sql`
      SELECT entry
      FROM optigraf_history
      WHERE owner_id = ${ownerId}::uuid
      ORDER BY created_at DESC
    `) as Array<{ entry: HistoryEntry }>;
    res.json(rows.map((row) => row.entry));
  } catch {
    res.status(500).json({ error: 'No se pudo cargar el historial.' });
  }
});

app.post('/api/history', async (req, res) => {
  if (!isHistoryEntry(req.body?.entry)) {
    res.status(400).json({ error: 'El ejercicio enviado no tiene un formato válido.' });
    return;
  }

  try {
    const ownerId = ownerIdFor(req, res);
    const entry = req.body.entry;
    await sql`
      INSERT INTO optigraf_history (owner_id, entry_id, entry, created_at)
      VALUES (${ownerId}::uuid, ${entry.id}, ${JSON.stringify(entry)}::jsonb, now())
      ON CONFLICT (owner_id, entry_id)
      DO UPDATE SET entry = EXCLUDED.entry, updated_at = now()
    `;
    res.status(201).json({ ok: true });
  } catch {
    res.status(500).json({ error: 'No se pudo guardar el ejercicio.' });
  }
});

app.patch('/api/history/:id', async (req, res) => {
  const nombre = req.body?.nombre;
  if (typeof nombre !== 'string' || !nombre.trim() || nombre.length > 200) {
    res.status(400).json({ error: 'El nombre debe tener entre 1 y 200 caracteres.' });
    return;
  }

  try {
    const ownerId = ownerIdFor(req, res);
    const rows = await sql`
      UPDATE optigraf_history
      SET entry = jsonb_set(entry, '{nombre}', to_jsonb(${nombre.trim()}::text)), updated_at = now()
      WHERE owner_id = ${ownerId}::uuid AND entry_id = ${req.params.id}
      RETURNING entry_id
    `;
    if (rows.length === 0) res.status(404).json({ error: 'No se encontró el ejercicio.' });
    else res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'No se pudo renombrar el ejercicio.' });
  }
});

app.delete('/api/history/:id', async (req, res) => {
  try {
    const ownerId = ownerIdFor(req, res);
    await sql`
      DELETE FROM optigraf_history
      WHERE owner_id = ${ownerId}::uuid AND entry_id = ${req.params.id}
    `;
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'No se pudo eliminar el ejercicio.' });
  }
});

app.delete('/api/history', async (req, res) => {
  try {
    const ownerId = ownerIdFor(req, res);
    await sql`DELETE FROM optigraf_history WHERE owner_id = ${ownerId}::uuid`;
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'No se pudo vaciar el historial.' });
  }
});

async function start(): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS optigraf_history (
      owner_id UUID NOT NULL,
      entry_id TEXT NOT NULL,
      entry JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (owner_id, entry_id)
    )
  `;

  if (isProduction) {
    const distPath = path.resolve(import.meta.dirname, '../dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => res.sendFile(path.join(distPath, 'index.html')));
  } else if (!process.argv.includes('--api-only')) {
    const vite = await createViteServer({
      configFile: path.resolve(import.meta.dirname, '../vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const defaultPort = process.argv.includes('--api-only') ? 3001 : 3000;
  const port = Number(process.env.PORT ?? defaultPort);
  app.listen(port, '0.0.0.0');
}

void start().catch((error: unknown) => {
  console.error('No se pudo iniciar el servidor de OptiGraf Lab.', error);
  process.exitCode = 1;
});
