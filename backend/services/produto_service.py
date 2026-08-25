from sqlalchemy import or_

from backend.models.produto import Produto
from backend.tenant import obter_sessao_tenant


def listar_produtos(
    busca=None,
    ativo=True
):
    """
    Lista produtos do tenant autenticado.

    Parâmetros:

    busca:
        Pesquisa por nome, código interno
        ou código de barras.

    ativo:
        True  -> somente ativos
        False -> somente inativos
        None  -> todos
    """

    session = obter_sessao_tenant()

    query = session.query(Produto)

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

    session = obter_sessao_tenant()

    return session.get(
        Produto,
        produto_id
    )


def criar_produto(produto_data):

    session = obter_sessao_tenant()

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

    session.add(produto)

    session.commit()

    session.refresh(produto)

    return produto


def atualizar_produto(
    produto,
    produto_data
):

    session = obter_sessao_tenant()

    dados = produto_data.model_dump(
        exclude_unset=True
    )

    for campo, valor in dados.items():

        setattr(
            produto,
            campo,
            valor
        )

    session.commit()

    session.refresh(produto)

    return produto


def ativar_produto(produto):

    session = obter_sessao_tenant()

    produto.ativo = True

    session.commit()

    session.refresh(produto)

    return produto


def desativar_produto(produto):

    session = obter_sessao_tenant()

    produto.ativo = False

    session.commit()

    session.refresh(produto)

    return produto


def excluir_definitivamente(produto):

    session = obter_sessao_tenant()

    session.delete(produto)

    session.commit()

    return produto