import { useState, type RefObject } from 'react';
import type { HistoryEntry } from '../store/useHistoryStore';
import { useUIStore } from '../store/useUIStore';

export function useExport(captureRef?: RefObject<HTMLDivElement | null>) {
  const [exporting, setExporting] = useState<'pdf' | 'png' | null>(null);
  const showToast = useUIStore((s) => s.showToast);

  const downloadPdf = async (label: string, entry?: HistoryEntry) => {
    try {
      setExporting('pdf');
      const { exportElementToPdf } = await import('../features/export/exportService');
      await exportElementToPdf(captureRef?.current ?? null, label, entry);
      showToast('PDF descargado');
    } catch (err) {
      console.error(err);
      showToast('No se pudo generar el PDF');
    } finally {
      setExporting(null);
    }
  };

  const downloadPng = async (label: string, entry?: HistoryEntry) => {
    try {
      setExporting('png');
      const { exportElementToPng } = await import('../features/export/exportService');
      await exportElementToPng(captureRef?.current ?? null, label, entry);
      showToast('PNG descargado');
    } catch (err) {
      console.error(err);
      showToast('No se pudo generar el PNG');
    } finally {
      setExporting(null);
    }
  };

  return { exporting, downloadPdf, downloadPng };
}
