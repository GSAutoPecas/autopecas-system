# RESOLUÇÃO DE PROBLEMAS - Sistema G&S Auto Peças

## O Sistema Não Abre / Tela Branca

### Solução 1: Abrir com Navegador Correto
1. Clique com botão DIREITO em `index.html`
2. Escolha "Abrir com"
3. Selecione Google Chrome ou Microsoft Edge
4. Marque "Sempre usar este aplicativo"

### Solução 2: Verificar Console de Erros
1. Abra o sistema
2. Pressione F12 no teclado
3. Clique na aba "Console"
4. Se houver erros em vermelho, anote-os

### Solução 3: Testar Funcionalidade Básica
1. Abra o arquivo `TESTE.html` no navegador
2. Clique em "Testar Salvamento"
3. Clique em "Testar Carregamento"
4. Se aparecer os dados, o banco de dados funciona

## Sistema Não Salva Dados / "Volta ao Passado"

### Causas Comuns:
- Usando modo anônimo/privado ❌
- Abrindo de lugares diferentes ❌
- Limpou dados do navegador ❌
- Alternando entre Chrome e Edge ❌

### Solução Definitiva:
1. Escolha UM navegador (Chrome OU Edge)
2. Crie um atalho do `INICIAR_SISTEMA.bat`
3. Use SEMPRE este atalho
4. NUNCA limpe dados do navegador
5. Faça backup toda semana

## Sistema Está Lento

### Solução:
1. Feche todas as outras abas do navegador
2. Feche outros programas
3. Reinicie o computador
4. Abra apenas o sistema

## Não Consigo Clicar em Nada

### Verificar:
1. Pressione F5 para recarregar a página
2. Feche e abra novamente
3. Verifique se não há mensagem de erro (F12 → Console)

### Se Persistir:
1. Abra o arquivo `TESTE.html`
2. Se funcionar, o problema está na interface
3. Restaure um backup

## Como Fazer Backup Corretamente

1. Abra o sistema
2. Clique no botão VERMELHO "Backup" no topo
3. Escolha onde salvar:
   - Recomendado: `C:\AutoPecas\Backups\`
4. Nome do arquivo: `backup_DD-MM-AAAA.json`
   - Exemplo: `backup_22-01-2026.json`
5. Clique em "Salvar"

## Como Restaurar Backup

1. Abra o sistema
2. Menu lateral → "Configurações"
3. Clique em "Restaurar Backup"
4. Selecione o arquivo `.json` do backup
5. Clique em "Abrir"
6. Confirme a restauração
7. Sistema vai recarregar

## Perdi Todos os Dados - E Agora?

### Se Tem Backup:
1. Siga "Como Restaurar Backup" acima
2. Seus dados voltarão

### Se NÃO Tem Backup:
Infelizmente os dados foram perdidos permanentemente.

**PREVENÇÃO:**
- Fazer backup TODA SEMANA
- Guardar backups em 2 lugares:
  - Computador (C:\AutoPecas\Backups\)
  - Nuvem (Google Drive, OneDrive)

## Telefone Não Formata Automaticamente

### Normal! Funciona Assim:
- Digite APENAS números: 53999887766
- Sistema formata: (53) 99988-7766
- Acontece automaticamente enquanto digita

## Preço Não Calcula Automaticamente

### Verificar:
1. Digitou o Preço de Custo?
2. Apertou TAB ou clicou fora do campo?
3. O cálculo acontece quando sai do campo

### Valores Corretos:
- Preço de Custo: R$ 100,00
- Preço Balcão: R$ 155,00 (55% acima)
- Preço Parceiro: R$ 130,00 (30% acima)

## Indicador "Dados Salvos" Não Aparece

### É Normal Se:
- Sistema está recém-instalado
- Ainda não cadastrou nada

### Vai Aparecer Quando:
- Cadastrar primeira peça
- Cadastrar primeiro cliente
- Fazer primeira venda

## Cores Estão Erradas

### Cores Corretas G&S:
- Vermelho: #C8352C
- Cinza Escuro: #3D3D3D
- Cinza Médio: #6D6D6D
- Cinza Claro: #A8A8A8

Se estiver diferente:
1. Pressione CTRL + F5 (recarregar forçado)
2. Limpe cache do navegador
3. Feche e abra novamente

## Abas dos Parceiros Não Aparecem

### Normal Se:
- Nenhum cliente está marcado como "Parceiro"

### Para Aparecer:
1. Vá em "Clientes"
2. Adicione um cliente
3. Marque "É Mecânico Parceiro"
4. Salve
5. Vá em "Mecânicos Parceiros"
6. Aba dele aparecerá

## Sistema Fica Travado no Dashboard

### Solução:
1. Pressione F5
2. Se não resolver, feche e abra
3. Se persistir, limpe todos os dados:
   - F12 → Console
   - Digite: `localStorage.clear()`
   - Enter
   - Recarregue a página
   - Restaure seu backup

## CHECKLIST DE VERIFICAÇÃO

Quando algo não funcionar, verifique:

- [ ] Usando Chrome ou Edge? (não Firefox, Opera, etc)
- [ ] Arquivo está em C:\AutoPecas\?
- [ ] Abrindo sempre do mesmo lugar?
- [ ] NÃO está em modo anônimo?
- [ ] Tem backup recente?
- [ ] Pressionou F5 para recarregar?
- [ ] Consultou o Console (F12)?

## CONTATO DE EMERGÊNCIA

Se NADA funcionar:

1. Faça backup (se conseguir acessar)
2. Anote EXATAMENTE o erro:
   - O que estava fazendo
   - O que aconteceu
   - Mensagens de erro (F12 → Console)
3. Reinstale o sistema:
   - Delete a pasta antiga
   - Extraia o ZIP novamente
   - Restaure o backup

---

**Lembre-se: SEMPRE fazer backup semanalmente!**

Sistema G&S Auto Peças v3.0
