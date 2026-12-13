import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_TOKEN = '@trabalho2/token';

export const armazenamento = {
  lerToken: () => AsyncStorage.getItem(CHAVE_TOKEN),
  salvarToken: (token: string) => AsyncStorage.setItem(CHAVE_TOKEN, token),
  apagarToken: () => AsyncStorage.removeItem(CHAVE_TOKEN),
};
