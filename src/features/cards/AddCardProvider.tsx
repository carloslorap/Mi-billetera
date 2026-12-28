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
import { AddCardForm } from './components/AddCardForm';
import type { Card } from './types';

type AddCardContextValue = {
  open: () => void;
  openEdit: (card: Card) => void;
};

const AddCardContext = createContext<AddCardContextValue | null>(null);

export function AddCardProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<Card | null>(null);

  const open = useCallback(() => {
    setEditing(null);
    setVisible(true);
  }, []);
  const openEdit = useCallback((card: Card) => {
    setEditing(card);
    setVisible(true);
  }, []);
  const value = useMemo(() => ({ open, openEdit }), [open, openEdit]);

  return (
    <AddCardContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {children}
        {visible ? (
          <BottomSheet onClose={() => setVisible(false)}>
            {(close) => <AddCardForm close={close} card={editing ?? undefined} />}
          </BottomSheet>
        ) : null}
      </View>
    </AddCardContext.Provider>
  );
}

export function useAddCard() {
  const ctx = useContext(AddCardContext);
  if (!ctx) throw new Error('useAddCard debe usarse dentro de AddCardProvider');
  return ctx;
}