# 🔧 Sistema de Gestão para Auto Peças

## 📋 Descrição

Sistema completo de gestão offline para auto peças desenvolvido especialmente para sua empresa. 
Roda 100% offline no seu PC, sem necessidade de internet!

## ✨ Funcionalidades Principais

### 📦 Controle de Estoque
- Cadastro completo de peças (código, código de barras, nome, categoria)
- Controle de quantidade em estoque
- Alertas de estoque mínimo
- Preços de custo e venda com cálculo automático de margem
- Busca por código, código de barras ou nome

### 💰 Vendas
- Vendas para clientes de balcão (à vista)
- Vendas a prazo para mecânicos parceiros
- Múltiplas formas de pagamento (Dinheiro, PIX, Débito, Crédito)
- Histórico completo de vendas
- Baixa automática no estoque

### 📋 Orçamentos
- Criação de orçamentos profissionais
- Aprovação/Rejeição de orçamentos
- Conversão automática de orçamento em venda
- Envio por WhatsApp

### 👥 Clientes
- Cadastro de clientes de balcão
- Cadastro diferenciado para mecânicos parceiros
- Histórico de compras por cliente

### 🤝 Mecânicos Parceiros
- Controle exclusivo de débitos
- Registro de pagamentos parciais
- Abatimento automático dos pedidos mais antigos
- Visualização detalhada de compras e pagamentos
- Alertas de inadimplência

### 🚗 Compatibilidade de Peças
- Cadastro de compatibilidade peça x veículo
- Busca por marca/modelo/ano do veículo
- Busca por tipo de peça

### 📊 Relatórios
- Vendas por período
- Produtos mais vendidos
- Inadimplência de parceiros
- Lucro e margem
- Posição de estoque
- Histórico de clientes

### 💾 Backup Automático
- Backup automático diário às 23:00
- Backup manual a qualquer momento (Ctrl+B)
- Exportação/Importação de dados

## 🚀 Como Usar

### Instalação Simples:

