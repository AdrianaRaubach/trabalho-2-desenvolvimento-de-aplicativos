import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

interface TelaDeEsperaProps {
  mensagem: string;
}

export function TelaDeEspera({ mensagem }: TelaDeEsperaProps) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.container]}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.mensagem}>{mensagem}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.background,
  },
  mensagem: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
});
