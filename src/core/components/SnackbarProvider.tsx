import { colors } from '@/core/theme/colors';
import { fontSize, radius, spacing } from '@/core/theme/layout';
import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Options = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
};

const SnackbarContext = createContext<{ show: (o: Options) => void } | null>(null);

export function SnackbarProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [opts, setOpts] = useState<Options | null>(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const hide = useCallback(() => {
    Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: true }).start(
      ({ finished }) => {
        if (finished) setOpts(null);
      }
    );
  }, [anim]);

  const show = useCallback(
    (o: Options) => {
      clearTimeout(timer.current);
      setOpts(o);
      Animated.timing(anim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, o.duration ?? 5000);
    },
    [anim, hide]
  );

  const value = useMemo(() => ({ show }), [show]);

  return (
    <SnackbarContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {children}
        {opts ? (
          <Animated.View
            style={[
              styles.bar,
              {
                bottom: insets.bottom + 100,
                opacity: anim,
                transform: [
                  { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
                ],
              },
            ]}
          >
            <Text style={styles.message} numberOfLines={2}>
              {opts.message}
            </Text>
            {opts.actionLabel ? (
              <Pressable
                hitSlop={10}
                onPress={() => {
                  clearTimeout(timer.current);
                  opts.onAction?.();
                  hide();
                }}
              >
                <Text style={styles.action}>{opts.actionLabel}</Text>
              </Pressable>
            ) : null}
          </Animated.View>
        ) : null}
      </View>
    </SnackbarContext.Provider>
  );
}

export function useSnackbar() {
  const ctx = useContext(SnackbarContext);
  if (!ctx) throw new Error('useSnackbar debe usarse dentro de SnackbarProvider');
  return ctx;
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  message: { flex: 1, color: colors.textPrimary, fontSize: fontSize.md },
  action: { color: colors.primary, fontSize: fontSize.md, fontWeight: '700' },
});