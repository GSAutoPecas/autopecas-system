# 💾 GUIA DE PERSISTÊNCIA DE DADOS

## ⚠️ LEIA ISTO PRIMEIRO - MUITO IMPORTANTE!

O sistema G&S Auto Peças salva **AUTOMATICAMENTE EM TEMPO REAL** todos os dados no navegador. Porém, é essencial seguir estas instruções para garantir que seus dados não sejam perdidos:

---

## ✅ COMO GARANTIR QUE SEUS DADOS SEJAM MANTIDOS

### 1. **Use Sempre o Mesmo Navegador**
- ✅ Escolha UM navegador (Chrome ou Edge)
- ✅ Use SEMPRE este navegador
- ❌ NÃO alterne entre Chrome e Edge
- ❌ NÃO use modo anônimo/privado

### 2. **Abra o Sistema Sempre do Mesmo Local**
- ✅ Mantenha a pasta em: `C:\AutoPecas\`
- ✅ Use sempre o arquivo: `INICIAR_SISTEMA.bat`
- ❌ NÃO mova a pasta para outro local
- ❌ NÃO copie para outros computadores sem fazer backup

### 3. **NÃO Limpe os Dados do Navegador**
- ❌ NÃO use "Limpar histórico de navegação"
- ❌ NÃO limpe "Cookies e dados de sites"
- ❌ NÃO use ferramentas de limpeza como CCleaner
- ✅ Deixe o navegador guardar os dados

### 4. **Faça Backups Regularmente**
- ✅ Backup SEMANAL mínimo
- ✅ Use o botão "Backup" no sistema
- ✅ Guarde os arquivos em local seguro
- ✅ Considere guardar em HD externo ou nuvem

---

## 🔍 COMO SABER SE OS DADOS ESTÃO SALVOS

Quando o sistema tem dados salvos, você verá:
- Indicador **"● Dados salvos"** em verde no topo
- Ao abrir, suas peças, clientes e vendas estarão lá

Se não vir seus dados ao abrir o sistema:
1. Você pode ter aberto em navegador diferente
2. Os dados do navegador podem ter sido limpos
3. Você pode ter aberto o arquivo de outro local

**SOLUÇÃO:** Restaure o último backup!

---

## 📝 PROCESSO RECOMENDADO DE USO DIÁRIO

### Início do Dia:
1. Clique no atalho `INICIAR_SISTEMA.bat`
2. Verifique se vê o indicador "Dados salvos"
3. Confirme que suas informações estão lá

### Durante o Dia:
- Use o sistema normalmente
- Tudo é salvo automaticamente
- Não precisa apertar "salvar" em nenhum lugar

### Fim do Dia/Semana:
1. Clique no botão "Backup" (vermelho no topo)
2. Salve o arquivo na pasta `C:\AutoPecas\Backups\`
3. Nome sugerido: `backup_autopecas_22-01-2026.json`

---

## 🆘 SE PERDEU OS DADOS

### Restaurando Backup:

1. Abra o sistema
2. Vá em **Configurações** (último item do menu)
3. Clique em **"Restaurar Backup"**
4. Selecione o arquivo `.json` do backup
5. Confirme a restauração
6. Sistema vai recarregar com os dados

### Se Não Tem Backup:

Os dados podem ter sido salvos mas você está:
- Usando navegador diferente
- Abrindo arquivo de outro local
- Com dados limpos do navegador

**Tente:**
1. Abrir no Chrome (se usava Chrome)
2. Abrir no Edge (se usava Edge)
3. Verificar se a pasta está no local original

---

## 💡 DICAS AVANÇADAS

### Criar Atalho Seguro:

1. Clique com botão direito em `INICIAR_SISTEMA.bat`
2. Escolha "Criar atalho"
3. Arraste o atalho para a Área de Trabalho
4. Renomeie para "G&S Auto Peças"
5. **Use SEMPRE este atalho**

### Backup Automático em Nuvem:

1. Instale Google Drive, OneDrive ou Dropbox
2. Quando fizer backup, salve na pasta sincronizada
3. Exemplo: `C:\Users\SeuUsuario\Google Drive\Backups AutoPecas\`
4. Seus backups estarão seguros na nuvem

### Múltiplos Computadores:

Se quiser usar em mais de um PC:
1. Faça backup no PC 1
2. Copie a PASTA INTEIRA para o PC 2
3. No PC 2, restaure o backup
4. Quando terminar no PC 2, faça backup
5. Restaure no PC 1

⚠️ **NUNCA use os dois PCs ao mesmo tempo sem sincronizar!**

---

## 📊 ENTENDENDO O SISTEMA DE SALVAMENTO

### Como Funciona:

```
Você Cadastra Peça
    ↓
Sistema Salva no Navegador (localStorage)
    ↓
Indicador "Dados salvos" aparece
    ↓
Dados ficam salvos até você limpar o navegador
```

### O Que é Salvo:

- ✅ Todas as peças cadastradas
- ✅ Todos os clientes e parceiros
- ✅ Todas as vendas realizadas
- ✅ Todos os orçamentos
- ✅ Compatibilidades de peças
- ✅ Histórico de pagamentos
- ✅ Configurações do sistema

### O Que NÃO é Salvo:

- ❌ Se você limpar dados do navegador
- ❌ Se usar modo anônimo
- ❌ Se desinstalar o navegador sem backup

---

## 🎯 CHECKLIST DE SEGURANÇA

Marque se você fez:

- [ ] Escolhi UM navegador fixo (Chrome ou Edge)
- [ ] Coloquei a pasta em `C:\AutoPecas\`
- [ ] Criei atalho na área de trabalho
- [ ] Testei abrir pelo atalho
- [ ] Cadastrei uma peça de teste
- [ ] Fechei e abri de novo - dados continuam lá
- [ ] Fiz meu primeiro backup
- [ ] Guardei o backup em local seguro
- [ ] Configurei backup em nuvem (opcional)
- [ ] Li este guia inteiro

Se marcou TUDO, seus dados estão **100% SEGUROS**! ✅

---

## 📞 RESUMO EXECUTIVO

**3 REGRAS DE OURO:**

1. **UM navegador, UM local, UM atalho**
2. **NÃO limpe dados do navegador**
3. **Backup TODA semana, SEM FALTA**

Siga isto e NUNCA perderá dados! 🎉

---

**Versão 3.0 - Janeiro 2026**
**G&S Auto Peças System**
