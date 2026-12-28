import { colors } from '@/core/theme/colors';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { LoginScreen } from './LoginScreen';
import { useSession } from './SessionProvider';

export function LoginGate({ children }: { children: ReactNode }) {
  const { session, loading, offline } = useSession();

  if (loading) return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  // Sin sesión y sin cuenta previa en este celular: toca iniciar sesión.
  // Sin sesión pero con cuenta previa: se entra con los datos locales.
  if (!session && !offline) return <LoginScreen />;
  return <>{children}</>;
}