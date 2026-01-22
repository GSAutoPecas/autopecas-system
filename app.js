// ============================================
// APP.JS - Lógica Principal do Sistema
// ============================================

// Variáveis globais
let itensVendaAtual = [];
let itensOrcamentoAtual = [];

// ====== INICIALIZAÇÃO ======
document.addEventListener('DOMContentLoaded', function() {
    initApp();
    carregarDashboard();
    configurarBackupAutomatico();
});

function initApp() {
    // Atualizar data atual
    atualizarDataAtual();
    setInterval(atualizarDataAtual, 60000); // Atualiza a cada minuto
    
    // Carregar dados iniciais
    carregarSelectClientes();
    carregarSelectPecas();
    
    // Verificar se há dados salvos
    verificarDadosSalvos();
}

function verificarDadosSalvos() {
    const pecas = db.getPecas();
    const clientes = db.getClientes();
    const vendas = db.getVendas();
    
    if (pecas.length > 0 || clientes.length > 0 || vendas.length > 0) {
        const statusSalvo = document.getElementById('statusSalvo');
        if (statusSalvo) {
            statusSalvo.style.display = 'inline';
        }
    }
}

function mostrarIndicadorSalvo() {
    const statusSalvo = document.getElementById('statusSalvo');
    if (statusSalvo) {
        statusSalvo.style.display = 'inline';
        
        // Piscar por 2 segundos
        setTimeout(() => {
            statusSalvo.style.opacity = '0.5';
        }, 1000);
        setTimeout(() => {
            statusSalvo.style.opacity = '1';
        }, 2000);
    }
}

function atualizarDataAtual() {
    const agora = new Date();
    const opcoes = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    document.getElementById('currentDate').textContent = 
        agora.toLocaleDateString('pt-BR', opcoes);
}

// ====== NAVEGAÇÃO ======
function showSection(sectionId) {
    // Esconder todas as seções
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remover active do menu
    document.querySelectorAll('.sidebar li').forEach(item => {
        item.classList.remove('active');
    });
    
    // Mostrar seção selecionada
    document.getElementById(sectionId).classList.add('active');
    
    // Adicionar active no menu
    event.target.closest('li').classList.add('active');
    
    // Carregar dados da seção
    switch(sectionId) {
        case 'dashboard':
            carregarDashboard();
            break;
        case 'vendas':
            carregarVendas();
            break;
        case 'orcamentos':
            carregarOrcamentos();
            break;
        case 'estoque':
            carregarEstoque();
            break;
        case 'clientes':
            carregarClientes();
            break;
        case 'parceiros':
            carregarParceiros();
            break;
        case 'compatibilidade':
            carregarCompatibilidades();
            break;
        case 'configuracoes':
            carregarConfiguracoes();
            break;
    }
}

// ====== DASHBOARD ======
function carregarDashboard() {
    const stats = db.getEstatisticas();
    
    // Atualizar cards
    document.getElementById('vendasHoje').textContent = formatarMoeda(stats.totalVendasHoje);
    document.getElementById('qtdVendasHoje').textContent = `${stats.qtdVendasHoje} vendas`;
    
    document.getElementById('vendasMes').textContent = formatarMoeda(stats.totalVendasMes);
    document.getElementById('qtdVendasMes').textContent = `${stats.qtdVendasMes} vendas`;
    
    document.getElementById('estoqueCritico').textContent = stats.estoqueCritico;
    
    document.getElementById('parceirosDebito').textContent = formatarMoeda(stats.totalDevedorParceiros);
    document.getElementById('qtdParceirosDebito').textContent = `${stats.parceirosComDebito} mecânicos`;
    
    // Carregar tabelas
    carregarTabelaEstoqueBaixo();
    carregarTabelaDebitosVencidos();
}

