import { StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import type { AnotacaoComAutor } from '@/models/usuario';

interface AnotacaoModeracaoItemProps {
  anotacao: AnotacaoComAutor;
}

export function AnotacaoModeracaoItem({ anotacao }: AnotacaoModeracaoItemProps) {
  const data = new Date(anotacao.criadaEm);

  return (
    <View style={styles.item}>
      <Text style={styles.texto}>{anotacao.texto}</Text>
      <Text style={styles.autor}>Por {anotacao.autor}</Text>
      <Text style={styles.meta}>
        {data.toLocaleDateString('pt-BR')} às{' '}
        {data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    gap: Spacing.xs,
    padding: Spacing.md,
    borderRadius: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  texto: {
    fontSize: 16,
    color: Colors.text,
  },
  autor: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
