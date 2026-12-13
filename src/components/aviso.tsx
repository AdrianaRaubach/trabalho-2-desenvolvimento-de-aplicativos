import { StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

interface AvisoProps {
  children: string | null;
}

export function Aviso({ children }: AvisoProps) {
  if (!children) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.texto}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    borderRadius: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
  },
  texto: {
    fontSize: 14,
    color: Colors.primary,
  },
});
