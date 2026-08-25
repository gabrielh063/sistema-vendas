from decimal import Decimal

from backend.models.estoque_movimentacao import (
    EstoqueMovimentacao
)
from backend.models.produto import Produto
from backend.tenant import obter_sessao_tenant


TIPOS_ENTRADA = {
    "ENTRADA",
    "DEVOLUCAO_CLIENTE",
    "AJUSTE_POSITIVO"
}


TIPOS_SAIDA = {
    "SAIDA_VENDA",
    "SAIDA_OS",
    "DEVOLUCAO_FORNECEDOR",
    "AJUSTE_NEGATIVO"
}


TIPOS_VALIDOS = (
    TIPOS_ENTRADA |
    TIPOS_SAIDA |
    {"TRANSFERENCIA"}
)


# ============================================================
# BUSCAR SALDO ATUAL
# ============================================================

def buscar_saldo_atual(produto_id):

    session = obter_sessao_tenant()

    movimentacao = (
        session.query(EstoqueMovimentacao)
        .filter(
            EstoqueMovimentacao.produto_id == produto_id
        )
        .order_by(
            EstoqueMovimentacao.id.desc()
        )
        .first()
    )

    if movimentacao is None:
        return Decimal("0.000")

    return Decimal(
        str(
            movimentacao.saldo_posterior
        )
    )


# ============================================================
# VALIDAR PRODUTO
# ============================================================

def validar_produto_estoque(produto):
    """
    Valida se o produto pode participar
    de movimentações de estoque.
    """

    if produto is None:
        raise ValueError(
            "Produto não encontrado."
        )

    if produto.tipo == "SERVICO":
        raise ValueError(
            "Serviços não possuem controle de estoque."
        )

    if not produto.controla_estoque:
        raise ValueError(
            "Este produto não possui controle de estoque."
        )


# ============================================================
# CRIAR MOVIMENTAÇÃO
# ============================================================

def criar_movimentacao(
    produto_id,
    usuario_id,
    tipo,
    quantidade,
    origem=None,
    origem_id=None,
    observacao=None
):
    """
    Cria uma movimentação de estoque.

    Não executa commit.
    A transação deve ser controlada
    pela operação que chamou o serviço.
    """

    session = obter_sessao_tenant()

    quantidade = Decimal(
        str(quantidade)
    )

    # ========================================================
    # VALIDAR QUANTIDADE
    # ========================================================

    if quantidade <= 0:
        raise ValueError(
            "A quantidade deve ser maior que zero."
        )

    # ========================================================
    # VALIDAR TIPO
    # ========================================================

    if tipo not in TIPOS_VALIDOS:
        raise ValueError(
            "Tipo de movimentação inválido."
        )

    # ========================================================
    # BUSCAR PRODUTO
    # ========================================================

    produto = (
        session.query(Produto)
        .filter(
            Produto.id == produto_id
        )
        .first()
    )

    validar_produto_estoque(
        produto
    )

    # ========================================================
    # TRANSFERÊNCIA
    # ========================================================

    if tipo == "TRANSFERENCIA":
        raise ValueError(
            "Transferência ainda não implementada."
        )

    # ========================================================
    # SALDO ATUAL
    # ========================================================

    saldo_anterior = buscar_saldo_atual(
        produto_id
    )

    # ========================================================
    # ENTRADA
    # ========================================================

    if tipo in TIPOS_ENTRADA:

        saldo_posterior = (
            saldo_anterior +
            quantidade
        )

    # ========================================================
    # SAÍDA
    # ========================================================

    elif tipo in TIPOS_SAIDA:

        if saldo_anterior < quantidade:
            raise ValueError(
                "Estoque insuficiente para realizar "
                "esta movimentação."
            )

        saldo_posterior = (
            saldo_anterior -
            quantidade
        )

    else:
        raise ValueError(
            "Tipo de movimentação inválido."
        )

    # ========================================================
    # CRIAR MOVIMENTAÇÃO
    # ========================================================

    movimentacao = EstoqueMovimentacao(
        produto_id=produto_id,
        usuario_id=usuario_id,
        tipo=tipo,
        quantidade=quantidade,
        saldo_anterior=saldo_anterior,
        saldo_posterior=saldo_posterior,
        origem=origem,
        origem_id=origem_id,
        observacao=observacao
    )

    session.add(
        movimentacao
    )

    return movimentacao


# ============================================================
# LISTAR MOVIMENTAÇÕES
# ============================================================

def listar_movimentacoes(
    produto_id=None,
    tipo=None,
    limite=100
):
    """
    Lista o histórico de movimentações.
    """

    session = obter_sessao_tenant()

    query = (
        session.query(EstoqueMovimentacao)
    )

    if produto_id is not None:
        query = query.filter(
            EstoqueMovimentacao.produto_id ==
            produto_id
        )

    if tipo:
        query = query.filter(
            EstoqueMovimentacao.tipo ==
            tipo
        )

    query = query.order_by(
        EstoqueMovimentacao.id.desc()
    )

    if limite:
        query = query.limit(
            limite
        )

    return query.all()


# ============================================================
# PRODUTOS COM ESTOQUE BAIXO
# ============================================================

def buscar_produtos_estoque_baixo():
    """
    Retorna produtos ativos que possuem
    estoque igual ou abaixo do estoque mínimo.
    """

    session = obter_sessao_tenant()

    produtos = (
        session.query(Produto)
        .filter(
            Produto.tipo == "PRODUTO",
            Produto.controla_estoque == True,
            Produto.ativo == True
        )
        .order_by(
            Produto.nome.asc()
        )
        .all()
    )

    resultado = []

    for produto in produtos:

        saldo = buscar_saldo_atual(
            produto.id
        )

        estoque_minimo = Decimal(
            str(
                produto.estoque_minimo or 0
            )
        )

        if saldo <= estoque_minimo:

            resultado.append({

                "produto_id":
                    produto.id,

                "nome":
                    produto.nome,

                "estoque_atual":
                    saldo,

                "estoque_minimo":
                    estoque_minimo,

                "diferenca":
                    estoque_minimo - saldo
            })

    return resultado