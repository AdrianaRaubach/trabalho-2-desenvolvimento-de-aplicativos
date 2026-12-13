import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { AnotacaoModeracaoItem } from '@/components/anotacao-moderacao-item';
import { EmptyState } from '@/components/empty-state';
import { Header } from '@/components/header';
import { MensagemErro } from '@/components/mensagem-erro';
import { Note } from '@/components/note';
import { PrimaryButton } from '@/components/primary-button';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useTratarErro } from '@/hooks/use-tratar-erro';
import type { AnotacaoComAutor } from '@/models/usuario';
import { api } from '@/services/api';

export default function ModeracaoScreen() {
  const { token } = useAuth();
  const tratarErro = useTratarErro();

  const [anotacoes, setAnotacoes] = useState<AnotacaoComAutor[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    setErro(null);
    setCarregando(true);
    try {
      setAnotacoes(await api.listarTodasAnotacoes(token));
    } catch (e) {
      setErro(tratarErro(e, 'Não foi possível carregar.'));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <FlatList
      style={styles.tela}
      contentContainerStyle={styles.conteudo}
      data={anotacoes}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <AnotacaoModeracaoItem anotacao={item} />}
      ItemSeparatorComponent={() => <View style={styles.separador} />}
      ListHeaderComponent={
        <View style={styles.cabecalho}>
          <Header title="Moderação" subtitle="As anotações de todos os usuários" />
          <MensagemErro>{erro}</MensagemErro>
          <PrimaryButton
            label={carregando ? 'Atualizando…' : 'Atualizar'}
            variant="secondary"
            onPress={carregar}
            disabled={carregando}
          />
        </View>
      }
      ListEmptyComponent={carregando ? <EmptyState titulo="Carregando…" /> : null}
      ListFooterComponent={
        <View style={styles.rodape}>
          <Note>
            Moderadores e administradores veem as anotações de todo mundo, mas
            só para leitura. Para os demais, esta tela não existe no app e o
            servidor responde 403.
          </Note>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  conteudo: {
    padding: Spacing.lg,
  },
  cabecalho: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  separador: {
    height: Spacing.sm,
  },
  rodape: {
    marginTop: Spacing.lg,
  },
});
