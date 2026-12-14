import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import type { HistoryEntry } from '../../store/useHistoryStore';
import { DiagramView } from '../diagram';

function formatStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}`;
}

function buildClonedNode(sourceEl: HTMLElement, titleText: string): HTMLElement {
  const clone = sourceEl.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.no-export').forEach((el) => el.remove());

  const wrapper = document.createElement('div');
  wrapper.style.backgroundColor = '#121318';
  wrapper.style.color = '#E3E1E9';
  wrapper.style.fontFamily = 'Lato, sans-serif';
  wrapper.style.padding = '20px';
  wrapper.style.width = '820px';

  const header = document.createElement('div');
  header.style.borderBottom = '1px solid #444651';
  header.style.paddingBottom = '10px';
  header.style.marginBottom = '16px';
  header.style.fontFamily = 'Archivo, sans-serif';
  header.style.fontSize = '13px';
  header.style.color = '#B6C4FF';
  header.textContent = `OptiGraf Lab · ${titleText} · ${new Date().toLocaleDateString('es-ES')}`;

  wrapper.appendChild(header);
  wrapper.appendChild(clone);
  return wrapper;
}

function HistoryPrintView({ entry }: { entry: HistoryEntry }) {
  const varsStr = Object.entries(entry.resultado.variables)
    .map(([k, v]) => `${k} = ${v}`)
    .join(', ');

  return createElement(
    'div',
    {
      style: {
        backgroundColor: '#121318',
        color: '#E3E1E9',
        fontFamily: 'Lato, sans-serif',
        padding: '20px',
        width: '820px',
      },
    },
    createElement(
      'div',
      {
        style: {
          borderBottom: '1px solid #444651',
          paddingBottom: '10px',
          marginBottom: '16px',
          fontFamily: 'Archivo, sans-serif',
          fontSize: '13px',
          color: '#B6C4FF',
        },
      },
      `OptiGraf Lab · ${entry.metodoNombre} · ${entry.fecha}`
    ),
    createElement(
      'h2',
      { style: { fontFamily: 'Archivo, sans-serif', fontSize: '20px', margin: '0 0 12px' } },
      entry.nombre
    ),
    ...entry.pasos.map((p, i) =>
      createElement(
        'div',
        {
          key: i,
          style: {
            backgroundColor: '#1E1F25',
            border: '1px solid #444651',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '10px',
          },
        },
        createElement('div', { style: { fontWeight: 700, fontSize: '13px' } }, `Paso ${i + 1}: ${p.titulo}`),
        createElement('div', { style: { fontSize: '12px', color: '#C5C5D3', marginTop: '4px' } }, p.descripcion),
        p.formula
          ? createElement(
              'pre',
              {
                style: {
                  backgroundColor: '#1A1B21',
                  padding: '6px 8px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  color: '#B6C4FF',
                  marginTop: '6px',
                },
              },
              p.formula
            )
          : null
      )
    ),
    entry.diagramData ? createElement(DiagramView, { data: entry.diagramData }) : null,
    createElement(
      'div',
      {
        style: {
          backgroundColor: '#1A1B21',
          border: '1px solid #10B981',
          borderRadius: '8px',
          padding: '14px',
          marginTop: '12px',
        },
      },
      createElement('div', { style: { fontWeight: 700, fontSize: '16px' } }, `Resultado: Z* = ${entry.resultado.valor}`),
      varsStr
        ? createElement(
            'div',
            { style: { fontFamily: 'Spline Sans Mono, monospace', fontSize: '12px', color: '#62DF7D', marginTop: '4px' } },
            varsStr
          )
        : null,
      createElement('div', { style: { fontSize: '12px', color: '#C5C5D3', marginTop: '4px' } }, entry.resultado.interpretacion)
    )
  );
}

async function mountOffscreenHistory(entry: HistoryEntry): Promise<{ el: HTMLElement; cleanup: () => void }> {
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-9999px';
  host.style.top = '0';
  document.body.appendChild(host);
  const root = createRoot(host);
  root.render(createElement(HistoryPrintView, { entry }));
  await new Promise((r) => window.setTimeout(r, 60));
  return {
    el: host.firstElementChild as HTMLElement,
    cleanup: () => {
      root.unmount();
      host.remove();
    },
  };
}

export async function exportElementToPdf(
  sourceEl: HTMLElement | null,
  methodShortName: string,
  historyEntry?: HistoryEntry
): Promise<void> {
  const filename = `OptiGraf_${methodShortName.replace(/\s+/g, '_')}_${formatStamp()}.pdf`;
  const html2pdfMod = await import('html2pdf.js');
  const html2pdf = html2pdfMod.default;
  await import('jspdf');
  await import('html2canvas');

  let target: HTMLElement;
  let cleanup: () => void = () => {};

  if (historyEntry) {
    const mounted = await mountOffscreenHistory(historyEntry);
    target = mounted.el;
    cleanup = mounted.cleanup;
  } else if (sourceEl) {
    target = buildClonedNode(sourceEl, methodShortName);
  } else {
    throw new Error('No hay contenido disponible para exportar.');
  }

  try {
    await html2pdf()
      .set({
        margin: 10,
        filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, backgroundColor: '#121318' },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .from(target)
      .save();
  } finally {
    cleanup();
  }
}

export async function exportElementToPng(
  sourceEl: HTMLElement | null,
  methodShortName: string,
  historyEntry?: HistoryEntry
): Promise<void> {
  const filename = `OptiGraf_${methodShortName.replace(/\s+/g, '_')}_${formatStamp()}.png`;
  const html2canvasMod = await import('html2canvas');
  const html2canvas = html2canvasMod.default;

  let target: HTMLElement;
  let cleanup: () => void;

  if (historyEntry) {
    const mounted = await mountOffscreenHistory(historyEntry);
    target = mounted.el;
    cleanup = mounted.cleanup;
  } else if (sourceEl) {
    const clone = buildClonedNode(sourceEl, methodShortName);
    clone.style.position = 'fixed';
    clone.style.left = '-9999px';
    document.body.appendChild(clone);
    target = clone;
    cleanup = () => clone.remove();
  } else {
    throw new Error('No hay contenido disponible para exportar.');
  }

  try {
    const canvas = await html2canvas(target, { scale: 2, backgroundColor: '#121318' });
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } finally {
    cleanup();
  }
}
