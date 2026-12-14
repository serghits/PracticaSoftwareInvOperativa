import { Toast } from '../../components/ui/Toast';
import { useUIStore } from '../../store/useUIStore';
import { CompareModal } from './CompareModal';
import { GlobalDialog } from './GlobalDialog';
import { HistoryDrawer } from './HistoryDrawer';

export function HistorySuite() {
  const toastMessage = useUIStore((s) => s.toastMessage);

  return (
    <>
      <HistoryDrawer />
      <CompareModal />
      <GlobalDialog />
      <Toast message={toastMessage} />
    </>
  );
}
