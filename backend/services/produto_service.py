from sqlalchemy import or_

from backend.database import db
from backend.models.produto import Produto


def listar_produtos(
    busca=None,
    ativo=True
):
    """
    Lista produtos com possibilidade de pesquisa
    e filtro por status.

    Parâmetros:

    busca:
        Pesquisa por nome, código interno
        ou código de barras.

    ativo:
        True  -> somente ativos
        False -> somente inativos
        None  -> todos
    """

    query = Produto.query

    # ============================================================
    # FILTRO POR STATUS
    # ============================================================

    if ativo is not None:

        query = query.filter(
            Produto.ativo == ativo
        )


    # ============================================================
    # PESQUISA
    # ============================================================

    if busca:

        busca = busca.strip()

        if busca:

            termo = f"%{busca}%"

            query = query.filter(
                or_(
                    Produto.nome.ilike(termo),
                    Produto.codigo_interno.ilike(termo),
                    Produto.codigo_barras.ilike(termo)
                )
            )


    # ============================================================
    # ORDENAÇÃO
    # ============================================================

    query = query.order_by(
        Produto.nome.asc()
    )


    return query.all()


def buscar_produto(produto_id):

    return Produto.query.get(produto_id)


def criar_produto(produto_data):

    produto = Produto(
        categoria_id=produto_data.categoria_id,
        codigo_barras=produto_data.codigo_barras,
        codigo_interno=produto_data.codigo_interno,
        nome=produto_data.nome,
        descricao=produto_data.descricao,
        tipo=produto_data.tipo,
        preco_custo=produto_data.preco_custo,
        preco_venda=produto_data.preco_venda,
        estoque_minimo=produto_data.estoque_minimo,
        controla_estoque=produto_data.controla_estoque,
        ativo=produto_data.ativo
    )

    db.session.add(produto)
    db.session.commit()

    return produto


def atualizar_produto(produto, produto_data):

    dados = produto_data.model_dump(
        exclude_unset=True
    )

    for campo, valor in dados.items():

        setattr(
            produto,
            campo,
            valor
        )

    db.session.commit()

    return produto

def ativar_produto(produto):

    produto.ativo = True

    db.session.commit()

    return produto

def desativar_produto(produto):

    produto.ativo = False

    db.session.commit()

    return produto

def excluir_definitivamente(produto):

    db.session.delete(produto)
    db.session.commit()

    return produto