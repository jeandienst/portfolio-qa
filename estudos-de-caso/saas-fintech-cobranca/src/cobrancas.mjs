export const DATA_REFERENCIA = '2026-01-15';
const CICLO_RENOVACAO = '2026-02';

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

export function criarCobrancas() {
  // Dados fictícios mantidos apenas durante a execução do processo.
  const faturas = [
    { id: 1001, valorCentavos: 12990, vencimento: '2026-01-20', status: 'ABERTA', pagamentos: [] },
    { id: 1002, valorCentavos: 7990, vencimento: '2026-01-10', status: 'ABERTA', pagamentos: [] },
    { id: 1003, valorCentavos: 4500, vencimento: '2026-01-12', status: 'PAGA',
      pagamentos: [{ referencia: 'pagamento-inicial-1003', valorCentavos: 4500 }] },
    { id: 1004, valorCentavos: 8900, vencimento: '2026-01-25', status: 'CANCELADA', pagamentos: [] },
    { id: 1005, valorCentavos: 1000, vencimento: DATA_REFERENCIA, status: 'ABERTA', pagamentos: [] },
  ];
  for (const fatura of faturas) {
    if (fatura.status === 'ABERTA' && fatura.vencimento < DATA_REFERENCIA) fatura.status = 'VENCIDA';
  }
  const assinaturas = [
    { id: 1, status: 'ATIVA', valorCentavos: 12990 },
    { id: 2, status: 'CANCELADA', valorCentavos: 7990 },
  ];

  function buscar(id) {
    const fatura = faturas.find(item => item.id === id);
    if (!fatura) falhar(404, 'FATURA_NAO_ENCONTRADA', 'Fatura não encontrada.');
    return fatura;
  }

  function pagar(id, dados) {
    const fatura = buscar(id);
    const { valorCentavos, referencia } = dados ?? {};
    if (!Number.isSafeInteger(valorCentavos) || valorCentavos <= 0 ||
        typeof referencia !== 'string' || !referencia.trim()) {
      falhar(400, 'PAGAMENTO_INVALIDO', 'Informe valor inteiro positivo em centavos e referência.');
    }
    const ref = referencia.trim();
    const anterior = fatura.pagamentos.find(pagamento => pagamento.referencia === ref);
    if (anterior) {
      if (anterior.valorCentavos !== valorCentavos) {
        falhar(409, 'REFERENCIA_DIVERGENTE', 'Referência já utilizada com outro valor.');
      }
      return { fatura, pagamento: anterior, reutilizado: true };
    }
    if (fatura.status === 'PAGA' || fatura.status === 'CANCELADA') {
      falhar(409, 'ESTADO_INVALIDO', 'A fatura não aceita novo pagamento.');
    }
    if (valorCentavos !== fatura.valorCentavos) {
      falhar(422, 'VALOR_DIVERGENTE', 'O pagamento deve corresponder ao valor integral da fatura.');
    }
    const pagamento = { referencia: ref, valorCentavos };
    fatura.pagamentos.push(pagamento);
    fatura.status = 'PAGA';
    return { fatura, pagamento, reutilizado: false };
  }

  function cancelar(id) {
    const fatura = buscar(id);
    if (fatura.status !== 'ABERTA' && fatura.status !== 'VENCIDA') {
      falhar(409, 'ESTADO_INVALIDO', 'Somente faturas abertas ou vencidas podem ser canceladas.');
    }
    fatura.status = 'CANCELADA';
    return { fatura };
  }

  function renovar(id) {
    const assinatura = assinaturas.find(item => item.id === id);
    if (!assinatura) falhar(404, 'ASSINATURA_NAO_ENCONTRADA', 'Assinatura não encontrada.');
    if (assinatura.status !== 'ATIVA') {
      falhar(409, 'ASSINATURA_CANCELADA', 'A assinatura cancelada não pode ser renovada.');
    }
    const existente = faturas.find(item => item.assinaturaId === id && item.ciclo === CICLO_RENOVACAO);
    if (existente) return { fatura: existente, reutilizado: true };

    const fatura = {
      id: Math.max(...faturas.map(item => item.id)) + 1,
      assinaturaId: id,
      ciclo: CICLO_RENOVACAO,
      valorCentavos: assinatura.valorCentavos,
      vencimento: '2026-02-10',
      status: 'ABERTA',
      pagamentos: [],
    };
    faturas.push(fatura);
    return { fatura, reutilizado: false };
  }

  return {
    listar: () => ({ dataReferencia: DATA_REFERENCIA, faturas }),
    listarAssinaturas: () => ({ dataReferencia: DATA_REFERENCIA, assinaturas }),
    buscar, pagar, cancelar, renovar,
  };
}
