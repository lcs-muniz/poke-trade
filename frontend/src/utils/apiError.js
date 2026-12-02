export const extrairMensagemErro = (error, fallback = 'Ocorreu um erro inesperado.') => {
  return error?.response?.data?.erro || error?.message || fallback;
};