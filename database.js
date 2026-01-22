// ============================================
// DATABASE.JS - Gerenciamento de Banco de Dados Local
// ============================================

class Database {
    constructor() {
        this.initDatabase();
    }

    initDatabase() {
        // Inicializa estruturas de dados se não existirem
        if (!localStorage.getItem('pecas')) {
            localStorage.setItem('pecas', JSON.stringify([]));
        }
        if (!localStorage.getItem('clientes')) {
            localStorage.setItem('clientes', JSON.stringify([]));
        }
        if (!localStorage.getItem('vendas')) {
            localStorage.setItem('vendas', JSON.stringify([]));
        }
        if (!localStorage.getItem('orcamentos')) {
            localStorage.setItem('orcamentos', JSON.stringify([]));
        }
        if (!localStorage.getItem('compatibilidades')) {
            localStorage.setItem('compatibilidades', JSON.stringify([]));
        }
        if (!localStorage.getItem('pagamentos')) {
            localStorage.setItem('pagamentos', JSON.stringify([]));
        }
        if (!localStorage.getItem('configuracoes')) {
            localStorage.setItem('configuracoes', JSON.stringify({
                nomeEmpresa: 'Auto Peças',
                cnpj: '',
                telefone: '',
                endereco: '',
                estoqueMinimoPadrao: 1,
                backupAutomatico: true
            }));
        }
        if (!localStorage.getItem('nextId')) {
            localStorage.setItem('nextId', JSON.stringify({
                peca: 1,
                cliente: 1,
                venda: 1,
                orcamento: 1,
                compatibilidade: 1,
                pagamento: 1
            }));
        }
    }

    // ====== PEÇAS ======
    getPecas() {
        return JSON.parse(localStorage.getItem('pecas')) || [];
    }

    getPecaById(id) {
        const pecas = this.getPecas();
        return pecas.find(p => p.id === id);
    }

    getPecaByCodigo(codigo) {
        const pecas = this.getPecas();
        return pecas.find(p => p.codigo === codigo);
    }

    getPecaByCodigoBarras(codigoBarras) {
        const pecas = this.getPecas();
        return pecas.find(p => p.codigoBarras === codigoBarras);
    }

    savePeca(peca) {
        const pecas = this.getPecas();
        const nextId = this.getNextId('peca');
        
        if (peca.id) {
            // Atualizar
            const index = pecas.findIndex(p => p.id === peca.id);
            if (index !== -1) {
                pecas[index] = { ...peca, updatedAt: new Date().toISOString() };
            }
        } else {
            // Criar novo
            peca.id = nextId;
            peca.createdAt = new Date().toISOString();
            peca.updatedAt = new Date().toISOString();
            pecas.push(peca);
            this.incrementId('peca');
        }
        
        localStorage.setItem('pecas', JSON.stringify(pecas));
        return peca;
    }

    deletePeca(id) {
        let pecas = this.getPecas();
        pecas = pecas.filter(p => p.id !== id);
        localStorage.setItem('pecas', JSON.stringify(pecas));
    }

    updateEstoque(pecaId, quantidade, operacao = 'add') {
        const pecas = this.getPecas();
        const index = pecas.findIndex(p => p.id === pecaId);
        
        if (index !== -1) {
            if (operacao === 'add') {
                pecas[index].quantidade += quantidade;
            } else if (operacao === 'subtract') {
                pecas[index].quantidade -= quantidade;
            } else {
                pecas[index].quantidade = quantidade;
            }
            pecas[index].updatedAt = new Date().toISOString();
            localStorage.setItem('pecas', JSON.stringify(pecas));
        }
    }

    getPecasEstoqueBaixo() {
        const pecas = this.getPecas();
        return pecas.filter(p => p.quantidade <= p.quantidadeMinima);
    }

    getCategorias() {
        const pecas = this.getPecas();
        const categorias = new Set(pecas.map(p => p.categoria).filter(c => c));
        return Array.from(categorias).sort();
    }

    // ====== CLIENTES ======
    getClientes() {
        return JSON.parse(localStorage.getItem('clientes')) || [];
    }

    getClienteById(id) {
        const clientes = this.getClientes();
        return clientes.find(c => c.id === id);
    }

    getParceiros() {
        const clientes = this.getClientes();
        return clientes.filter(c => c.isParceiro);
    }

