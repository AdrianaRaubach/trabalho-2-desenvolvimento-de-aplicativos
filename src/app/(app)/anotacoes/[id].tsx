import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { AnotacaoDetalhe } from '@/components/anotacao-detalhe';
import { EmptyState } from '@/components/empty-state';
import { MensagemErro } from '@/components/mensagem-erro';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useTratarErro } from '@/hooks/use-tratar-erro';
import type { Anotacao } from '@/models/usuario';
import { api } from '@/services/api';

export default function AnotacaoScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { token } = useAuth();
    const tratarErro = useTratarErro();

    const [anotacao, setAnotacao] = useState<Anotacao | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);

    useEffect(() => {
        carregar();
    }, [id]);

    async function carregar() {
        setErro(null);
        setCarregando(true);
        try {
            setAnotacao(await api.buscarAnotacao(token, id));
        } catch (e) {
            setErro(tratarErro(e, 'Não foi possível carregar.'));
        } finally {
            setCarregando(false);
        }
    }

    return (
        <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo}>
            {carregando ? <EmptyState titulo="Carregando…" /> : null}
            <MensagemErro>{erro}</MensagemErro>
            {!carregando && !erro && anotacao ? <AnotacaoDetalhe anotacao={anotacao} /> : null}
        </ScrollView>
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
});