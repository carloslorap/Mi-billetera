import { Button } from '@/core/components/Button';
import { Chip } from '@/core/components/Chip';
import { ChipRow } from '@/core/components/ChipRow';
import { colors } from '@/core/theme/colors';
import { fontSize, radius, spacing } from '@/core/theme/layout';
import { toCents } from '@/core/utils/money';
import { normalizeText } from '@/core/utils/text';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BANKS, OTHER_BANK } from '../banks';
import { useCreateCard, useUpdateCard } from '../hooks';
import type { Card } from '../types';

const isKnownBank = (b: string | null | undefined) =>
  !!b && (BANKS as readonly string[]).includes(b);

type Props = {
  close: (after?: () => void) => void;
  card?: Card; // si viene, el formulario edita; si no, crea
};

export function AddCardForm({ close, card }: Props) {
  const createCard = useCreateCard();
  const updateCard = useUpdateCard();
  const editing = !!card;

  const [bankChoice, setBankChoice] = useState<string | null>(
    card?.bank ? (isKnownBank(card.bank) ? card.bank : OTHER_BANK) : null
  );
  const [customBank, setCustomBank] = useState(
    card?.bank && !isKnownBank(card.bank) ? card.bank : ''
  );
  const [name, setName] = useState(card?.name ?? '');
  const [last4, setLast4] = useState(card?.last4 ?? '');
  const [balance, setBalance] = useState(
    card ? (card.initial_balance_cents / 100).toFixed(2) : ''
  );

  const typed = customBank.trim();
  const known = BANKS.find((b) => normalizeText(b) === normalizeText(typed));
  const bank = bankChoice === OTHER_BANK ? known ?? typed : bankChoice ?? '';
  const cardName = name.trim() || bank;
  const amount = balance.trim() === '' ? 0 : parseFloat(balance.replace(',', '.'));
  const last4Ok = last4 === '' || last4.length === 4;
  const valid = cardName !== '' && !Number.isNaN(amount) && amount >= 0 && last4Ok;
  const pending = createCard.isPending || updateCard.isPending;

  const onSave = () => {
    if (!valid) return;
    const input = {
      name: cardName,
      bank: bank || undefined,
      last4: last4 || undefined,
      initialBalanceCents: toCents(amount),
    };
    if (card) {
      updateCard.mutate({ id: card.id, input }, { onSuccess: () => close() });
    } else {
      createCard.mutate(input, { onSuccess: () => close() });
    }
  };

  return (
    <ScrollView
      style={{ flexGrow: 0 }}
      contentContainerStyle={styles.body}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={styles.title}>{editing ? 'Editar tarjeta' : 'Nueva tarjeta'}</Text>
        <Pressable onPress={() => close()} hitSlop={12} accessibilityLabel="Cerrar">
          <Ionicons name="close" size={24} color={colors.textSecondary} />
        </Pressable>
      </View>

      <Text style={styles.label}>Banco</Text>
      <ChipRow bleed={spacing.lg}>
        {[...BANKS, OTHER_BANK].map((b) => (
          <Chip
            key={b}
            label={b}
            active={b === bankChoice}
            onPress={() => setBankChoice(b === bankChoice ? null : b)}
          />
        ))}
      </ChipRow>
      {bankChoice === OTHER_BANK ? (
        <TextInput
          style={styles.input}
          placeholder="Nombre del banco"
          placeholderTextColor={colors.textSecondary}
          value={customBank}
          onChangeText={setCustomBank}
        />
      ) : null}

      <Text style={styles.label}>Nombre de la tarjeta (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder={bank ? `Ej. ${bank} Visa` : 'Ej. Visa Platinum'}
        placeholderTextColor={colors.textSecondary}
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Últimos 4 dígitos (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="1234"
        placeholderTextColor={colors.textSecondary}
        value={last4}
        onChangeText={(t) => setLast4(t.replace(/\D/g, '').slice(0, 4))}
        keyboardType="number-pad"
        maxLength={4}
      />

      <Text style={styles.label}>Saldo inicial (S/)</Text>
      <TextInput
        style={styles.input}
        placeholder="0.00"
        placeholderTextColor={colors.textSecondary}
        value={balance}
        onChangeText={setBalance}
        keyboardType="decimal-pad"
      />
      {editing ? (
        <Text style={styles.hint}>
          Cambiar el saldo inicial cambia el saldo total de la tarjeta, porque el saldo se
          calcula con los movimientos.
        </Text>
      ) : null}

      <Button
        title={editing ? 'Guardar cambios' : 'Guardar tarjeta'}
        iconLeft="checkmark"
        onPress={onSave}
        loading={pending}
        disabled={!valid}
        style={{ marginTop: spacing.sm }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: spacing.lg, gap: spacing.md },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: colors.textPrimary, fontSize: fontSize.xl, fontWeight: '700' },
  label: { color: colors.textSecondary, fontSize: fontSize.md },
  hint: { color: colors.textSecondary, fontSize: fontSize.sm, marginTop: -spacing.sm },
  input: {
    backgroundColor: colors.background,
    color: colors.textPrimary,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: fontSize.lg,
  },
});