function carregarTabelaEstoqueBaixo() {
    const pecas = db.getPecasEstoqueBaixo();
    const tbody = document.querySelector('#tabelaEstoqueBaixo tbody');
    
    tbody.innerHTML = '';
    
    if (pecas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state">Nenhuma peça com estoque baixo</td></tr>';
        return;
    }
    
    pecas.forEach(peca => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${peca.codigo}</td>
            <td>${peca.nome}</td>
            <td><strong>${peca.quantidade}</strong></td>
            <td>${peca.quantidadeMinima}</td>
        `;
        tbody.appendChild(tr);
    });
}

function carregarTabelaDebitosVencidos() {
    const parceiros = db.getParceiros().filter(p => p.saldoDevedor > 0);
    const tbody = document.querySelector('#tabelaDebitosVencidos tbody');
    
    tbody.innerHTML = '';
    
    if (parceiros.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state">Nenhum parceiro com débitos</td></tr>';
        return;
    }
    
    parceiros.forEach(parceiro => {
        // Calcular dias de atraso baseado na última compra
        const vendas = db.getVendasPorCliente(parceiro.id);
        const ultimaVenda = vendas.length > 0 ? vendas[vendas.length - 1] : null;
        let diasAtraso = 0;
        
        if (ultimaVenda) {
            const dataVenda = new Date(ultimaVenda.data);
            const hoje = new Date();
            diasAtraso = Math.floor((hoje - dataVenda) / (1000 * 60 * 60 * 24));
        }
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${parceiro.nome}</td>
            <td class="valor-destaque">${formatarMoeda(parceiro.saldoDevedor)}</td>
            <td>${diasAtraso > 0 ? diasAtraso + ' dias' : '-'}</td>
            <td>
                <button onclick="abrirPagamentoParceiro(${parceiro.id})" class="btn-success">
                    Registrar Pagamento
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ====== VENDAS ======
function carregarVendas() {
    carregarSelectClientes();
    carregarHistoricoVendas();
    limparVenda();
}

function carregarSelectClientes() {
    const clientes = db.getClientes();
    const selects = document.querySelectorAll('#vendaCliente, #orcamentoCliente');
    
    selects.forEach(select => {
        select.innerHTML = '<option value="">Selecione o cliente</option>';
        clientes.forEach(cliente => {
            const option = document.createElement('option');
            option.value = cliente.id;
            option.textContent = cliente.nome + (cliente.isParceiro ? ' (Parceiro)' : '');
            option.dataset.isParceiro = cliente.isParceiro;
            select.appendChild(option);
        });
    });
}

function verificarTipoCliente(clienteId) {
    if (!clienteId) return;
    
    const cliente = db.getClienteById(parseInt(clienteId));
    const selectTipo = document.getElementById('vendaTipo');
    const selectPagamento = document.getElementById('vendaFormaPagamento');
    
    if (cliente && cliente.isParceiro) {
        selectTipo.value = 'parceiro';
        selectPagamento.value = 'prazo';
    } else {
        selectTipo.value = 'balcao';
        if (selectPagamento.value === 'prazo') {
            selectPagamento.value = 'dinheiro';
        }
    }
    
    // Recalcular preços dos itens já adicionados
    recalcularItensVenda(cliente);
}

function recalcularItensVenda(cliente) {
    if (itensVendaAtual.length === 0) return;
    
    itensVendaAtual.forEach(item => {
        const peca = db.getPecaById(item.pecaId);
        if (!peca) return;
        
        // Selecionar preço baseado no tipo de cliente
        if (cliente && cliente.isParceiro) {
            item.precoUnitario = peca.precoParceiro || peca.precoVenda;
        } else {
            item.precoUnitario = peca.precoBalcao || peca.precoVenda;
        }
        
        item.subtotal = item.quantidade * item.precoUnitario;
    });
    
    atualizarTabelaItensVenda();
}

function buscarPecaParaVenda(termo) {
    const resultadoDiv = document.getElementById('resultadoBuscaPeca');
    
    if (!termo || termo.length < 2) {
        resultadoDiv.classList.remove('active');
        return;
    }
    
    const pecas = db.getPecas();
    const resultados = pecas.filter(p => 
        p.codigo.toLowerCase().includes(termo.toLowerCase()) ||
        p.nome.toLowerCase().includes(termo.toLowerCase()) ||
        (p.codigoBarras && p.codigoBarras.includes(termo))
    ).slice(0, 10);
    
    if (resultados.length === 0) {
        resultadoDiv.innerHTML = '<div class="resultado-item">Nenhuma peça encontrada</div>';
        resultadoDiv.classList.add('active');
        return;
    }
    
    resultadoDiv.innerHTML = '';
    resultados.forEach(peca => {
        const div = document.createElement('div');
        div.className = 'resultado-item';
        div.innerHTML = `
            <strong>${peca.codigo}</strong> - ${peca.nome}<br>
            <small>Estoque: ${peca.quantidade} | Preço: ${formatarMoeda(peca.precoVenda)}</small>
        `;
        div.onclick = () => adicionarItemVenda(peca);
        resultadoDiv.appendChild(div);
    });
    
    resultadoDiv.classList.add('active');
}

function adicionarItemVenda(peca) {
    // Verificar tipo de cliente
    const clienteId = document.getElementById('vendaCliente').value;
    const cliente = clienteId ? db.getClienteById(parseInt(clienteId)) : null;
    
    // Selecionar preço baseado no tipo de cliente
    let precoVenda;
    if (cliente && cliente.isParceiro) {
        precoVenda = peca.precoParceiro || peca.precoVenda;
    } else {
        precoVenda = peca.precoBalcao || peca.precoVenda;
    }
    
    // Verificar se já existe
    const itemExistente = itensVendaAtual.find(item => item.pecaId === peca.id);
    
    if (itemExistente) {
        if (itemExistente.quantidade < peca.quantidade) {
            itemExistente.quantidade++;
            itemExistente.subtotal = itemExistente.quantidade * precoVenda;
        } else {
            alert('Quantidade em estoque insuficiente!');
            return;
        }
    } else {
        if (peca.quantidade <= 0) {
            alert('Peça sem estoque!');
            return;
        }
        
        itensVendaAtual.push({
            pecaId: peca.id,
            codigo: peca.codigo,
            nome: peca.nome,
            quantidade: 1,
            precoUnitario: precoVenda,
            subtotal: precoVenda
        });
    }
    
    atualizarTabelaItensVenda();
    document.getElementById('buscaPecaVenda').value = '';
    document.getElementById('resultadoBuscaPeca').classList.remove('active');
}

function atualizarTabelaItensVenda() {
    const tbody = document.querySelector('#tabelaItensVenda tbody');
    tbody.innerHTML = '';
    
    let total = 0;
    
    itensVendaAtual.forEach((item, index) => {
        total += item.subtotal;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.codigo}</td>
            <td>${item.nome}</td>
            <td>
                <input type="number" 
                       value="${item.quantidade}" 
                       min="1" 
                       onchange="alterarQuantidadeItem(${index}, this.value)"
                       style="width: 60px; padding: 5px;">
            </td>
            <td>${formatarMoeda(item.precoUnitario)}</td>
            <td>${formatarMoeda(item.subtotal)}</td>
            <td>
                <button onclick="removerItemVenda(${index})" class="btn-danger"></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    document.getElementById('totalVenda').textContent = formatarMoeda(total);
}

function alterarQuantidadeItem(index, novaQuantidade) {
    const item = itensVendaAtual[index];
    const peca = db.getPecaById(item.pecaId);
    
    novaQuantidade = parseInt(novaQuantidade);
    
    if (novaQuantidade <= 0) {
        removerItemVenda(index);
        return;
    }
    
    if (novaQuantidade > peca.quantidade) {
        alert('Quantidade em estoque insuficiente!');
        atualizarTabelaItensVenda();
        return;
    }
    
    item.quantidade = novaQuantidade;
    item.subtotal = item.quantidade * item.precoUnitario;
    
    atualizarTabelaItensVenda();
}

function removerItemVenda(index) {
    itensVendaAtual.splice(index, 1);
    atualizarTabelaItensVenda();
}

function limparVenda() {
    itensVendaAtual = [];
    document.getElementById('vendaCliente').value = '';
    document.getElementById('vendaTipo').value = 'balcao';
    document.getElementById('vendaFormaPagamento').value = 'dinheiro';
    document.getElementById('buscaPecaVenda').value = '';
    atualizarTabelaItensVenda();
}

function finalizarVenda() {
    const clienteId = document.getElementById('vendaCliente').value;
    const tipo = document.getElementById('vendaTipo').value;
    const formaPagamento = document.getElementById('vendaFormaPagamento').value;
    
    if (!clienteId) {
        alert('Selecione um cliente!');
        return;
    }
    
    if (itensVendaAtual.length === 0) {
        alert('Adicione pelo menos um item à venda!');
        return;
    }
    
    const total = itensVendaAtual.reduce((sum, item) => sum + item.subtotal, 0);
    
    const venda = {
        clienteId: parseInt(clienteId),
        tipo: tipo,
        formaPagamento: formaPagamento,
        itens: itensVendaAtual,
        total: total
    };
    
    db.saveVenda(venda);
    
    mostrarIndicadorSalvo();
    alert('Venda finalizada com sucesso!');
    limparVenda();
    carregarHistoricoVendas();
    carregarDashboard();
}

function carregarHistoricoVendas() {
    const vendas = db.getVendasHoje();
    const tbody = document.querySelector('#tabelaVendas tbody');
    
    tbody.innerHTML = '';
    
    if (vendas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Nenhuma venda hoje</td></tr>';
        return;
    }
    
    vendas.reverse().forEach(venda => {
        const cliente = db.getClienteById(venda.clienteId);
        const data = new Date(venda.data);
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${venda.id}</td>
            <td>${data.toLocaleString('pt-BR')}</td>
            <td>${cliente ? cliente.nome : 'Cliente Removido'}</td>
            <td><span class="badge badge-${venda.tipo}">${venda.tipo === 'balcao' ? 'Balcão' : 'Parceiro'}</span></td>
            <td>${formatarMoeda(venda.total)}</td>
            <td>${formatarFormaPagamento(venda.formaPagamento)}</td>
            <td>
                <button onclick="visualizarVenda(${venda.id})" class="btn-info">Ver</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function visualizarVenda(vendaId) {
    const venda = db.getVendaById(vendaId);
    const cliente = db.getClienteById(venda.clienteId);
    const config = db.getConfiguracoes();
    
    const conteudo = document.getElementById('conteudoVenda');
    
    let html = `
        <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: var(--primary-color); margin: 0;">G&S AUTO PEÇAS</h2>
            <p style="margin: 5px 0;">${config.endereco || ''}</p>
            <p style="margin: 5px 0;">${config.telefone || ''}</p>
            <hr style="margin: 20px 0; border: 1px solid var(--primary-color);">
        </div>
        
        <div style="background: var(--background); padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div>
                    <p><strong>Venda:</strong> #${venda.id}</p>
                    <p><strong>Data:</strong> ${new Date(venda.data).toLocaleString('pt-BR')}</p>
                </div>
                <div>
                    <p><strong>Cliente:</strong> ${cliente ? cliente.nome : 'Cliente Removido'}</p>
                    <p><strong>Tipo:</strong> ${venda.tipo === 'balcao' ? 'Balcão' : 'Parceiro'}</p>
                </div>
            </div>
            <p style="margin-top: 10px;"><strong>Pagamento:</strong> ${formatarFormaPagamento(venda.formaPagamento)}</p>
        </div>
        
        <h3 style="margin-bottom: 15px; color: var(--dark-gray);">Itens da Venda</h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <thead style="background: var(--dark-gray); color: white;">
                <tr>
                    <th style="padding: 12px; text-align: left;">Código</th>
                    <th style="padding: 12px; text-align: left;">Peça</th>
                    <th style="padding: 12px; text-align: center;">Qtd</th>
                    <th style="padding: 12px; text-align: right;">Preço Unit.</th>
                    <th style="padding: 12px; text-align: right;">Subtotal</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    venda.itens.forEach((item, index) => {
        const bgColor = index % 2 === 0 ? 'var(--background)' : 'white';
        html += `
            <tr style="background: ${bgColor};">
                <td style="padding: 10px;">${item.codigo}</td>
                <td style="padding: 10px;">${item.nome}</td>
                <td style="padding: 10px; text-align: center;">${item.quantidade}</td>
                <td style="padding: 10px; text-align: right;">${formatarMoeda(item.precoUnitario)}</td>
                <td style="padding: 10px; text-align: right; font-weight: bold;">${formatarMoeda(item.subtotal)}</td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
        
        <div style="background: var(--primary-color); color: white; padding: 20px; border-radius: 8px; text-align: right;">
            <h2 style="margin: 0;">TOTAL: ${formatarMoeda(venda.total)}</h2>
        </div>
        
        ${venda.observacoes ? `
            <div style="margin-top: 20px; padding: 15px; background: var(--background); border-radius: 8px;">
                <strong>Observações:</strong><br>${venda.observacoes}
            </div>
        ` : ''}
    `;
    
    conteudo.innerHTML = html;
    abrirModal('modalVisualizarVenda');
}

function imprimirVenda() {
    window.print();
}

// ====== ORÇAMENTOS ======
function carregarOrcamentos() {
    const orcamentos = db.getOrcamentos();
    const tbody = document.querySelector('#tabelaOrcamentos tbody');
    
    tbody.innerHTML = '';
    
    if (orcamentos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Nenhum orçamento cadastrado</td></tr>';
        return;
    }
    
    orcamentos.reverse().forEach(orc => {
        const cliente = db.getClienteById(orc.clienteId);
        const data = new Date(orc.data);
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${orc.id}</td>
            <td>${data.toLocaleDateString('pt-BR')}</td>
            <td>${cliente ? cliente.nome : 'Cliente Removido'}</td>
            <td>${formatarMoeda(orc.total)}</td>
            <td><span class="badge badge-${orc.status}">${formatarStatus(orc.status)}</span></td>
            <td>
                ${orc.status === 'pendente' ? `
                    <button onclick="aprovarOrcamento(${orc.id})" class="btn-success">Aprovar</button>
                    <button onclick="rejeitarOrcamento(${orc.id})" class="btn-danger">Rejeitar</button>
                ` : ''}
                <button onclick="visualizarOrcamento(${orc.id})" class="btn-info"></button>
                <button onclick="enviarOrcamentoWhatsApp(${orc.id})" class="btn-success">WhatsApp</button>
                ${orc.status === 'pendente' ? `
                    <button onclick="deleteOrcamento(${orc.id})" class="btn-danger"></button>
                ` : ''}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function novoOrcamento() {
    itensOrcamentoAtual = [];
    document.getElementById('orcamentoId').value = '';
    document.getElementById('orcamentoCliente').value = '';
    document.getElementById('orcamentoValidade').value = '7';
    document.getElementById('orcamentoObservacoes').value = '';
    atualizarTabelaItensOrcamento();
    abrirModal('modalOrcamento');
}

function buscarPecaParaOrcamento(termo) {
    const resultadoDiv = document.getElementById('resultadoBuscaPecaOrcamento');
    
    if (!termo || termo.length < 2) {
        resultadoDiv.classList.remove('active');
        return;
    }
    
    const pecas = db.getPecas();
    const resultados = pecas.filter(p => 
        p.codigo.toLowerCase().includes(termo.toLowerCase()) ||
        p.nome.toLowerCase().includes(termo.toLowerCase()) ||
        (p.codigoBarras && p.codigoBarras.includes(termo))
    ).slice(0, 10);
    
    if (resultados.length === 0) {
        resultadoDiv.innerHTML = '<div class="resultado-item">Nenhuma peça encontrada</div>';
        resultadoDiv.classList.add('active');
        return;
    }
    
    resultadoDiv.innerHTML = '';
    resultados.forEach(peca => {
        const div = document.createElement('div');
        div.className = 'resultado-item';
        div.innerHTML = `
            <strong>${peca.codigo}</strong> - ${peca.nome}<br>
            <small>Preço: ${formatarMoeda(peca.precoVenda)}</small>
        `;
        div.onclick = () => adicionarItemOrcamento(peca);
        resultadoDiv.appendChild(div);
    });
    
    resultadoDiv.classList.add('active');
}

function adicionarItemOrcamento(peca) {
    const itemExistente = itensOrcamentoAtual.find(item => item.pecaId === peca.id);
    
    if (itemExistente) {
        itemExistente.quantidade++;
        itemExistente.subtotal = itemExistente.quantidade * peca.precoVenda;
    } else {
        itensOrcamentoAtual.push({
            pecaId: peca.id,
            codigo: peca.codigo,
            nome: peca.nome,
            quantidade: 1,
            precoUnitario: peca.precoVenda,
            subtotal: peca.precoVenda
        });
    }
    
    atualizarTabelaItensOrcamento();
    document.getElementById('buscaPecaOrcamento').value = '';
    document.getElementById('resultadoBuscaPecaOrcamento').classList.remove('active');
}

function atualizarTabelaItensOrcamento() {
    const tbody = document.querySelector('#tabelaItensOrcamento tbody');
    tbody.innerHTML = '';
    
    let total = 0;
    
    itensOrcamentoAtual.forEach((item, index) => {
        total += item.subtotal;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.codigo}</td>
            <td>${item.nome}</td>
            <td>
                <input type="number" 
                       value="${item.quantidade}" 
                       min="1" 
                       onchange="alterarQuantidadeItemOrcamento(${index}, this.value)"
                       style="width: 60px; padding: 5px;">
            </td>
            <td>${formatarMoeda(item.precoUnitario)}</td>
            <td>${formatarMoeda(item.subtotal)}</td>
            <td>
                <button onclick="removerItemOrcamento(${index})" class="btn-danger"></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    document.getElementById('totalOrcamento').textContent = formatarMoeda(total);
}

function alterarQuantidadeItemOrcamento(index, novaQuantidade) {
    const item = itensOrcamentoAtual[index];
    novaQuantidade = parseInt(novaQuantidade);
    
    if (novaQuantidade <= 0) {
        removerItemOrcamento(index);
        return;
    }
    
    item.quantidade = novaQuantidade;
    item.subtotal = item.quantidade * item.precoUnitario;
    
    atualizarTabelaItensOrcamento();
}

function removerItemOrcamento(index) {
    itensOrcamentoAtual.splice(index, 1);
    atualizarTabelaItensOrcamento();
}

function salvarOrcamento() {
    const clienteId = document.getElementById('orcamentoCliente').value;
    const validade = document.getElementById('orcamentoValidade').value;
    const observacoes = document.getElementById('orcamentoObservacoes').value;
    
    if (!clienteId) {
        alert('Selecione um cliente!');
        return;
    }
    
    if (itensOrcamentoAtual.length === 0) {
        alert('Adicione pelo menos um item ao orçamento!');
        return;
    }
    
    const total = itensOrcamentoAtual.reduce((sum, item) => sum + item.subtotal, 0);
    
    const orcamento = {
        clienteId: parseInt(clienteId),
        validade: parseInt(validade),
        itens: itensOrcamentoAtual,
        total: total,
        observacoes: observacoes
    };
    
    db.saveOrcamento(orcamento);
    
    alert('Orçamento salvo com sucesso!');
    fecharModal();
    carregarOrcamentos();
}

function aprovarOrcamento(orcamentoId) {
    const formaPagamento = prompt('Forma de pagamento:\n1 - Dinheiro\n2 - PIX\n3 - Débito\n4 - Crédito\n5 - A Prazo', '1');
    
    const formas = {
        '1': 'dinheiro',
        '2': 'pix',
        '3': 'debito',
        '4': 'credito',
        '5': 'prazo'
    };
    
    if (!formas[formaPagamento]) {
        alert('Forma de pagamento inválida!');
        return;
    }
    
    db.converterOrcamentoEmVenda(orcamentoId, formas[formaPagamento]);
    alert('Orçamento aprovado e convertido em venda!');
    carregarOrcamentos();
    carregarDashboard();
}

function rejeitarOrcamento(orcamentoId) {
    if (confirm('Deseja realmente rejeitar este orçamento?')) {
        db.updateStatusOrcamento(orcamentoId, 'rejeitado');
        alert('Orçamento rejeitado!');
        carregarOrcamentos();
    }
}

function deleteOrcamento(orcamentoId) {
    if (confirm('Deseja realmente excluir este orçamento?')) {
        db.deleteOrcamento(orcamentoId);
        alert('Orçamento excluído!');
        carregarOrcamentos();
    }
}

function visualizarOrcamento(orcamentoId) {
    const orcamento = db.getOrcamentoById(orcamentoId);
    const cliente = db.getClienteById(orcamento.clienteId);
    
    let detalhes = `
ORÇAMENTO #${orcamento.id}

Cliente: ${cliente ? cliente.nome : 'Cliente Removido'}
Data: ${new Date(orcamento.data).toLocaleDateString('pt-BR')}
Validade: ${orcamento.validade} dias
Status: ${formatarStatus(orcamento.status)}

ITENS:
${orcamento.itens.map(item => 
    `${item.quantidade}x ${item.nome} - ${formatarMoeda(item.subtotal)}`
).join('\n')}

TOTAL: ${formatarMoeda(orcamento.total)}

${orcamento.observacoes ? 'Observações: ' + orcamento.observacoes : ''}
    `;
    
    alert(detalhes);
}

function enviarOrcamentoWhatsApp(orcamentoId) {
    const orcamento = db.getOrcamentoById(orcamentoId);
    const cliente = db.getClienteById(orcamento.clienteId);
    const config = db.getConfiguracoes();
    
    if (!cliente || !cliente.telefone) {
        alert('Cliente sem telefone cadastrado!');
        return;
    }
    
    let mensagem = `*${config.nomeEmpresa || 'Auto Peças'}*\n\n`;
    mensagem += `*ORÇAMENTO #${orcamento.id}*\n\n`;
    mensagem += `Cliente: ${cliente.nome}\n`;
    mensagem += `Data: ${new Date(orcamento.data).toLocaleDateString('pt-BR')}\n`;
    mensagem += `Validade: ${orcamento.validade} dias\n\n`;
    mensagem += `*ITENS:*\n`;
    
    orcamento.itens.forEach(item => {
        mensagem += `${item.quantidade}x ${item.nome}\n`;
        mensagem += `   ${formatarMoeda(item.precoUnitario)} = ${formatarMoeda(item.subtotal)}\n`;
    });
    
    mensagem += `\n*TOTAL: ${formatarMoeda(orcamento.total)}*\n`;
    
    if (orcamento.observacoes) {
        mensagem += `\nObservações: ${orcamento.observacoes}`;
    }
    
    const telefone = cliente.telefone.replace(/\D/g, '');
    const url = `https://wa.me/55${telefone}?text=${encodeURIComponent(mensagem)}`;
    
    window.open(url, '_blank');
}

function calcularPrecosDuplos() {
    const custo = parseFloat(document.getElementById('pecaPrecoCusto').value) || 0;
    
    // Calcular preço de balcão (55%)
    const precoBalcao = custo * 1.55;
    const lucroBalcao = precoBalcao - custo;
    
    // Calcular preço parceiro (30%)
    const precoParceiro = custo * 1.30;
    const lucroParceiro = precoParceiro - custo;
    
    // Atualizar campos
    document.getElementById('pecaPrecoBalcao').value = precoBalcao.toFixed(2);
    document.getElementById('pecaPrecoParceiro').value = precoParceiro.toFixed(2);
    
    document.getElementById('infoLucroBalcao').textContent = formatarMoeda(lucroBalcao);
    document.getElementById('infoLucroParceiro').textContent = formatarMoeda(lucroParceiro);
}

function novaPeca() {
    document.getElementById('pecaId').value = '';
    document.getElementById('pecaCodigo').value = '';
    document.getElementById('pecaCodigoBarras').value = '';
    document.getElementById('pecaNome').value = '';
    document.getElementById('pecaCategoria').value = '';
    document.getElementById('pecaQuantidade').value = '0';
    document.getElementById('pecaQuantidadeMinima').value = '1';
    document.getElementById('pecaPrecoCusto').value = '';
    document.getElementById('pecaPrecoBalcao').value = '';
    document.getElementById('pecaPrecoParceiro').value = '';
    document.getElementById('pecaDescricao').value = '';
    document.getElementById('infoLucroBalcao').textContent = 'R$ 0,00';
    document.getElementById('infoLucroParceiro').textContent = 'R$ 0,00';
    document.getElementById('tituloModalPeca').textContent = 'Nova Peça';
    
    // Carregar categorias no datalist
    const categorias = db.getCategorias();
    const datalist = document.getElementById('categorias');
    datalist.innerHTML = '';
    categorias.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        datalist.appendChild(option);
    });
    
    abrirModal('modalPeca');
}

function editarPeca(pecaId) {
    const peca = db.getPecaById(pecaId);
    
    document.getElementById('pecaId').value = peca.id;
    document.getElementById('pecaCodigo').value = peca.codigo;
    document.getElementById('pecaCodigoBarras').value = peca.codigoBarras || '';
    document.getElementById('pecaNome').value = peca.nome;
    document.getElementById('pecaCategoria').value = peca.categoria || '';
    document.getElementById('pecaQuantidade').value = peca.quantidade;
    document.getElementById('pecaQuantidadeMinima').value = peca.quantidadeMinima;
    document.getElementById('pecaPrecoCusto').value = peca.precoCusto;
    document.getElementById('pecaPrecoBalcao').value = peca.precoBalcao || (peca.precoCusto * 1.55).toFixed(2);
    document.getElementById('pecaPrecoParceiro').value = peca.precoParceiro || (peca.precoCusto * 1.30).toFixed(2);
    document.getElementById('pecaDescricao').value = peca.descricao || '';
    
    const lucroBalcao = (peca.precoBalcao || (peca.precoCusto * 1.55)) - peca.precoCusto;
    const lucroParceiro = (peca.precoParceiro || (peca.precoCusto * 1.30)) - peca.precoCusto;
    
    document.getElementById('infoLucroBalcao').textContent = formatarMoeda(lucroBalcao);
    document.getElementById('infoLucroParceiro').textContent = formatarMoeda(lucroParceiro);
    document.getElementById('tituloModalPeca').textContent = 'Editar Peça';
    
    abrirModal('modalPeca');
}

function salvarPeca() {
    const id = document.getElementById('pecaId').value;
    const codigo = document.getElementById('pecaCodigo').value.trim();
    const codigoBarras = document.getElementById('pecaCodigoBarras').value.trim();
    const nome = document.getElementById('pecaNome').value.trim();
    const categoria = document.getElementById('pecaCategoria').value.trim();
    const quantidade = parseInt(document.getElementById('pecaQuantidade').value);
    const quantidadeMinima = parseInt(document.getElementById('pecaQuantidadeMinima').value);
    const precoCusto = parseFloat(document.getElementById('pecaPrecoCusto').value);
    const precoBalcao = parseFloat(document.getElementById('pecaPrecoBalcao').value);
    const precoParceiro = parseFloat(document.getElementById('pecaPrecoParceiro').value);
    const descricao = document.getElementById('pecaDescricao').value.trim();
    
    if (!codigo || !nome || isNaN(quantidade) || isNaN(precoCusto) || isNaN(precoBalcao) || isNaN(precoParceiro)) {
        alert('Preencha todos os campos obrigatórios!');
        return;
    }
    
    const peca = {
        id: id ? parseInt(id) : undefined,
        codigo,
        codigoBarras,
        nome,
        categoria,
        quantidade,
        quantidadeMinima,
        precoCusto,
        precoBalcao,
        precoParceiro,
        precoVenda: precoBalcao, // Manter compatibilidade
        descricao
    };
    
    db.savePeca(peca);
    
    alert('Peça salva com sucesso!');
    fecharModal();
    carregarEstoque();
    carregarDashboard();
}

// ====== ESTOQUE ======
function carregarEstoque() {
    const pecas = db.getPecas();
    const tbody = document.querySelector('#tabelaEstoque tbody');
    
    // Carregar categorias no filtro
    const categorias = db.getCategorias();
    const selectCategoria = document.getElementById('filtroCategoria');
    selectCategoria.innerHTML = '<option value="">Todas as categorias</option>';
    categorias.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        selectCategoria.appendChild(option);
    });
    
    tbody.innerHTML = '';
    
    if (pecas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="empty-state">Nenhuma peça cadastrada</td></tr>';
        return;
    }
    
    pecas.forEach(peca => {
        const precoBalcao = peca.precoBalcao || (peca.precoCusto * 1.55);
        const precoParceiro = peca.precoParceiro || (peca.precoCusto * 1.30);
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${peca.codigo}</td>
            <td>${peca.codigoBarras || '-'}</td>
            <td>${peca.nome}</td>
            <td>${peca.categoria || '-'}</td>
            <td><strong>${peca.quantidade}</strong></td>
            <td>${peca.quantidadeMinima}</td>
            <td>${formatarMoeda(peca.precoCusto)}</td>
            <td style="font-weight: 600; color: var(--dark-gray);">${formatarMoeda(precoBalcao)}</td>
            <td style="font-weight: 600; color: var(--primary-color);">${formatarMoeda(precoParceiro)}</td>
            <td>
                <button onclick="editarPeca(${peca.id})" class="btn-info"></button>
                <button onclick="deletePeca(${peca.id})" class="btn-danger"></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function filtrarEstoque() {
    const filtroTexto = document.getElementById('filtroEstoque').value.toLowerCase();
    const filtroCategoria = document.getElementById('filtroCategoria').value;
    
    const pecas = db.getPecas();
    const pecasFiltradas = pecas.filter(p => {
        const matchTexto = !filtroTexto || 
            p.codigo.toLowerCase().includes(filtroTexto) ||
            p.nome.toLowerCase().includes(filtroTexto) ||
            (p.codigoBarras && p.codigoBarras.includes(filtroTexto));
        
        const matchCategoria = !filtroCategoria || p.categoria === filtroCategoria;
        
        return matchTexto && matchCategoria;
    });
    
    const tbody = document.querySelector('#tabelaEstoque tbody');
    tbody.innerHTML = '';
    
    if (pecasFiltradas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="empty-state">Nenhuma peça encontrada</td></tr>';
        return;
    }
    
    pecasFiltradas.forEach(peca => {
        const precoBalcao = peca.precoBalcao || (peca.precoCusto * 1.55);
        const precoParceiro = peca.precoParceiro || (peca.precoCusto * 1.30);
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${peca.codigo}</td>
            <td>${peca.codigoBarras || '-'}</td>
            <td>${peca.nome}</td>
            <td>${peca.categoria || '-'}</td>
            <td><strong>${peca.quantidade}</strong></td>
            <td>${peca.quantidadeMinima}</td>
            <td>${formatarMoeda(peca.precoCusto)}</td>
            <td style="font-weight: 600; color: var(--dark-gray);">${formatarMoeda(precoBalcao)}</td>
            <td style="font-weight: 600; color: var(--primary-color);">${formatarMoeda(precoParceiro)}</td>
            <td>
                <button onclick="editarPeca(${peca.id})" class="btn-info"></button>
                <button onclick="deletePeca(${peca.id})" class="btn-danger"></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function novaPeca() {
    document.getElementById('pecaId').value = '';
    document.getElementById('pecaCodigo').value = '';
    document.getElementById('pecaCodigoBarras').value = '';
    document.getElementById('pecaNome').value = '';
    document.getElementById('pecaCategoria').value = '';
    document.getElementById('pecaQuantidade').value = '0';
    document.getElementById('pecaQuantidadeMinima').value = '1';
    document.getElementById('pecaPrecoCusto').value = '';
    document.getElementById('pecaPrecoVenda').value = '';
    document.getElementById('pecaDescricao').value = '';
    document.getElementById('tituloModalPeca').textContent = 'Nova Peça';
    
    // Carregar categorias no datalist
    const categorias = db.getCategorias();
    const datalist = document.getElementById('categorias');
    datalist.innerHTML = '';
    categorias.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        datalist.appendChild(option);
    });
    
    abrirModal('modalPeca');
}

function editarPeca(pecaId) {
    const peca = db.getPecaById(pecaId);
    
    document.getElementById('pecaId').value = peca.id;
    document.getElementById('pecaCodigo').value = peca.codigo;
    document.getElementById('pecaCodigoBarras').value = peca.codigoBarras || '';
    document.getElementById('pecaNome').value = peca.nome;
    document.getElementById('pecaCategoria').value = peca.categoria || '';
    document.getElementById('pecaQuantidade').value = peca.quantidade;
    document.getElementById('pecaQuantidadeMinima').value = peca.quantidadeMinima;
    document.getElementById('pecaPrecoCusto').value = peca.precoCusto;
    document.getElementById('pecaPrecoVenda').value = peca.precoVenda;
    document.getElementById('pecaDescricao').value = peca.descricao || '';
    document.getElementById('tituloModalPeca').textContent = 'Editar Peça';
    
    abrirModal('modalPeca');
}

function salvarPeca() {
    const id = document.getElementById('pecaId').value;
    const codigo = document.getElementById('pecaCodigo').value.trim();
    const codigoBarras = document.getElementById('pecaCodigoBarras').value.trim();
    const nome = document.getElementById('pecaNome').value.trim();
    const categoria = document.getElementById('pecaCategoria').value.trim();
    const quantidade = parseInt(document.getElementById('pecaQuantidade').value);
    const quantidadeMinima = parseInt(document.getElementById('pecaQuantidadeMinima').value);
    const precoCusto = parseFloat(document.getElementById('pecaPrecoCusto').value);
    const precoVenda = parseFloat(document.getElementById('pecaPrecoVenda').value);
    const descricao = document.getElementById('pecaDescricao').value.trim();
    
    if (!codigo || !nome || isNaN(quantidade) || isNaN(precoCusto) || isNaN(precoVenda)) {
        alert('Preencha todos os campos obrigatórios!');
        return;
    }
    
    if (precoVenda <= precoCusto) {
        if (!confirm('Preço de venda é menor ou igual ao custo. Deseja continuar?')) {
            return;
        }
    }
    
    const peca = {
        id: id ? parseInt(id) : undefined,
        codigo,
        codigoBarras,
        nome,
        categoria,
        quantidade,
        quantidadeMinima,
        precoCusto,
        precoVenda,
        descricao
    };
    
    db.savePeca(peca);
    
    alert('Peça salva com sucesso!');
    fecharModal();
    carregarEstoque();
    carregarDashboard();
}

function deletePeca(pecaId) {
    if (confirm('Deseja realmente excluir esta peça?')) {
        db.deletePeca(pecaId);
        alert('Peça excluída!');
        carregarEstoque();
        carregarDashboard();
    }
}

// ====== CLIENTES ======
function carregarClientes() {
    const clientes = db.getClientes();
    const tbody = document.querySelector('#tabelaClientes tbody');
    
    tbody.innerHTML = '';
    
    if (clientes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Nenhum cliente cadastrado</td></tr>';
        return;
    }
    
    clientes.forEach(cliente => {
        const vendas = db.getVendasPorCliente(cliente.id);
        const ultimaCompra = vendas.length > 0 ? 
            new Date(vendas[vendas.length - 1].data).toLocaleDateString('pt-BR') : 
            'Nunca';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${cliente.id}</td>
            <td>${cliente.nome}</td>
            <td>${cliente.telefone}</td>
            <td><span class="badge badge-${cliente.isParceiro ? 'parceiro' : 'balcao'}">${cliente.isParceiro ? 'Parceiro' : 'Balcão'}</span></td>
            <td>${ultimaCompra}</td>
            <td>
                <button onclick="editarCliente(${cliente.id})" class="btn-info"></button>
                <button onclick="verHistoricoCliente(${cliente.id})" class="btn-primary">Histórico</button>
                <button onclick="deleteCliente(${cliente.id})" class="btn-danger"></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function filtrarClientes() {
    const filtro = document.getElementById('filtroCliente').value.toLowerCase();
    
    const clientes = db.getClientes();
    const clientesFiltrados = clientes.filter(c =>
        c.nome.toLowerCase().includes(filtro) ||
        c.telefone.includes(filtro)
    );
    
    const tbody = document.querySelector('#tabelaClientes tbody');
    tbody.innerHTML = '';
    
    if (clientesFiltrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Nenhum cliente encontrado</td></tr>';
        return;
    }
    
    clientesFiltrados.forEach(cliente => {
        const vendas = db.getVendasPorCliente(cliente.id);
        const ultimaCompra = vendas.length > 0 ? 
            new Date(vendas[vendas.length - 1].data).toLocaleDateString('pt-BR') : 
            'Nunca';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${cliente.id}</td>
            <td>${cliente.nome}</td>
            <td>${cliente.telefone}</td>
            <td><span class="badge badge-${cliente.isParceiro ? 'parceiro' : 'balcao'}">${cliente.isParceiro ? 'Parceiro' : 'Balcão'}</span></td>
            <td>${ultimaCompra}</td>
            <td>
                <button onclick="editarCliente(${cliente.id})" class="btn-info"></button>
                <button onclick="verHistoricoCliente(${cliente.id})" class="btn-primary">Histórico</button>
                <button onclick="deleteCliente(${cliente.id})" class="btn-danger"></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function novoCliente() {
    document.getElementById('clienteId').value = '';
    document.getElementById('clienteNome').value = '';
    document.getElementById('clienteTelefone').value = '';
    document.getElementById('clienteParceiro').checked = false;
    document.getElementById('tituloModalCliente').textContent = 'Novo Cliente';
    
    abrirModal('modalCliente');
}

function editarCliente(clienteId) {
    const cliente = db.getClienteById(clienteId);
    
    document.getElementById('clienteId').value = cliente.id;
    document.getElementById('clienteNome').value = cliente.nome;
    document.getElementById('clienteTelefone').value = cliente.telefone;
    document.getElementById('clienteParceiro').checked = cliente.isParceiro || false;
    document.getElementById('tituloModalCliente').textContent = 'Editar Cliente';
    
    abrirModal('modalCliente');
}

function toggleParceiro() {
    // Não precisa mais fazer nada, removemos os campos extras
}

function salvarCliente() {
    const id = document.getElementById('clienteId').value;
    const nome = document.getElementById('clienteNome').value.trim();
    const telefone = document.getElementById('clienteTelefone').value.trim();
    const isParceiro = document.getElementById('clienteParceiro').checked;
    
    if (!nome || !telefone) {
        alert('Preencha os campos obrigatórios (Nome e Telefone)!');
        return;
    }
    
    const cliente = {
        id: id ? parseInt(id) : undefined,
        nome,
        telefone,
        isParceiro
    };
    
    db.saveCliente(cliente);
    
    mostrarIndicadorSalvo();
    alert('Cliente salvo com sucesso!');
    fecharModal();
    carregarClientes();
    carregarParceiros();
    carregarSelectClientes();
}

function deleteCliente(clienteId) {
    const vendas = db.getVendasPorCliente(clienteId);
    
    if (vendas.length > 0) {
        alert('Não é possível excluir um cliente que possui vendas registradas!');
        return;
    }
    
    if (confirm('Deseja realmente excluir este cliente?')) {
        db.deleteCliente(clienteId);
        alert('Cliente excluído!');
        carregarClientes();
        carregarSelectClientes();
    }
}

function verHistoricoCliente(clienteId) {
    const cliente = db.getClienteById(clienteId);
    const vendas = db.getVendasPorCliente(clienteId);
    
    let historico = `HISTÓRICO DE COMPRAS - ${cliente.nome}\n\n`;
    
    if (vendas.length === 0) {
        historico += 'Nenhuma compra registrada.';
    } else {
        vendas.forEach((venda, index) => {
            historico += `\n${index + 1}. Venda #${venda.id}\n`;
            historico += `   Data: ${new Date(venda.data).toLocaleString('pt-BR')}\n`;
            historico += `   Total: ${formatarMoeda(venda.total)}\n`;
            historico += `   Itens: ${venda.itens.length}\n`;
        });
        
        const totalGasto = vendas.reduce((sum, v) => sum + v.total, 0);
        historico += `\n\nTOTAL GASTO: ${formatarMoeda(totalGasto)}`;
    }
    
    alert(historico);
}

// ====== MECÂNICOS PARCEIROS ======
function carregarParceiros() {
    const parceiros = db.getParceiros();
    
    // Atualizar cards resumo
    const totalParceiros = parceiros.length;
    const totalAberto = parceiros.reduce((sum, p) => sum + (p.saldoDevedor || 0), 0);
    
    document.getElementById('totalParceiros').textContent = totalParceiros;
    document.getElementById('totalAbertoParceiros').textContent = formatarMoeda(totalAberto);
    
    // Criar abas
    const tabsContainer = document.getElementById('parceirosTabs');
    const contentContainer = document.getElementById('parceirosTabContent');
    
    tabsContainer.innerHTML = '';
    contentContainer.innerHTML = '';
    
    if (parceiros.length === 0) {
        contentContainer.innerHTML = '<div class="empty-state"><h3>Nenhum mecânico parceiro cadastrado</h3><p>Cadastre um cliente e marque como "Mecânico Parceiro"</p></div>';
        return;
    }
    
    // Criar aba para cada parceiro
    parceiros.forEach((parceiro, index) => {
        // Criar botão da aba
        const tab = document.createElement('div');
        tab.className = `parceiro-tab ${index === 0 ? 'active' : ''}`;
        tab.textContent = parceiro.nome;
        tab.onclick = () => ativarAbaParceiro(parceiro.id);
        tabsContainer.appendChild(tab);
        
        // Criar conteúdo da aba
        const vendas = db.getVendasPorCliente(parceiro.id);
        const pagamentos = db.getPagamentosPorCliente(parceiro.id);
        const totalCompras = vendas.reduce((sum, v) => sum + v.total, 0);
        const totalPago = pagamentos.reduce((sum, p) => sum + p.valor, 0);
        const ultimaCompra = vendas.length > 0 ? 
            new Date(vendas[vendas.length - 1].data).toLocaleDateString('pt-BR') : 
            'Nunca';
        
        const content = document.createElement('div');
        content.className = `parceiro-content ${index === 0 ? 'active' : ''}`;
        content.id = `parceiro-content-${parceiro.id}`;
        content.setAttribute('data-parceiro-id', parceiro.id);
        
        content.innerHTML = `
            <div class="parceiro-header">
                <h3>${parceiro.nome}</h3>
                <p><strong>Telefone:</strong> ${parceiro.telefone}</p>
                <p><strong>Última Compra:</strong> ${ultimaCompra}</p>
            </div>
            
            <div class="parceiro-stats">
                <div class="parceiro-stat-card">
                    <h4>Total em Compras</h4>
                    <div class="stat-value">${formatarMoeda(totalCompras)}</div>
                </div>
                <div class="parceiro-stat-card">
                    <h4>Total Pago</h4>
                    <div class="stat-value" style="color: var(--success-color);">${formatarMoeda(totalPago)}</div>
                </div>
                <div class="parceiro-stat-card" style="border-left-color: var(--danger-color);">
                    <h4>Saldo Devedor</h4>
                    <div class="stat-value" style="color: var(--danger-color);">${formatarMoeda(parceiro.saldoDevedor || 0)}</div>
                </div>
            </div>
            
            <div class="parceiro-actions">
                ${parceiro.saldoDevedor > 0 ? `
                    <button onclick="abrirPagamentoParceiro(${parceiro.id})" class="btn-success">
                        Registrar Pagamento
                    </button>
                ` : ''}
                <button onclick="editarCliente(${parceiro.id})" class="btn-info">
                     Editar Dados
                </button>
            </div>
            
            <h4 style="margin: 20px 0 10px 0;">Histórico de Compras</h4>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Data</th>
                            <th>Itens</th>
                            <th>Total</th>
                            <th>Pago</th>
                            <th>Saldo</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${vendas.length === 0 ? '<tr><td colspan="6" class="empty-state">Nenhuma compra registrada</td></tr>' : ''}
                        ${vendas.map(venda => {
                            const valorPago = venda.valorPago || 0;
                            const saldo = venda.total - valorPago;
                            const status = saldo === 0 ? 'Pago' : 'Pendente';
                            const statusClass = saldo === 0 ? 'success' : 'warning';
                            
                            return `
                                <tr>
                                    <td>${new Date(venda.data).toLocaleDateString('pt-BR')}</td>
                                    <td>${venda.itens.length} peça(s)</td>
                                    <td>${formatarMoeda(venda.total)}</td>
                                    <td style="color: var(--success-color);">${formatarMoeda(valorPago)}</td>
                                    <td class="${saldo > 0 ? 'valor-destaque' : ''}">${formatarMoeda(saldo)}</td>
                                    <td><span class="badge badge-${statusClass}">${status}</span></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            
            <h4 style="margin: 20px 0 10px 0;">Histórico de Pagamentos</h4>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Data</th>
                            <th>Valor</th>
                            <th>Forma de Pagamento</th>
                            <th>Observações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${pagamentos.length === 0 ? '<tr><td colspan="4" class="empty-state">Nenhum pagamento registrado</td></tr>' : ''}
                        ${pagamentos.map(pag => `
                            <tr>
                                <td>${new Date(pag.data).toLocaleDateString('pt-BR')}</td>
                                <td style="color: var(--success-color); font-weight: bold;">${formatarMoeda(pag.valor)}</td>
                                <td>${formatarFormaPagamento(pag.formaPagamento)}</td>
                                <td>${pag.observacoes || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        
        contentContainer.appendChild(content);
    });
}

function ativarAbaParceiro(parceiroId) {
    // Remover active de todas as abas e conteúdos
    document.querySelectorAll('.parceiro-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.parceiro-content').forEach(content => content.classList.remove('active'));
    
    // Ativar aba e conteúdo selecionados
    event.target.classList.add('active');
    document.getElementById(`parceiro-content-${parceiroId}`).classList.add('active');
}

function verDetalhesParceiro(clienteId) {
    const parceiro = db.getClienteById(clienteId);
    const vendas = db.getVendasPorCliente(clienteId);
    const pagamentos = db.getPagamentosPorCliente(clienteId);
    
    document.getElementById('tituloDetalhesParceiro').textContent = parceiro.nome;
    document.getElementById('detalheTelefone').textContent = parceiro.telefone;
    document.getElementById('detalheSaldo').textContent = formatarMoeda(parceiro.saldoDevedor || 0);
    
    // Carregar compras
    const tbodyCompras = document.querySelector('#tabelaComprasParceiro tbody');
    tbodyCompras.innerHTML = '';
    
    if (vendas.length === 0) {
        tbodyCompras.innerHTML = '<tr><td colspan="5" class="empty-state">Nenhuma compra registrada</td></tr>';
    } else {
        vendas.forEach(venda => {
            const valorPago = venda.valorPago || 0;
            const saldo = venda.total - valorPago;
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${new Date(venda.data).toLocaleDateString('pt-BR')}</td>
                <td>${venda.itens.length} item(ns)</td>
                <td>${formatarMoeda(venda.total)}</td>
                <td>${formatarMoeda(valorPago)}</td>
                <td class="${saldo > 0 ? 'valor-destaque' : ''}">${formatarMoeda(saldo)}</td>
            `;
            tbodyCompras.appendChild(tr);
        });
    }
    
    // Carregar pagamentos
    const tbodyPagamentos = document.querySelector('#tabelaPagamentosParceiro tbody');
    tbodyPagamentos.innerHTML = '';
    
    if (pagamentos.length === 0) {
        tbodyPagamentos.innerHTML = '<tr><td colspan="4" class="empty-state">Nenhum pagamento registrado</td></tr>';
    } else {
        pagamentos.forEach(pag => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${new Date(pag.data).toLocaleDateString('pt-BR')}</td>
                <td>${formatarMoeda(pag.valor)}</td>
                <td>${formatarFormaPagamento(pag.formaPagamento)}</td>
                <td>${pag.observacoes || '-'}</td>
            `;
            tbodyPagamentos.appendChild(tr);
        });
    }
    
    abrirModal('modalDetalhesParceiro');
}

function abrirPagamentoParceiro(clienteId) {
    const parceiro = db.getClienteById(clienteId);
    
    document.getElementById('pagamentoClienteId').value = clienteId;
    document.getElementById('pagamentoNomeParceiro').textContent = parceiro.nome;
    document.getElementById('pagamentoSaldoDevedor').textContent = formatarMoeda(parceiro.saldoDevedor || 0);
    document.getElementById('pagamentoValor').value = '';
    document.getElementById('pagamentoFormaPagamento').value = 'dinheiro';
    document.getElementById('pagamentoObservacoes').value = '';
    
    abrirModal('modalPagamentoParceiro');
}

function salvarPagamentoParceiro() {
    const clienteId = parseInt(document.getElementById('pagamentoClienteId').value);
    const valor = parseFloat(document.getElementById('pagamentoValor').value);
    const formaPagamento = document.getElementById('pagamentoFormaPagamento').value;
    const observacoes = document.getElementById('pagamentoObservacoes').value.trim();
    
    if (isNaN(valor) || valor <= 0) {
        alert('Informe um valor válido!');
        return;
    }
    
    const parceiro = db.getClienteById(clienteId);
    
    if (valor > parceiro.saldoDevedor) {
        if (!confirm(`Valor informado (${formatarMoeda(valor)}) é maior que o saldo devedor (${formatarMoeda(parceiro.saldoDevedor)}). Deseja continuar?`)) {
            return;
        }
    }
    
    const pagamento = {
        clienteId,
        valor,
        formaPagamento,
        observacoes
    };
    
    db.savePagamento(pagamento);
    
    alert('Pagamento registrado com sucesso!');
    fecharModal();
    carregarParceiros();
    carregarDashboard();
}

// ====== COMPATIBILIDADE ======
function carregarCompatibilidades() {
    const compatibilidades = db.getCompatibilidades();
    const tbody = document.querySelector('#tabelaCompatibilidade tbody');
    
    tbody.innerHTML = '';
    
    if (compatibilidades.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Nenhuma compatibilidade cadastrada</td></tr>';
        return;
    }
    
    compatibilidades.forEach(comp => {
        const peca = db.getPecaById(comp.pecaId);
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${peca ? peca.nome : 'Peça Removida'}</td>
            <td>${comp.marca}</td>
            <td>${comp.modelo}</td>
            <td>${comp.anoInicial}</td>
            <td>${comp.anoFinal}</td>
            <td>
                <button onclick="deleteCompatibilidade(${comp.id})" class="btn-danger"></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function novaCompatibilidade() {
    // Carregar peças no select
    const pecas = db.getPecas();
    const select = document.getElementById('compPeca');
    select.innerHTML = '<option value="">Selecione a peça</option>';
    
    pecas.forEach(peca => {
        const option = document.createElement('option');
        option.value = peca.id;
        option.textContent = `${peca.codigo} - ${peca.nome}`;
        select.appendChild(option);
    });
    
    document.getElementById('compMarca').value = '';
    document.getElementById('compModelo').value = '';
    document.getElementById('compAnoInicial').value = '';
    document.getElementById('compAnoFinal').value = '';
    document.getElementById('compObservacoes').value = '';
    
    abrirModal('modalCompatibilidade');
}

function salvarCompatibilidade() {
    const pecaId = document.getElementById('compPeca').value;
    const marca = document.getElementById('compMarca').value.trim();
    const modelo = document.getElementById('compModelo').value.trim();
    const anoInicial = parseInt(document.getElementById('compAnoInicial').value);
    const anoFinal = parseInt(document.getElementById('compAnoFinal').value);
    const observacoes = document.getElementById('compObservacoes').value.trim();
    
    if (!pecaId || !marca || !modelo || isNaN(anoInicial) || isNaN(anoFinal)) {
        alert('Preencha todos os campos obrigatórios!');
        return;
    }
    
    if (anoFinal < anoInicial) {
        alert('Ano final não pode ser menor que ano inicial!');
        return;
    }
    
    const compatibilidade = {
        pecaId: parseInt(pecaId),
        marca,
        modelo,
        anoInicial,
        anoFinal,
        observacoes
    };
    
    db.saveCompatibilidade(compatibilidade);
    
    alert('Compatibilidade salva com sucesso!');
    fecharModal();
    carregarCompatibilidades();
}

function deleteCompatibilidade(compId) {
    if (confirm('Deseja realmente excluir esta compatibilidade?')) {
        db.deleteCompatibilidade(compId);
        alert('Compatibilidade excluída!');
        carregarCompatibilidades();
    }
}

function buscarCompatibilidade() {
    const marca = document.getElementById('buscaMarca').value.trim();
    const modelo = document.getElementById('buscaModelo').value.trim();
    const ano = document.getElementById('buscaAno').value.trim();
    const tipoPeca = document.getElementById('buscaTipoPeca').value.trim();
    
    if (!marca && !modelo && !ano && !tipoPeca) {
        alert('Preencha pelo menos um campo para buscar!');
        return;
    }
    
    const resultados = db.buscarCompatibilidade(marca, modelo, ano, tipoPeca);
    const resultadoDiv = document.getElementById('resultadoCompatibilidade');
    
    if (resultados.length === 0) {
        resultadoDiv.innerHTML = '<div class="empty-state"><h3>Nenhuma peça compatível encontrada</h3><p>Tente buscar com outros termos</p></div>';
        return;
    }
    
    let html = '<h3>Peças Compatíveis Encontradas:</h3><div class="table-container"><table><thead><tr><th>Código</th><th>Peça</th><th>Preço</th><th>Estoque</th><th>Compatível com</th><th>Ação</th></tr></thead><tbody>';
    
    resultados.forEach(resultado => {
        const peca = resultado.peca;
        if (!peca) return;
        
        html += `
            <tr>
                <td>${peca.codigo}</td>
                <td>${peca.nome}</td>
                <td>${formatarMoeda(peca.precoVenda)}</td>
                <td>${peca.quantidade}</td>
                <td>${resultado.marca} ${resultado.modelo} (${resultado.anoInicial}-${resultado.anoFinal})</td>
                <td>
                    <button onclick="verDetalhesPeca(${peca.id})" class="btn-info">Ver Detalhes</button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    resultadoDiv.innerHTML = html;
}

function verDetalhesPeca(pecaId) {
    const peca = db.getPecaById(pecaId);
    
    let detalhes = `
PEÇA: ${peca.nome}
Código: ${peca.codigo}
${peca.codigoBarras ? 'Código de Barras: ' + peca.codigoBarras : ''}
${peca.categoria ? 'Categoria: ' + peca.categoria : ''}

PREÇOS:
Custo: ${formatarMoeda(peca.precoCusto)}
Venda: ${formatarMoeda(peca.precoVenda)}
Margem: ${((peca.precoVenda - peca.precoCusto) / peca.precoCusto * 100).toFixed(2)}%

ESTOQUE:
Quantidade: ${peca.quantidade}
Mínimo: ${peca.quantidadeMinima}

${peca.descricao ? 'Descrição: ' + peca.descricao : ''}
    `;
    
    alert(detalhes);
}

// ====== RELATÓRIOS ======
function gerarRelatorioVendas() {
    const periodo = prompt('Período (dias):\n7 - Última semana\n30 - Último mês\n90 - Últimos 3 meses\n365 - Último ano', '30');
    
    if (!periodo) return;
    
    const dias = parseInt(periodo);
    const dataFim = new Date();
    const dataInicio = new Date();
    dataInicio.setDate(dataInicio.getDate() - dias);
    
    const vendas = db.getVendasPorPeriodo(dataInicio, dataFim);
    
    let html = '<div class="card"><h3> Relatório de Vendas</h3>';
    html += `<p>Período: ${dataInicio.toLocaleDateString('pt-BR')} a ${dataFim.toLocaleDateString('pt-BR')}</p>`;
    
    const totalVendas = vendas.reduce((sum, v) => sum + v.total, 0);
    const vendasBalcao = vendas.filter(v => v.tipo === 'balcao');
    const vendasParceiro = vendas.filter(v => v.tipo === 'parceiro');
    
    html += `
        <div class="dashboard-grid">
            <div class="card card-green">
                <h4>Total de Vendas</h4>
                <p class="big-number">${formatarMoeda(totalVendas)}</p>
                <small>${vendas.length} vendas</small>
            </div>
            <div class="card card-blue">
                <h4>Vendas Balcão</h4>
                <p class="big-number">${formatarMoeda(vendasBalcao.reduce((s, v) => s + v.total, 0))}</p>
                <small>${vendasBalcao.length} vendas</small>
            </div>
            <div class="card card-orange">
                <h4>Vendas Parceiros</h4>
                <p class="big-number">${formatarMoeda(vendasParceiro.reduce((s, v) => s + v.total, 0))}</p>
                <small>${vendasParceiro.length} vendas</small>
            </div>
            <div class="card card-info">
                <h4>Ticket Médio</h4>
                <p class="big-number">${vendas.length > 0 ? formatarMoeda(totalVendas / vendas.length) : 'R$ 0,00'}</p>
            </div>
        </div>
        
        <h4>Vendas por Forma de Pagamento</h4>
        <table>
            <thead><tr><th>Forma</th><th>Quantidade</th><th>Total</th></tr></thead>
            <tbody>
    `;
    
    const formasPagamento = {};
    vendas.forEach(v => {
        if (!formasPagamento[v.formaPagamento]) {
            formasPagamento[v.formaPagamento] = { qtd: 0, total: 0 };
        }
        formasPagamento[v.formaPagamento].qtd++;
        formasPagamento[v.formaPagamento].total += v.total;
    });
    
    Object.keys(formasPagamento).forEach(forma => {
        html += `
            <tr>
                <td>${formatarFormaPagamento(forma)}</td>
                <td>${formasPagamento[forma].qtd}</td>
                <td>${formatarMoeda(formasPagamento[forma].total)}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    
    document.getElementById('areaRelatorio').innerHTML = html;
}

function gerarRelatorioProdutos() {
    const periodo = prompt('Período (dias):\n7 - Última semana\n30 - Último mês\n90 - Últimos 3 meses\n365 - Último ano', '30');
    
    if (!periodo) return;
    
    const dias = parseInt(periodo);
    const dataFim = new Date();
    const dataInicio = new Date();
    dataInicio.setDate(dataInicio.getDate() - dias);
    
    const vendas = db.getVendasPorPeriodo(dataInicio, dataFim);
    
    // Agregar produtos vendidos
    const produtosVendidos = {};
    
    vendas.forEach(venda => {
        venda.itens.forEach(item => {
            if (!produtosVendidos[item.pecaId]) {
                produtosVendidos[item.pecaId] = {
                    codigo: item.codigo,
                    nome: item.nome,
                    quantidade: 0,
                    total: 0
                };
            }
            produtosVendidos[item.pecaId].quantidade += item.quantidade;
            produtosVendidos[item.pecaId].total += item.subtotal;
        });
    });
    
    // Ordenar por quantidade
    const ranking = Object.values(produtosVendidos).sort((a, b) => b.quantidade - a.quantidade);
    
    let html = '<div class="card"><h3> Produtos Mais Vendidos</h3>';
    html += `<p>Período: ${dataInicio.toLocaleDateString('pt-BR')} a ${dataFim.toLocaleDateString('pt-BR')}</p>`;
    html += '<table><thead><tr><th>Posição</th><th>Código</th><th>Produto</th><th>Qtd Vendida</th><th>Total</th></tr></thead><tbody>';
    
    if (ranking.length === 0) {
        html += '<tr><td colspan="5" class="empty-state">Nenhuma venda no período</td></tr>';
    } else {
        ranking.forEach((prod, index) => {
            html += `
                <tr>
                    <td><strong>${index + 1}º</strong></td>
                    <td>${prod.codigo}</td>
                    <td>${prod.nome}</td>
                    <td>${prod.quantidade}</td>
                    <td>${formatarMoeda(prod.total)}</td>
                </tr>
            `;
        });
    }
    
    html += '</tbody></table></div>';
    
    document.getElementById('areaRelatorio').innerHTML = html;
}

function gerarRelatorioInadimplencia() {
    const parceiros = db.getParceiros().filter(p => p.saldoDevedor > 0);
    
    let html = '<div class="card"><h3>Relatório de Inadimplência</h3>';
    
    const totalDevedor = parceiros.reduce((sum, p) => sum + p.saldoDevedor, 0);
    
    html += `
        <div class="dashboard-grid">
            <div class="card card-red">
                <h4>Total em Aberto</h4>
                <p class="big-number">${formatarMoeda(totalDevedor)}</p>
            </div>
            <div class="card card-orange">
                <h4>Parceiros em Débito</h4>
                <p class="big-number">${parceiros.length}</p>
            </div>
        </div>
        
        <h4>Detalhamento</h4>
        <table>
            <thead><tr><th>Mecânico</th><th>Telefone</th><th>Saldo Devedor</th><th>Última Compra</th></tr></thead>
            <tbody>
    `;
    
    if (parceiros.length === 0) {
        html += '<tr><td colspan="4" class="empty-state">Nenhum parceiro em débito</td></tr>';
    } else {
        parceiros.forEach(parceiro => {
            const vendas = db.getVendasPorCliente(parceiro.id);
            const ultimaCompra = vendas.length > 0 ? 
                new Date(vendas[vendas.length - 1].data).toLocaleDateString('pt-BR') : 
                'Nunca';
            
            html += `
                <tr>
                    <td>${parceiro.nome}</td>
                    <td>${parceiro.telefone}</td>
                    <td class="valor-destaque">${formatarMoeda(parceiro.saldoDevedor)}</td>
                    <td>${ultimaCompra}</td>
                </tr>
            `;
        });
    }
    
    html += '</tbody></table></div>';
    
    document.getElementById('areaRelatorio').innerHTML = html;
}

function gerarRelatorioLucro() {
    const periodo = prompt('Período (dias):\n7 - Última semana\n30 - Último mês\n90 - Últimos 3 meses\n365 - Último ano', '30');
    
    if (!periodo) return;
    
    const dias = parseInt(periodo);
    const dataFim = new Date();
    const dataInicio = new Date();
    dataInicio.setDate(dataInicio.getDate() - dias);
    
    const vendas = db.getVendasPorPeriodo(dataInicio, dataFim);
    
    let totalCusto = 0;
    let totalVenda = 0;
    
    vendas.forEach(venda => {
        venda.itens.forEach(item => {
            const peca = db.getPecaById(item.pecaId);
            if (peca) {
                totalCusto += peca.precoCusto * item.quantidade;
            }
        });
        totalVenda += venda.total;
    });
    
    const lucro = totalVenda - totalCusto;
    const margem = totalCusto > 0 ? ((lucro / totalCusto) * 100).toFixed(2) : 0;
    
    let html = '<div class="card"><h3>Relatório de Lucro e Margem</h3>';
    html += `<p>Período: ${dataInicio.toLocaleDateString('pt-BR')} a ${dataFim.toLocaleDateString('pt-BR')}</p>`;
    
    html += `
        <div class="dashboard-grid">
            <div class="card card-info">
                <h4>Total de Vendas</h4>
                <p class="big-number">${formatarMoeda(totalVenda)}</p>
            </div>
            <div class="card card-orange">
                <h4>Custo Total</h4>
                <p class="big-number">${formatarMoeda(totalCusto)}</p>
            </div>
            <div class="card card-green">
                <h4>Lucro</h4>
                <p class="big-number">${formatarMoeda(lucro)}</p>
            </div>
            <div class="card card-blue">
                <h4>Margem</h4>
                <p class="big-number">${margem}%</p>
            </div>
        </div>
    </div>`;
    
    document.getElementById('areaRelatorio').innerHTML = html;
}

function gerarRelatorioEstoque() {
    const pecas = db.getPecas();
    const totalPecas = pecas.length;
    const totalEstoque = pecas.reduce((sum, p) => sum + p.quantidade, 0);
    const valorEstoque = pecas.reduce((sum, p) => sum + (p.precoCusto * p.quantidade), 0);
    const estoqueCritico = pecas.filter(p => p.quantidade <= p.quantidadeMinima).length;
    
    let html = '<div class="card"><h3>Relatório de Estoque</h3>';
    
    html += `
        <div class="dashboard-grid">
            <div class="card card-info">
                <h4>Total de Peças</h4>
                <p class="big-number">${totalPecas}</p>
            </div>
            <div class="card card-blue">
                <h4>Unidades em Estoque</h4>
                <p class="big-number">${totalEstoque}</p>
            </div>
            <div class="card card-green">
                <h4>Valor do Estoque</h4>
                <p class="big-number">${formatarMoeda(valorEstoque)}</p>
            </div>
            <div class="card card-orange">
                <h4>Estoque Crítico</h4>
                <p class="big-number">${estoqueCritico}</p>
            </div>
        </div>
        
        <h4>Estoque por Categoria</h4>
        <table>
            <thead><tr><th>Categoria</th><th>Qtd Peças</th><th>Unidades</th><th>Valor</th></tr></thead>
            <tbody>
    `;
    
    const categorias = {};
    pecas.forEach(p => {
        const cat = p.categoria || 'Sem Categoria';
        if (!categorias[cat]) {
            categorias[cat] = { qtd: 0, unidades: 0, valor: 0 };
        }
        categorias[cat].qtd++;
        categorias[cat].unidades += p.quantidade;
        categorias[cat].valor += p.precoCusto * p.quantidade;
    });
    
    Object.keys(categorias).sort().forEach(cat => {
        html += `
            <tr>
                <td>${cat}</td>
                <td>${categorias[cat].qtd}</td>
                <td>${categorias[cat].unidades}</td>
                <td>${formatarMoeda(categorias[cat].valor)}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    
    document.getElementById('areaRelatorio').innerHTML = html;
}

function gerarRelatorioClientes() {
    const clientes = db.getClientes();
    const parceiros = clientes.filter(c => c.isParceiro);
    const balcao = clientes.filter(c => !c.isParceiro);
    
    let html = '<div class="card"><h3> Relatório de Clientes</h3>';
    
    html += `
        <div class="dashboard-grid">
            <div class="card card-info">
                <h4>Total de Clientes</h4>
                <p class="big-number">${clientes.length}</p>
            </div>
            <div class="card card-blue">
                <h4>Clientes de Balcão</h4>
                <p class="big-number">${balcao.length}</p>
            </div>
            <div class="card card-orange">
                <h4>Mecânicos Parceiros</h4>
                <p class="big-number">${parceiros.length}</p>
            </div>
        </div>
        
        <h4>Top 10 Clientes por Compras</h4>
        <table>
            <thead><tr><th>Posição</th><th>Cliente</th><th>Tipo</th><th>Total Compras</th><th>Qtd Compras</th></tr></thead>
            <tbody>
    `;
    
    const clientesComCompras = clientes.map(c => {
        const vendas = db.getVendasPorCliente(c.id);
        const total = vendas.reduce((sum, v) => sum + v.total, 0);
        return { ...c, totalCompras: total, qtdCompras: vendas.length };
    }).filter(c => c.totalCompras > 0)
      .sort((a, b) => b.totalCompras - a.totalCompras)
      .slice(0, 10);
    
    if (clientesComCompras.length === 0) {
        html += '<tr><td colspan="5" class="empty-state">Nenhuma venda registrada</td></tr>';
    } else {
        clientesComCompras.forEach((cliente, index) => {
            html += `
                <tr>
                    <td><strong>${index + 1}º</strong></td>
                    <td>${cliente.nome}</td>
                    <td><span class="badge badge-${cliente.isParceiro ? 'parceiro' : 'balcao'}">${cliente.isParceiro ? 'Parceiro' : 'Balcão'}</span></td>
                    <td>${formatarMoeda(cliente.totalCompras)}</td>
                    <td>${cliente.qtdCompras}</td>
                </tr>
            `;
        });
    }
    
    html += '</tbody></table></div>';
    
    document.getElementById('areaRelatorio').innerHTML = html;
}

// ====== CONFIGURAÇÕES ======
function carregarConfiguracoes() {
    const config = db.getConfiguracoes();
    
    document.getElementById('configNomeEmpresa').value = config.nomeEmpresa || '';
    document.getElementById('configCNPJ').value = config.cnpj || '';
    document.getElementById('configTelefone').value = config.telefone || '';
    document.getElementById('configEndereco').value = config.endereco || '';
    document.getElementById('configEstoqueMinimo').value = config.estoqueMinimoPadrao || 1;
}

function salvarConfiguracoes() {
    const config = {
        nomeEmpresa: document.getElementById('configNomeEmpresa').value.trim(),
        cnpj: document.getElementById('configCNPJ').value.trim(),
        telefone: document.getElementById('configTelefone').value.trim(),
        endereco: document.getElementById('configEndereco').value.trim(),
        estoqueMinimoPadrao: parseInt(document.getElementById('configEstoqueMinimo').value) || 1,
        backupAutomatico: true
    };
    
    db.saveConfiguracoes(config);
    alert('Configurações salvas com sucesso!');
}

// ====== BACKUP ======
function backupDatabase() {
    const data = db.exportData();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const dataAtual = new Date().toISOString().split('T')[0];
    a.download = `backup_autopecas_${dataAtual}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('Backup realizado com sucesso!\nArquivo salvo na pasta de Downloads.');
}

function importarBackup() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                
                if (confirm('ATENÇÃO: Isso vai substituir todos os dados atuais! Tem certeza?')) {
                    if (db.importData(data)) {
                        alert('Backup restaurado com sucesso!');
                        location.reload();
                    } else {
                        alert('Erro ao restaurar backup!');
                    }
                }
            } catch (error) {
                alert('Arquivo de backup inválido!');
                console.error(error);
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
}

function configurarBackupAutomatico() {
    // Backup automático diário às 23:00
    const agora = new Date();
    const proximoBackup = new Date();
    proximoBackup.setHours(23, 0, 0, 0);
    
    if (agora.getHours() >= 23) {
        proximoBackup.setDate(proximoBackup.getDate() + 1);
    }
    
    const tempoAteBackup = proximoBackup - agora;
    
    setTimeout(() => {
        backupDatabase();
        setInterval(backupDatabase, 24 * 60 * 60 * 1000); // A cada 24 horas
    }, tempoAteBackup);
}

// ====== MODALS ======
function abrirModal(modalId) {
    document.getElementById('modalOverlay').classList.add('active');
    document.getElementById(modalId).classList.add('active');
}

function fecharModal() {
    document.getElementById('modalOverlay').classList.remove('active');
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

function carregarSelectPecas() {
    const pecas = db.getPecas();
    const select = document.getElementById('compPeca');
    if (!select) return;
    
    select.innerHTML = '<option value="">Selecione a peça</option>';
    pecas.forEach(peca => {
        const option = document.createElement('option');
        option.value = peca.id;
        option.textContent = `${peca.codigo} - ${peca.nome}`;
        select.appendChild(option);
    });
}

// ====== UTILITÁRIOS ======
function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor || 0);
}

function formatarTelefone(input) {
    let valor = input.value.replace(/\D/g, '');
    
    if (valor.length <= 10) {
        // Formato: (00) 0000-0000
        valor = valor.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
    } else {
        // Formato: (00) 00000-0000
        valor = valor.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
    }
    
    input.value = valor;
}

function formatarFormaPagamento(forma) {
    const formas = {
        'dinheiro': 'Dinheiro',
        'pix': 'PIX',
        'debito': 'Cartão Débito',
        'credito': 'Cartão Crédito',
        'prazo': 'A Prazo'
    };
    return formas[forma] || forma;
}

function formatarStatus(status) {
    const statuses = {
        'pendente': 'Pendente',
        'aprovado': 'Aprovado',
        'rejeitado': 'Rejeitado'
    };
    return statuses[status] || status;
}

// Fechar modal ao clicar fora
document.addEventListener('click', function(e) {
    if (e.target.id === 'modalOverlay') {
        fecharModal();
    }
});

// Atalhos de teclado
document.addEventListener('keydown', function(e) {
    // ESC fecha modal
    if (e.key === 'Escape') {
        fecharModal();
    }
    
    // Ctrl+B para backup
    if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        backupDatabase();
    }
});

console.log('Sistema de Auto Peças carregado com sucesso!');
