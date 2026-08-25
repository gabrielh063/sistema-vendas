from decimal import Decimal

from sqlalchemy import func

from backend.models.venda import Venda
from backend.models.venda_item import VendaItem
from backend.models.produto import Produto
from backend.models.estoque_movimentacao import EstoqueMovimentacao

from backend.tenant import obter_sessao_tenant


# ============================================================
# RESUMO DE VENDAS
# ============================================================

def resumo_vendas(data_inicio=None, data_fim=None):
    """
    Retorna os principais indicadores de vendas
    de um determinado período.
    """

    session = obter_sessao_tenant()

    query = (
        session.query(
            func.count(Venda.id).label(
                "quantidade_vendas"
            ),

            func.coalesce(
                func.sum(Venda.subtotal),
                0
            ).label(
                "subtotal"
            ),

            func.coalesce(
                func.sum(Venda.desconto),
                0
            ).label(
                "descontos"
            ),

            func.coalesce(
                func.sum(Venda.total),
                0
            ).label(
                "faturamento"
            )
        )
        .filter(
            Venda.status == "CONCLUIDA"
        )
    )

    if data_inicio:
        query = query.filter(
            Venda.data_venda >= data_inicio
        )

    if data_fim:
        query = query.filter(
            Venda.data_venda < data_fim
        )

    resultado = query.first()

    quantidade_vendas = (
        resultado.quantidade_vendas or 0
    )

    subtotal = Decimal(
        str(resultado.subtotal or 0)
    )

    descontos = Decimal(
        str(resultado.descontos or 0)
    )

    faturamento = Decimal(
        str(resultado.faturamento or 0)
    )

    ticket_medio = Decimal("0.00")

    if quantidade_vendas > 0:
        ticket_medio = (
            faturamento /
            Decimal(quantidade_vendas)
        )

    return {
        "quantidade_vendas":
            quantidade_vendas,

        "subtotal":
            float(subtotal),

        "descontos":
            float(descontos),

        "faturamento":
            float(faturamento),

        "ticket_medio":
            float(ticket_medio)
    }


# ============================================================
# VENDAS POR PERÍODO
# ============================================================

def vendas_por_periodo(
    data_inicio=None,
    data_fim=None
):
    """
    Agrupa o faturamento por dia.
    """

    session = obter_sessao_tenant()

    query = (
        session.query(
            func.date(
                Venda.data_venda
            ).label("data"),

            func.count(
                Venda.id
            ).label(
                "quantidade_vendas"
            ),

            func.coalesce(
                func.sum(Venda.total),
                0
            ).label(
                "faturamento"
            )
        )
        .filter(
            Venda.status == "CONCLUIDA"
        )
    )

    if data_inicio:
        query = query.filter(
            Venda.data_venda >= data_inicio
        )

    if data_fim:
        query = query.filter(
            Venda.data_venda < data_fim
        )

    resultados = (
        query
        .group_by(
            func.date(
                Venda.data_venda
            )
        )
        .order_by(
            func.date(
                Venda.data_venda
            )
        )
        .all()
    )

    return [
        {
            "data":
                str(resultado.data),

            "quantidade_vendas":
                resultado.quantidade_vendas,

            "faturamento":
                float(
                    resultado.faturamento or 0
                )
        }

        for resultado in resultados
    ]


# ============================================================
# PRODUTOS MAIS VENDIDOS
# ============================================================

def produtos_mais_vendidos(
    data_inicio=None,
    data_fim=None,
    limite=10
):
    """
    Retorna os produtos mais vendidos
    no período informado.
    """

    session = obter_sessao_tenant()

    query = (
        session.query(
            Produto.id,

            Produto.nome,

            func.sum(
                VendaItem.quantidade
            ).label(
                "quantidade_vendida"
            ),

            func.coalesce(
                func.sum(
                    VendaItem.subtotal
                ),
                0
            ).label(
                "faturamento"
            )
        )

        .join(
            VendaItem,
            VendaItem.produto_id ==
            Produto.id
        )

        .join(
            Venda,
            Venda.id ==
            VendaItem.venda_id
        )

        .filter(
            Venda.status == "CONCLUIDA"
        )
    )

    if data_inicio:
        query = query.filter(
            Venda.data_venda >= data_inicio
        )

    if data_fim:
        query = query.filter(
            Venda.data_venda < data_fim
        )

    resultados = (
        query
        .group_by(
            Produto.id,
            Produto.nome
        )
        .order_by(
            func.sum(
                VendaItem.quantidade
            ).desc()
        )
        .limit(limite)
        .all()
    )

    return [
        {
            "produto_id":
                resultado.id,

            "produto":
                resultado.nome,

            "quantidade_vendida":
                float(
                    resultado.quantidade_vendida
                    or 0
                ),

            "faturamento":
                float(
                    resultado.faturamento
                    or 0
                )
        }

        for resultado in resultados
    ]