    saveCliente(cliente) {
        const clientes = this.getClientes();
        const nextId = this.getNextId('cliente');
        
        if (cliente.id) {
            // Atualizar
            const index = clientes.findIndex(c => c.id === cliente.id);
            if (index !== -1) {
                clientes[index] = { ...cliente, updatedAt: new Date().toISOString() };
            }
        } else {
            // Criar novo
            cliente.id = nextId;
            cliente.saldoDevedor = 0;
            cliente.createdAt = new Date().toISOString();
            cliente.updatedAt = new Date().toISOString();
            clientes.push(cliente);
            this.incrementId('cliente');
        }
        
        localStorage.setItem('clientes', JSON.stringify(clientes));
        return cliente;
    }

    deleteCliente(id) {
        let clientes = this.getClientes();
        clientes = clientes.filter(c => c.id !== id);
        localStorage.setItem('clientes', JSON.stringify(clientes));
    }

    updateSaldoDevedor(clienteId, valor, operacao = 'add') {
        const clientes = this.getClientes();
        const index = clientes.findIndex(c => c.id === clienteId);
        
        if (index !== -1) {
            if (operacao === 'add') {
                clientes[index].saldoDevedor += valor;
            } else if (operacao === 'subtract') {
                clientes[index].saldoDevedor -= valor;
            } else {
                clientes[index].saldoDevedor = valor;
            }
            clientes[index].updatedAt = new Date().toISOString();
            localStorage.setItem('clientes', JSON.stringify(clientes));
        }
    }

    // ====== VENDAS ======
    getVendas() {
        return JSON.parse(localStorage.getItem('vendas')) || [];
    }

    getVendaById(id) {
        const vendas = this.getVendas();
        return vendas.find(v => v.id === id);
    }

    getVendasPorCliente(clienteId) {
        const vendas = this.getVendas();
        return vendas.filter(v => v.clienteId === clienteId);
    }

    getVendasPorPeriodo(dataInicio, dataFim) {
        const vendas = this.getVendas();
        return vendas.filter(v => {
            const dataVenda = new Date(v.data);
            return dataVenda >= dataInicio && dataVenda <= dataFim;
        });
    }

    saveVenda(venda) {
        const vendas = this.getVendas();
        const nextId = this.getNextId('venda');
        
        venda.id = nextId;
        venda.data = new Date().toISOString();
        venda.createdAt = new Date().toISOString();
        
        vendas.push(venda);
        this.incrementId('venda');
        
        localStorage.setItem('vendas', JSON.stringify(vendas));
        
        // Atualizar estoque
        venda.itens.forEach(item => {
            this.updateEstoque(item.pecaId, item.quantidade, 'subtract');
        });
        
        // Se for parceiro, atualizar saldo devedor
        if (venda.tipo === 'parceiro') {
            this.updateSaldoDevedor(venda.clienteId, venda.total, 'add');
        }
        
        return venda;
    }

    getVendasHoje() {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const amanha = new Date(hoje);
        amanha.setDate(amanha.getDate() + 1);
        
        return this.getVendasPorPeriodo(hoje, amanha);
    }

    getVendasMes() {
        const hoje = new Date();
        const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
        const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0, 23, 59, 59);
        
