import { create } from 'zustand';

export interface DialogConfig {
  mode: 'confirm' | 'input';
  title: string;
  message?: string;
  defaultValue?: string;
  onConfirm: (value?: string) => void;
}

interface UIState {
  sidebarOpen: boolean;
  historyDrawerOpen: boolean;
  compareModalOpen: boolean;
  dialog: DialogConfig | null;
  toastMessage: string | null;
  setSidebarOpen: (open: boolean) => void;
  setHistoryDrawerOpen: (open: boolean) => void;
  setCompareModalOpen: (open: boolean) => void;
  openConfirmDialog: (title: string, message: string, onConfirm: () => void) => void;
  openInputDialog: (title: string, defaultValue: string, onConfirm: (value: string) => void) => void;
  closeDialog: () => void;
  showToast: (message: string) => void;
  hideToast: () => void;
}

let toastTimer: number | undefined;
const initialSidebarOpen =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(min-width: 1024px)').matches;

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: initialSidebarOpen,
  historyDrawerOpen: false,
  compareModalOpen: false,
  dialog: null,
  toastMessage: null,

  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setHistoryDrawerOpen: (historyDrawerOpen) => set({ historyDrawerOpen }),
  setCompareModalOpen: (compareModalOpen) => set({ compareModalOpen }),

  openConfirmDialog: (title, message, onConfirm) =>
    set({ dialog: { mode: 'confirm', title, message, onConfirm: () => onConfirm() } }),

  openInputDialog: (title, defaultValue, onConfirm) =>
    set({
      dialog: {
        mode: 'input',
        title,
        defaultValue,
        onConfirm: (val) => onConfirm(val ?? ''),
      },
    }),

  closeDialog: () => set({ dialog: null }),

  showToast: (toastMessage) => {
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    set({ toastMessage });
    toastTimer = window.setTimeout(() => {
      set({ toastMessage: null });
    }, 2600);
  },

  hideToast: () => set({ toastMessage: null }),
}));
