import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { useUIStore } from '../../store/useUIStore';

interface DialogInnerProps {
  title: string;
  mode: 'confirm' | 'input';
  message?: string;
  defaultValue?: string;
  onConfirm: (value?: string) => void;
  onClose: () => void;
}

function DialogInner({ title, mode, message, defaultValue, onConfirm, onClose }: DialogInnerProps) {
  const [inputVal, setInputVal] = useState(defaultValue ?? '');

  const handleConfirm = () => {
    onConfirm(mode === 'input' ? inputVal : undefined);
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title={title}
      footer={
        <>
          <Button size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button size="sm" variant="primary" onClick={handleConfirm}>
            Aceptar
          </Button>
        </>
      }
    >
      {mode === 'confirm' ? (
        <p className="m-0 text-text-secondary text-sm">{message}</p>
      ) : (
        <Input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleConfirm();
          }}
          aria-label={title}
        />
      )}
    </Modal>
  );
}

export function GlobalDialog() {
  const dialog = useUIStore((s) => s.dialog);
  const closeDialog = useUIStore((s) => s.closeDialog);

  if (!dialog) return null;

  return (
    <DialogInner
      key={`${dialog.mode}-${dialog.title}-${dialog.defaultValue ?? ''}`}
      title={dialog.title}
      mode={dialog.mode}
      message={dialog.message}
      defaultValue={dialog.defaultValue}
      onConfirm={dialog.onConfirm}
      onClose={closeDialog}
    />
  );
}
