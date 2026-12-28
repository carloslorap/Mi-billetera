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
import { NewTransactionForm } from './components/NewTransactionForm';
import type { Transaction } from './types';

type NewTransactionContextValue = {
  open: () => void;
  openEdit: (transaction: Transaction) => void;
};

const NewTransactionContext = createContext<NewTransactionContextValue | null>(null);

export function NewTransactionProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const open = useCallback(() => {
    setEditing(null);
    setVisible(true);
  }, []);
  const openEdit = useCallback((transaction: Transaction) => {
    setEditing(transaction);
    setVisible(true);
  }, []);
  const value = useMemo(() => ({ open, openEdit }), [open, openEdit]);

  return (
    <NewTransactionContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {children}
        {visible ? (
          <BottomSheet onClose={() => setVisible(false)}>
            {(close) => (
              <NewTransactionForm close={close} transaction={editing ?? undefined} />
            )}
          </BottomSheet>
        ) : null}
      </View>
    </NewTransactionContext.Provider>
  );
}

export function useNewTransaction() {
  const ctx = useContext(NewTransactionContext);
  if (!ctx) {
    throw new Error('useNewTransaction debe usarse dentro de NewTransactionProvider');
  }
  return ctx;
}