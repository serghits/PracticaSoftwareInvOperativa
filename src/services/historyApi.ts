import type { HistoryEntry } from '../store/useHistoryStore';
import { safeGetStorage, safeSetStorage } from '../hooks/useLocalStorage';

const PENDING_KEY = 'optigraf_historial_pendiente';

type PendingOperation =
  | { type: 'save'; entry: HistoryEntry }
  | { type: 'rename'; id: string; nombre: string }
  | { type: 'remove'; id: string }
  | { type: 'clear' };

function isPendingOperation(value: unknown): value is PendingOperation {
  if (!value || typeof value !== 'object') return false;
  const operation = value as Partial<PendingOperation>;
  if (operation.type === 'clear') return true;
  if (operation.type === 'remove') return typeof operation.id === 'string';
  if (operation.type === 'rename') {
    return typeof operation.id === 'string' && typeof operation.nombre === 'string';
  }
  if (operation.type === 'save') {
    const entry = operation.entry;
    return Boolean(entry && typeof entry === 'object' && typeof entry.id === 'string');
  }
  return false;
}

function readPending(): PendingOperation[] {
  try {
    const value: unknown = JSON.parse(safeGetStorage(PENDING_KEY) ?? '[]');
    return Array.isArray(value) ? value.filter(isPendingOperation) : [];
  } catch {
    return [];
  }
}

function writePending(operations: PendingOperation[]): void {
  safeSetStorage(PENDING_KEY, JSON.stringify(operations));
}

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(`/api/history${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function sendOperation(operation: PendingOperation): Promise<boolean> {
  if (operation.type === 'save') {
    const response = await request<{ ok: true }>('', {
      method: 'POST',
      body: JSON.stringify({ entry: operation.entry }),
    });
    return response?.ok === true;
  } else if (operation.type === 'rename') {
    const response = await request<{ ok: true }>(`/${encodeURIComponent(operation.id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ nombre: operation.nombre }),
    });
    return response?.ok === true;
  } else if (operation.type === 'remove') {
    const response = await request<{ ok: true }>(`/${encodeURIComponent(operation.id)}`, {
      method: 'DELETE',
    });
    return response?.ok === true;
  }
  const response = await request<{ ok: true }>('', { method: 'DELETE' });
  return response?.ok === true;
}

let queueFlush: Promise<void> | null = null;

async function flushPending(): Promise<void> {
  if (queueFlush) return queueFlush;
  queueFlush = (async () => {
    while (true) {
      const operation = readPending()[0];
      if (!operation) break;
      if (!(await sendOperation(operation))) break;
      const remaining = readPending();
      remaining.shift();
      writePending(remaining);
    }
  })();
  try {
    await queueFlush;
  } finally {
    queueFlush = null;
  }
}

async function enqueue(operation: PendingOperation): Promise<void> {
  writePending([...readPending(), operation]);
  await flushPending();
}

export const historyApi = {
  list: async () => {
    await flushPending();
    if (readPending().length > 0) return null;
    return request<HistoryEntry[]>('');
  },
  save: (entry: HistoryEntry) => enqueue({ type: 'save', entry }),
  rename: (id: string, nombre: string) => enqueue({ type: 'rename', id, nombre }),
  remove: (id: string) => enqueue({ type: 'remove', id }),
  clear: () => enqueue({ type: 'clear' }),
};