1. **Extrair os arquivos** em uma pasta de sua preferência
   Exemplo: `C:\AutoPecas\`

2. **Abrir o sistema:**
   - Opção 1: Clique duplo no arquivo `INICIAR_SISTEMA.bat`
   - Opção 2: Abra o arquivo `index.html` diretamente no navegador

3. **Pronto!** O sistema está funcionando!

### Primeira Utilização:

1. **Configure sua empresa:**
   - Vá em ⚙️ Configurações
   - Preencha nome da empresa, CNPJ, telefone e endereço
   - Clique em "Salvar Configurações"

2. **Cadastre peças no estoque:**
   - Vá em 📦 Estoque
   - Clique em "+ Adicionar Peça"
   - Preencha os dados e salve

3. **Cadastre clientes:**
   - Vá em 👥 Clientes
   - Clique em "+ Novo Cliente"
   - Marque "É Mecânico Parceiro" se for o caso
   - Preencha e salve

4. **Comece a vender!**
   - Vá em 🛒 Vendas
   - Selecione o cliente
   - Busque e adicione as peças
   - Finalize a venda

## 📱 Funcionalidades Especiais

### Envio de Orçamento por WhatsApp
1. Crie um orçamento
2. Clique no botão "📱 WhatsApp"
3. O WhatsApp Web abrirá com a mensagem formatada
4. Envie para o cliente!

### Controle de Parceiros
1. Ao cadastrar um cliente, marque "É Mecânico Parceiro"
2. Nas vendas, escolha "Crédito (Parceiro)" e "A Prazo"
3. A venda fica registrada no débito do parceiro
4. Em 🤝 Mecânicos Parceiros, clique em "💰 Pagar"
5. Informe o valor pago
6. O sistema abate automaticamente dos pedidos mais antigos!

### Busca de Compatibilidade
1. Cadastre as compatibilidades em 🚗 Compatibilidade
2. Use a busca por marca/modelo/ano
3. O sistema mostra todas as peças compatíveis!

## 💾 Backup e Segurança

### Backup Automático
- O sistema faz backup automático todo dia às 23:00
- Os backups são salvos na pasta Downloads

### Backup Manual
- Clique no botão "💾 Backup" no topo
- Ou pressione Ctrl+B
- Salve o arquivo em local seguro (HD externo, nuvem, etc.)

### Restaurar Backup
1. Vá em ⚙️ Configurações
2. Clique em "📂 Restaurar Backup"
3. Selecione o arquivo .json do backup
4. Confirme a restauração

⚠️ **IMPORTANTE:** Faça backups regulares! Guarde em local seguro!

## 🎯 Dicas de Uso

### Atalhos de Teclado
- `ESC` - Fecha qualquer modal aberto
- `Ctrl+B` - Faz backup imediato

### Melhores Práticas
1. **Estoque Mínimo:** Configure alertas para peças que você precisa repor
2. **Categorias:** Use categorias para organizar melhor o estoque
3. **Códigos:** Use códigos padronizados para facilitar buscas
4. **Backup:** Faça backup semanal além do automático
5. **Compatibilidade:** Cadastre sempre que vender uma peça nova

### Fluxo de Trabalho Recomendado

**Início do Dia:**
1. Verifique o Dashboard
2. Veja peças com estoque baixo
3. Verifique parceiros em débito

**Durante o Dia:**
1. Faça vendas normalmente
2. Crie orçamentos quando necessário
3. Registre pagamentos de parceiros

**Fim do Dia:**
1. Verifique vendas do dia no Dashboard
2. Confira se precisa cadastrar novas compatibilidades
3. Sistema fará backup automático às 23h

## 🔧 Recursos Técnicos

- **100% Offline** - Funciona sem internet
- **Banco de Dados Local** - Armazenado no navegador (localStorage)
- **Persistência Automática** - Todos os dados são salvos automaticamente em tempo real
- **Interface Moderna** - Design profissional e responsivo
- **Sem Instalação** - Não precisa instalar nada
- **Compatível com Windows 11**
- **Leve e Rápido**

### ⚠️ IMPORTANTE - Persistência de Dados

O sistema salva TODOS os dados automaticamente em tempo real no navegador. Porém, para garantir que seus dados não sejam perdidos:

**✅ FAÇA ISTO:**
1. **Use sempre o mesmo navegador** (Chrome ou Edge)
2. **Abra o sistema sempre do mesmo local** (Ex: sempre de C:\AutoPecas\index.html)
3. **NÃO limpe os dados do navegador** (histórico, cache, etc)
4. **Faça backups semanais** pelo botão Backup

**❌ NÃO FAÇA ISTO:**
- Não use modo anônimo/privado
- Não limpe cookies e dados do site
- Não alterne entre navegadores diferentes
- Não mova a pasta do sistema para outro local

**💡 DICA PRO:** 
- Crie um atalho do arquivo `INICIAR_SISTEMA.bat` na área de trabalho
- Use sempre este atalho para abrir o sistema
- Assim ele sempre abrirá no mesmo navegador e manterá os dados

Se mesmo assim os dados sumirem, **restaure o último backup** em Configurações → Restaurar Backup.

## ❓ Perguntas Frequentes

**P: Preciso de internet para usar?**
R: Não! O sistema funciona 100% offline.

**P: Onde ficam salvos os dados?**
R: Os dados ficam salvos no navegador (localStorage do navegador).

**P: Posso usar em mais de um computador?**
R: Sim! Faça backup em um PC e restaure no outro.

**P: E se eu formatar o PC?**
R: Por isso é importante fazer backups regulares! Com o backup, você restaura tudo.

**P: Posso deletar uma venda?**
R: Não. Vendas não podem ser deletadas para manter histórico. Mas você pode registrar uma "devolução" como venda negativa se necessário.

**P: Como sei se o estoque está sincronizado?**
R: Cada venda baixa automaticamente o estoque. Verifique sempre no Dashboard.

**P: Posso cadastrar foto das peças?**
R: Esta versão não suporta fotos, mas você pode adicionar descrições detalhadas.

## 📞 Suporte

Para dúvidas ou sugestões:
- Revise este manual
- Verifique se está usando a versão mais recente
- Faça backup antes de qualquer teste

## 🎉 Recursos Futuros Sugeridos

Possíveis melhorias para versões futuras:
- ✅ Impressão de etiquetas
- ✅ Gráficos de vendas
- ✅ Controle de fornecedores
- ✅ Sistema de comissões
- ✅ Importação de planilhas
- ✅ Multi-usuário

---

**Desenvolvido com ❤️ especialmente para sua Auto Peças**

Versão 1.0 - Janeiro 2026
