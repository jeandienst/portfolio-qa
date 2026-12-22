class ErroDeNegocio extends Error {
  constructor(status, codigo, mensagem) {
    super(mensagem);
    this.status = status;
    this.codigo = codigo;
  }
}

const falhar = (status, codigo, mensagem) => {
  throw new ErroDeNegocio(status, codigo, mensagem);
};

export function criarVendas() {
  // Dados sintéticos em memória, reiniciados a cada processo.
  const estoque = [
    { produtoId: 1, nome: 'Produto A', quantidadeDisponivel: 10 },
    { produtoId: 2, nome: 'Produto B', quantidadeDisponivel: 3 },
  ];
  const pedidos = [
    { id: 1001, vendaId: 5001, status: 'ABERTO', itens: [{ produtoId: 1, quantidade: 2, valorUnitarioCentavos: 12990 }], totalCentavos: 25980 },
    { id: 1002, vendaId: 5002, status: 'ABERTO', itens: [{ produtoId: 2, quantidade: 4, valorUnitarioCentavos: 7990 }], totalCentavos: 31960 },
    { id: 1003, vendaId: 5003, status: 'ABERTO', itens: [{ produtoId: 2, quantidade: 1, valorUnitarioCentavos: 7990 }], totalCentavos: 7990 },
  ];
  // A venda registra os dados de origem e permanece igual após alterações no pedido.
  const vendas = pedidos.map(pedido => ({
    id: pedido.vendaId,
    pedidoId: pedido.id,
    itens: structuredClone(pedido.itens),
    totalCentavos: pedido.totalCentavos,
  }));
  const faturamentos = [];
  const recebiveis = [];
  let proximoFaturamento = 2001;
  let proximoRecebivel = 3001;

  function buscarPedido(id) {
    const pedido = pedidos.find(item => item.id === id);
    if (!pedido) falhar(404, 'PEDIDO_NAO_ENCONTRADO', 'Pedido não encontrado.');
    return pedido;
  }

  function buscarVenda(id) {
    const venda = vendas.find(item => item.id === id);
    if (!venda) falhar(404, 'VENDA_NAO_ENCONTRADA', 'Venda não encontrada.');
    return venda;
  }

  function visaoIntegrada(id) {
    const pedido = buscarPedido(id);
    const produtoIds = [...new Set(pedido.itens.map(item => item.produtoId))];
    return {
      venda: buscarVenda(pedido.vendaId),
      pedido,
      estoque: produtoIds.map(produtoId => estoque.find(item => item.produtoId === produtoId)),
      faturamento: faturamentos.find(item => item.pedidoId === id) ?? null,
      recebivel: recebiveis.find(item => item.pedidoId === id) ?? null,
    };
  }

  function faturar(id) {
    const pedido = buscarPedido(id);
    if (pedido.status === 'FATURADO') return { ...visaoIntegrada(id), reutilizado: true };
    if (pedido.status !== 'ABERTO') falhar(409, 'ESTADO_INVALIDO', 'Pedido não está aberto para faturamento.');
    // Valida todos os itens antes de alterar qualquer saldo.
    for (const item of pedido.itens) {
      const saldo = estoque.find(produto => produto.produtoId === item.produtoId);
      if (!saldo || saldo.quantidadeDisponivel < item.quantidade) {
        falhar(422, 'ESTOQUE_INSUFICIENTE', 'Estoque insuficiente para faturar o pedido.');
      }
    }
    for (const item of pedido.itens) {
      estoque.find(produto => produto.produtoId === item.produtoId).quantidadeDisponivel -= item.quantidade;
    }
    const faturamento = { id: proximoFaturamento++, pedidoId: id, status: 'EMITIDO', valorCentavos: pedido.totalCentavos };
    const recebivel = { id: proximoRecebivel++, pedidoId: id, faturamentoId: faturamento.id,
      status: 'ABERTO', valorCentavos: pedido.totalCentavos, baixas: [] };
    faturamentos.push(faturamento);
    recebiveis.push(recebivel);
    pedido.status = 'FATURADO';
    return { ...visaoIntegrada(id), reutilizado: false };
  }

  function cancelar(id) {
    const { pedido, faturamento, recebivel } = visaoIntegrada(id);
    if (pedido.status === 'CANCELADO') return { ...visaoIntegrada(id), reutilizado: true };
    if (recebivel && recebivel.status !== 'ABERTO') {
      falhar(409, 'RECEBIVEL_PAGO', 'Pedido com recebível pago não pode ser cancelado.');
    }
    if (pedido.status === 'FATURADO') {
      for (const item of pedido.itens) {
        estoque.find(produto => produto.produtoId === item.produtoId).quantidadeDisponivel += item.quantidade;
      }
      faturamento.status = 'CANCELADO';
      recebivel.status = 'CANCELADO';
    }
    pedido.status = 'CANCELADO';
    return { ...visaoIntegrada(id), reutilizado: false };
  }

  function baixar(id, dados) {
    const recebivel = recebiveis.find(item => item.id === id);
    if (!recebivel) falhar(404, 'RECEBIVEL_NAO_ENCONTRADO', 'Recebível não encontrado.');
    const { valorCentavos, referencia } = dados ?? {};
    if (!Number.isSafeInteger(valorCentavos) || valorCentavos <= 0 || typeof referencia !== 'string' || !referencia.trim()) {
      falhar(400, 'BAIXA_INVALIDA', 'Informe valor inteiro positivo em centavos e referência.');
    }
    const ref = referencia.trim();
    const anterior = recebivel.baixas.find(item => item.referencia === ref);
    if (anterior) {
      if (anterior.valorCentavos !== valorCentavos) falhar(409, 'REFERENCIA_DIVERGENTE', 'Referência usada com outro valor.');
      return { recebivel, baixa: anterior, reutilizado: true };
    }
    if (recebivel.status !== 'ABERTO') falhar(409, 'ESTADO_INVALIDO', 'Recebível não está aberto para baixa.');
    if (valorCentavos !== recebivel.valorCentavos) falhar(422, 'VALOR_DIVERGENTE', 'A baixa deve corresponder ao valor integral.');
    const baixa = { referencia: ref, valorCentavos };
    recebivel.baixas.push(baixa);
    recebivel.status = 'PAGO';
    return { recebivel, baixa, reutilizado: false };
  }

  return { pedidos, estoque, recebiveis, buscarVenda, visaoIntegrada, faturar, cancelar, baixar };
}
