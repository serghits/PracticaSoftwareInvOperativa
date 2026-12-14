import { Banner } from '../../components/ui/Banner';
import { Button } from '../../components/ui/Button';
import { fmtNum } from '../../domain/utils/math';

interface TransportBalanceStatusProps {
  balanced: boolean;
  isUnbalancedMethod: boolean;
  sumOferta: number;
  sumDemanda: number;
  onAutoBalance: () => void;
}

export function TransportBalanceStatus({
  balanced,
  isUnbalancedMethod,
  sumOferta,
  sumDemanda,
  onAutoBalance,
}: TransportBalanceStatusProps) {
  if (!balanced && !isUnbalancedMethod) {
    return (
      <Banner
        variant="warning"
        icon="warning"
        action={
          <Button size="sm" onClick={onAutoBalance}>
            Balancear automáticamente
          </Button>
        }
      >
        <span>
          Desbalanceado: Oferta = <strong className="font-mono">{fmtNum(sumOferta)}</strong> vs
          Demanda = <strong className="font-mono">{fmtNum(sumDemanda)}</strong>
        </span>
      </Banner>
    );
  }

  return (
    <div className="text-xs text-success mb-2.5 flex items-center gap-1.5">
      <span className="material-symbols-outlined text-[16px]">check_circle</span>
      <span>
        {balanced
          ? `Modelo balanceado (Oferta = Demanda = ${fmtNum(sumOferta)})`
          : `Modelo desequilibrado listo (${fmtNum(sumOferta)} vs ${fmtNum(sumDemanda)})`}
      </span>
    </div>
  );
}
