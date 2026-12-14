import { useEffect, useRef } from 'react';
import { ExportBar } from './features/export/ExportBar';
import { Header } from './features/header/Header';
import { HistorySuite } from './features/history/HistorySuite';
import { InputForm } from './features/input-form/InputForm';
import { MethodHeader } from './features/method-header/MethodHeader';
import { OutputColumn } from './features/result/OutputColumn';
import { Sidebar } from './features/sidebar/Sidebar';
import { useUIStore } from './store/useUIStore';
import { useHistoryStore } from './store/useHistoryStore';

export default function App() {
  const captureRef = useRef<HTMLDivElement>(null);
  const sidebarOpen = useUIStore((state) => state.sidebarOpen);

  useEffect(() => {
    void useHistoryStore.getState().syncWithDatabase();
  }, []);

  return (
    <div className="min-h-screen bg-base text-text-primary">
      <Header />

      <div className="flex pt-[var(--header-h)] min-h-screen">
        <Sidebar />

        <main
          className={`app-main flex-1 min-w-0 p-4 transition-[margin] duration-200 lg:p-6 ${
            sidebarOpen ? 'lg:ml-[var(--sidebar-w)]' : 'lg:ml-0'
          }`}
        >
          <div className="app-content max-w-[1360px] mx-auto">
            <div id="ejercicio-completo" ref={captureRef}>
              <MethodHeader />

              <div className="exercise-content-grid grid grid-cols-1 lg:grid-cols-[40%_1fr] gap-6 items-start">
                <InputForm />
                <OutputColumn />
              </div>
            </div>

            <ExportBar captureRef={captureRef} />
          </div>
        </main>
      </div>

      <HistorySuite />
    </div>
  );
}
