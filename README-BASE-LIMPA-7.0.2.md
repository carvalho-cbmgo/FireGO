# FIREGO Base Limpa 7.0.3

Esta base adiciona a estrutura de dados no Firebase Realtime Database:

- `crbm` (id, prefixo, nome, localidade)
- `unidade` (id, prefixo, nome, tipo, setor, crbmunidade)
- `viatura` (id, prefixo, observacao, estado, unidadeviatura)

## Seed inicial (obrigatório para o seletor de lotação)
1. Preencha `config.js` com o snippet do Firebase Console.
2. Habilite Auth Anônimo.
3. Abra `seed.html` e clique em **Executar seed**.
4. Depois abra `index.html` e no cadastro selecione a UNIDADE no campo **Local de lotação**.

## Observações
- O cadastro de usuário agora grava:
  - `lotacao` (nome ou prefixo da unidade)
  - `lotacaoPrefixo`
  - `lotacaoNome`