# ============================================================
# RESUMO DO ESTOQUE
# ============================================================

def resumo_estoque():
    """
    Retorna indicadores gerais do estoque.
    """

    session = obter_sessao_tenant()

    produtos = (
        session.query(Produto)
        .filter(
            Produto.ativo.is_(True)
        )
        .all()
    )

    quantidade_produtos = len(produtos)

    produtos_sem_estoque = 0

    quantidade_total = Decimal(
        "0.000"
    )

    valor_total = Decimal(
        "0.00"
    )

    for produto in produtos:

        saldo = _buscar_saldo_produto(
            session,
            produto.id
        )

        quantidade_total += saldo

        valor_total += (
            saldo *
            Decimal(
                str(
                    produto.preco_custo
                    or 0
                )
            )
        )

        if saldo <= 0:
            produtos_sem_estoque += 1

    return {
        "quantidade_produtos":
            quantidade_produtos,

        "produtos_sem_estoque":
            produtos_sem_estoque,

        "quantidade_total_estoque":
            float(
                quantidade_total
            ),

        "valor_total_estoque":
            float(
                valor_total
            )
    }


# ============================================================
# BUSCAR SALDO DE UM PRODUTO
# ============================================================

def _buscar_saldo_produto(
    session,
    produto_id
):
    """
    Busca o saldo atual através da última
    movimentação do produto.
    """

    ultima = (
        session.query(
            EstoqueMovimentacao
        )
        .filter(
            EstoqueMovimentacao.produto_id
            == produto_id
        )
        .order_by(
            EstoqueMovimentacao.id.desc()
        )
        .first()
    )

    if ultima is None:
        return Decimal("0.000")

    return Decimal(
        str(
            ultima.saldo_posterior
        )
    )


# ============================================================
# PRODUTOS SEM ESTOQUE
# ============================================================

def produtos_sem_estoque():
    """
    Lista produtos ativos que estão
    sem estoque.
    """

    session = obter_sessao_tenant()

    produtos = (
        session.query(Produto)
        .filter(
            Produto.ativo.is_(True)
        )
        .all()
    )

    resultado = []

    for produto in produtos:

        saldo = _buscar_saldo_produto(
            session,
            produto.id
        )

        if saldo <= 0:

            resultado.append({
                "produto_id":
                    produto.id,

                "produto":
                    produto.nome,

                "codigo_interno":
                    produto.codigo_interno,

                "codigo_barras":
                    produto.codigo_barras,

                "saldo":
                    float(saldo)
            })

    return resultado


# ============================================================
# ESTOQUE BAIXO
# ============================================================

def estoque_baixo(limite):
    """
    Lista produtos cujo estoque atual
    está abaixo ou igual ao limite informado.
    """

    session = obter_sessao_tenant()

    produtos = (
        session.query(Produto)
        .filter(
            Produto.ativo.is_(True)
        )
        .all()
    )

    resultado = []

    for produto in produtos:

        saldo = _buscar_saldo_produto(
            session,
            produto.id
        )

        if saldo <= limite:

            resultado.append({
                "produto_id":
                    produto.id,

                "produto":
                    produto.nome,

                "codigo_interno":
                    produto.codigo_interno,

                "saldo":
                    float(saldo),

                "preco_venda":
                    float(
                        produto.preco_venda
                        or 0
                    )
            })

    resultado.sort(
        key=lambda item:
            item["saldo"]
    )

    return resultado