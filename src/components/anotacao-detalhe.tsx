import { StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import type { Anotacao } from '@/models/usuario';

interface AnotacaoDetalheProps {
  anotacao: Anotacao;
}

export function AnotacaoDetalhe({ anotacao }: AnotacaoDetalheProps) {
  const data = new Date(anotacao.criadaEm);

  return (
    <View style={styles.container}>
      <Text style={styles.texto}>{anotacao.texto}</Text>
      <Text style={styles.meta}>
        Criada em {data.toLocaleDateString('pt-BR')} às{' '}
        {data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  texto: {
    fontSize: 20,
    color: Colors.text,
  },
  meta: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});