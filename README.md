# SuaFesta 1.0 — versão escolar

Aplicativo acadêmico de organização de festas e eventos, desenvolvido com React, TypeScript e Vite.

## Alterações desta versão

- Eventos e todos os dados associados (convidados, tarefas, fornecedores e itens de orçamento) são salvos em `localStorage`.
- Perfil do usuário, preferência de notificações e tema também são persistidos no navegador.
- Cadastro demonstrativo valida nome, e-mail e senha com no mínimo 8 caracteres.
- Login demonstrativo valida o formato do e-mail e o tamanho mínimo da senha.
- Nenhuma senha é armazenada. O login não autentica uma identidade real e não deve ser usado para proteger dados sensíveis.
- Cadastro de evento valida nome, data e orçamento não negativo.
- Inclusão de item no orçamento rejeita valores vazios, inválidos ou negativos.

## Executar localmente

Requisitos: Node.js 20.19+ ou 22.12+ e npm.

```bash
npm install
npm run dev
```

Abra o endereço local exibido pelo Vite.

## Gerar versão de produção

```bash
npm run build
npm run preview
```

O Vite gera os arquivos finais na pasta `dist/`.

## Publicar na Vercel

1. Envie o conteúdo deste projeto para um repositório GitHub.
2. Importe o repositório em https://vercel.com/.
3. Configure o framework como **Vite**.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Faça o deploy e teste o endereço público em outro dispositivo.

## Limitações importantes

- O `localStorage` é específico do navegador, dispositivo e domínio. Os dados não são sincronizados entre dispositivos nem compartilhados entre usuários.
- Limpar os dados do navegador pode apagar os cadastros locais.
- O cadastro e login são apenas demonstrativos, conforme o escopo escolar escolhido. Não existe backend, autenticação real ou recuperação de senha.
- Os eventos de demonstração iniciais são carregados somente quando ainda não existe uma lista salva no navegador.

## Roteiro sugerido de testes manuais

| Caso | Ação | Resultado esperado | Resultado obtido |
|---|---|---|---|
| 1 | Tentar entrar sem e-mail válido | Exibir mensagem de validação | Preencher após executar |
| 2 | Cadastrar sem nome ou com e-mail inválido | Impedir cadastro e informar o erro | Preencher após executar |
| 3 | Criar evento sem nome ou data | Impedir criação e informar o campo necessário | Preencher após executar |
| 4 | Criar evento válido e adicionar convidado/tarefa | Exibir os registros no evento | Preencher após executar |
| 5 | Atualizar a página após cadastrar informações | Manter os dados salvos no mesmo navegador | Preencher após executar |
| 6 | Excluir um evento | Remover o evento da listagem | Preencher após executar |

Os resultados obtidos devem ser preenchidos somente depois de realizar os testes no aplicativo.