        return this.getVendasPorPeriodo(primeiroDia, ultimoDia);
    }

    // ====== ORÇAMENTOS ======
    getOrcamentos() {
        return JSON.parse(localStorage.getItem('orcamentos')) || [];
    }

    getOrcamentoById(id) {
        const orcamentos = this.getOrcamentos();
        return orcamentos.find(o => o.id === id);
    }

    saveOrcamento(orcamento) {
        const orcamentos = this.getOrcamentos();
        const nextId = this.getNextId('orcamento');
        
        if (orcamento.id) {
            // Atualizar
            const index = orcamentos.findIndex(o => o.id === orcamento.id);
            if (index !== -1) {
                orcamentos[index] = { ...orcamento, updatedAt: new Date().toISOString() };
            }
        } else {
            // Criar novo
            orcamento.id = nextId;
            orcamento.data = new Date().toISOString();
            orcamento.status = 'pendente';
            orcamento.createdAt = new Date().toISOString();
            orcamento.updatedAt = new Date().toISOString();
            orcamentos.push(orcamento);
            this.incrementId('orcamento');
        }
        
        localStorage.setItem('orcamentos', JSON.stringify(orcamentos));
        return orcamento;
    }

    updateStatusOrcamento(id, status) {
        const orcamentos = this.getOrcamentos();
        const index = orcamentos.findIndex(o => o.id === id);
        
        if (index !== -1) {
            orcamentos[index].status = status;
            orcamentos[index].updatedAt = new Date().toISOString();
            localStorage.setItem('orcamentos', JSON.stringify(orcamentos));
        }
    }

    deleteOrcamento(id) {
        let orcamentos = this.getOrcamentos();
        orcamentos = orcamentos.filter(o => o.id !== id);
        localStorage.setItem('orcamentos', JSON.stringify(orcamentos));
    }

    converterOrcamentoEmVenda(orcamentoId, formaPagamento) {
        const orcamento = this.getOrcamentoById(orcamentoId);
        if (!orcamento) return null;
        
        const cliente = this.getClienteById(orcamento.clienteId);
        
        const venda = {
            clienteId: orcamento.clienteId,
            tipo: cliente && cliente.isParceiro ? 'parceiro' : 'balcao',
            formaPagamento: formaPagamento,
            itens: orcamento.itens,
            total: orcamento.total,
            observacoes: `Orçamento #${orcamentoId} - ${orcamento.observacoes || ''}`
        };
        
        this.updateStatusOrcamento(orcamentoId, 'aprovado');
        return this.saveVenda(venda);
    }

    // ====== COMPATIBILIDADES ======
    getCompatibilidades() {
        return JSON.parse(localStorage.getItem('compatibilidades')) || [];
    }

    saveCompatibilidade(comp) {
        const compatibilidades = this.getCompatibilidades();
        const nextId = this.getNextId('compatibilidade');
        
        if (comp.id) {
            // Atualizar
            const index = compatibilidades.findIndex(c => c.id === comp.id);
            if (index !== -1) {
                compatibilidades[index] = { ...comp, updatedAt: new Date().toISOString() };
            }
        } else {
            // Criar novo
            comp.id = nextId;
            comp.createdAt = new Date().toISOString();
            comp.updatedAt = new Date().toISOString();
            compatibilidades.push(comp);
            this.incrementId('compatibilidade');
        }
        
        localStorage.setItem('compatibilidades', JSON.stringify(compatibilidades));
        return comp;
    }

    deleteCompatibilidade(id) {
        let compatibilidades = this.getCompatibilidades();
        compatibilidades = compatibilidades.filter(c => c.id !== id);
        localStorage.setItem('compatibilidades', JSON.stringify(compatibilidades));
    }

    buscarCompatibilidade(marca, modelo, ano, tipoPeca) {
        const compatibilidades = this.getCompatibilidades();
        const pecas = this.getPecas();
        
        return compatibilidades.filter(c => {
            const matchMarca = !marca || c.marca.toLowerCase().includes(marca.toLowerCase());
            const matchModelo = !modelo || c.modelo.toLowerCase().includes(modelo.toLowerCase());
            const matchAno = !ano || (parseInt(ano) >= c.anoInicial && parseInt(ano) <= c.anoFinal);
            
            if (!matchMarca || !matchModelo || !matchAno) return false;
            
            if (tipoPeca) {
                const peca = pecas.find(p => p.id === c.pecaId);
                if (!peca) return false;
                return peca.nome.toLowerCase().includes(tipoPeca.toLowerCase()) ||
                       (peca.categoria && peca.categoria.toLowerCase().includes(tipoPeca.toLowerCase()));
            }
            
            return true;
        }).map(c => {
            const peca = pecas.find(p => p.id === c.pecaId);
            return { ...c, peca };
        });
    }

    // ====== PAGAMENTOS ======
    getPagamentos() {
        return JSON.parse(localStorage.getItem('pagamentos')) || [];
    }

    getPagamentosPorCliente(clienteId) {
        const pagamentos = this.getPagamentos();
        return pagamentos.filter(p => p.clienteId === clienteId);
    }

    savePagamento(pagamento) {
        const pagamentos = this.getPagamentos();
        const nextId = this.getNextId('pagamento');
        
        pagamento.id = nextId;
        pagamento.data = new Date().toISOString();
        pagamento.createdAt = new Date().toISOString();
        
        pagamentos.push(pagamento);
        this.incrementId('pagamento');
        
        localStorage.setItem('pagamentos', JSON.stringify(pagamentos));
        
        // Abater do saldo devedor automaticamente dos pedidos mais antigos
        this.abaterPagamentoPedidosAntigos(pagamento.clienteId, pagamento.valor);
        
        return pagamento;
    }

    abaterPagamentoPedidosAntigos(clienteId, valorPagamento) {
        const vendas = this.getVendasPorCliente(clienteId);
        const vendasPendentes = vendas.filter(v => v.tipo === 'parceiro' && (!v.valorPago || v.valorPago < v.total))
                                      .sort((a, b) => new Date(a.data) - new Date(b.data));
        
        let valorRestante = valorPagamento;
        
        vendasPendentes.forEach(venda => {
            const valorDevido = venda.total - (venda.valorPago || 0);
            
            if (valorRestante > 0 && valorDevido > 0) {
                const valorAbater = Math.min(valorRestante, valorDevido);
                
                venda.valorPago = (venda.valorPago || 0) + valorAbater;
                valorRestante -= valorAbater;
                
                // Atualizar venda
                const todasVendas = this.getVendas();
                const index = todasVendas.findIndex(v => v.id === venda.id);
                if (index !== -1) {
                    todasVendas[index] = venda;
                    localStorage.setItem('vendas', JSON.stringify(todasVendas));
                }
            }
        });
        
        // Atualizar saldo devedor do cliente
        this.updateSaldoDevedor(clienteId, valorPagamento, 'subtract');
    }

    // ====== CONFIGURAÇÕES ======
    getConfiguracoes() {
        return JSON.parse(localStorage.getItem('configuracoes'));
    }

    saveConfiguracoes(config) {
        localStorage.setItem('configuracoes', JSON.stringify(config));
    }

    // ====== UTILITÁRIOS ======
    getNextId(tipo) {
        const nextId = JSON.parse(localStorage.getItem('nextId'));
        return nextId[tipo];
    }

    incrementId(tipo) {
        const nextId = JSON.parse(localStorage.getItem('nextId'));
        nextId[tipo]++;
        localStorage.setItem('nextId', JSON.stringify(nextId));
    }

    // ====== BACKUP ======
    exportData() {
        return {
            pecas: this.getPecas(),
            clientes: this.getClientes(),
            vendas: this.getVendas(),
            orcamentos: this.getOrcamentos(),
            compatibilidades: this.getCompatibilidades(),
            pagamentos: this.getPagamentos(),
            configuracoes: this.getConfiguracoes(),
            nextId: JSON.parse(localStorage.getItem('nextId')),
            backupDate: new Date().toISOString()
        };
    }

    importData(data) {
        try {
            localStorage.setItem('pecas', JSON.stringify(data.pecas || []));
            localStorage.setItem('clientes', JSON.stringify(data.clientes || []));
            localStorage.setItem('vendas', JSON.stringify(data.vendas || []));
            localStorage.setItem('orcamentos', JSON.stringify(data.orcamentos || []));
            localStorage.setItem('compatibilidades', JSON.stringify(data.compatibilidades || []));
            localStorage.setItem('pagamentos', JSON.stringify(data.pagamentos || []));
            localStorage.setItem('configuracoes', JSON.stringify(data.configuracoes || {}));
            localStorage.setItem('nextId', JSON.stringify(data.nextId || {}));
            return true;
        } catch (error) {
            console.error('Erro ao importar dados:', error);
            return false;
        }
    }

    clearAll() {
        if (confirm('ATENÇÃO: Isso vai apagar todos os dados! Tem certeza?')) {
            localStorage.clear();
            this.initDatabase();
            return true;
        }
        return false;
    }

    // ====== ESTATÍSTICAS ======
    getEstatisticas() {
        const vendas = this.getVendas();
        const vendasHoje = this.getVendasHoje();
        const vendasMes = this.getVendasMes();
        const pecas = this.getPecas();
        const parceiros = this.getParceiros();
        
        return {
            totalVendasHoje: vendasHoje.reduce((sum, v) => sum + v.total, 0),
            qtdVendasHoje: vendasHoje.length,
            totalVendasMes: vendasMes.reduce((sum, v) => sum + v.total, 0),
            qtdVendasMes: vendasMes.length,
            estoqueCritico: this.getPecasEstoqueBaixo().length,
            totalParceiros: parceiros.length,
            totalDevedorParceiros: parceiros.reduce((sum, p) => sum + (p.saldoDevedor || 0), 0),
            parceirosComDebito: parceiros.filter(p => (p.saldoDevedor || 0) > 0).length
        };
    }
}

// Instância global do banco de dados
const db = new Database();
