import { Alert } from 'react-native';
import { useNewTransaction } from './NewTransactionProvider';
import type { Transaction } from './types';

export function useEditTransaction() {
  const { openEdit } = useNewTransaction();

  return (item: Transaction) => {
    if (item.kind !== 'expense' && item.kind !== 'income') {
      Alert.alert(
        'Movimiento de un préstamo',
        'Este movimiento nació de un préstamo o una deuda. Para corregirlo, abre a la persona en Préstamos o Deudas.'
      );
      return;
    }
    openEdit(item);
  };
}