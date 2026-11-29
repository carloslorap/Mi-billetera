export const BANKS = [
  'BCP',
  'BBVA',
  'Interbank',
  'Scotiabank',
  'Banco de la Nación',
  'Mibanco',
  'BanBif',
  'Pichincha',
  'Falabella',
  'Ripley',
  'Yape',
  'Plin',
] as const;

export const OTHER_BANK = 'Otro';

// ¿El banco guardado es uno de la lista? Si no, en el formulario se trata como "Otro"
export function isKnownBank(bank: string | null | undefined): boolean {
  return !!bank && (BANKS as readonly string[]).includes(bank);
}