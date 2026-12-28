import { BottomSheet } from '@/core/components/BottomSheet';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { View } from 'react-native';
import { RegisterPaymentForm } from './components/RegisterPaymentForm';
import type { LoanDirection } from './direction';

type PaymentTarget = { personId: string; direction: LoanDirection; loanId: string };

type PaymentSheetContextValue = {
  open: (personId: string, direction: LoanDirection, loanId: string) => void;
};

const PaymentSheetContext = createContext<PaymentSheetContextValue | null>(null);

export function RegisterPaymentProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<PaymentTarget | null>(null);
  const open = useCallback(
    (personId: string, direction: LoanDirection, loanId: string) =>
      setTarget({ personId, direction, loanId }),
    []
  );
  const value = useMemo(() => ({ open }), [open]);

  return (
    <PaymentSheetContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {children}
        {target ? (
          <BottomSheet onClose={() => setTarget(null)}>
            {(close) => (
              <RegisterPaymentForm
                close={close}
                personId={target.personId}
                direction={target.direction}
                loanId={target.loanId}
              />
            )}
          </BottomSheet>
        ) : null}
      </View>
    </PaymentSheetContext.Provider>
  );
}

export function usePaymentSheet() {
  const ctx = useContext(PaymentSheetContext);
  if (!ctx) throw new Error('usePaymentSheet debe usarse dentro de RegisterPaymentProvider');
  return ctx;
}