import { useAuth } from '@/contexts/auth-context';
import { ApiError } from '@/services/api';

export function useTratarErro() {
  const { sair } = useAuth();

  return (e: unknown, mensagemPadrao: string): string | null => {
    if (e instanceof ApiError && e.status === 401) {
      sair('expirada');
      return null;
    }
    return e instanceof Error ? e.message : mensagemPadrao;
  };
}
