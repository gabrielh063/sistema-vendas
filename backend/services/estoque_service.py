from decimal import Decimal

from backend.database import db
from backend.models.estoque_movimentacao import EstoqueMovimentacao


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


def buscar_saldo_atual(produto_id):
    """
    Retorna o saldo atual do produto.

    O saldo é obtido através da última
    movimentação registrada.
    """

    ultima_movimentacao = (
        EstoqueMovimentacao.query
        .filter_by(produto_id=produto_id)
        .order_by(
            EstoqueMovimentacao.id.desc()
        )
        .first()
    )

    if ultima_movimentacao is None:
        return Decimal("0.000")

    return Decimal(
        str(ultima_movimentacao.saldo_posterior)
    )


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

    IMPORTANTE:
    Esta função NÃO executa commit.

    O controle da transação fica com a operação
    que chamou o serviço.
    """

    quantidade = Decimal(
        str(quantidade)
    )

    if quantidade <= 0:

        raise ValueError(
            "A quantidade deve ser maior que zero."
        )

    saldo_anterior = buscar_saldo_atual(
        produto_id
    )

    if tipo in TIPOS_ENTRADA:

        saldo_posterior = (
            saldo_anterior + quantidade
        )

    elif tipo in TIPOS_SAIDA:

        if saldo_anterior < quantidade:

            raise ValueError(
                "Estoque insuficiente para realizar "
                "esta movimentação."
            )

        saldo_posterior = (
            saldo_anterior - quantidade
        )

    elif tipo == "TRANSFERENCIA":

        raise ValueError(
            "Transferência ainda não implementada."
        )

    else:

        raise ValueError(
            "Tipo de movimentação inválido."
        )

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

    db.session.add(
        movimentacao
    )

    return movimentacao