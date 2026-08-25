from backend.models.categoria import Categoria
from backend.tenant import obter_sessao_tenant


def listar_categorias():

    session = obter_sessao_tenant()

    return (
        session.query(Categoria)
        .filter_by(ativo=True)
        .all()
    )


def buscar_categoria(categoria_id):

    session = obter_sessao_tenant()

    return (
        session.query(Categoria)
        .filter_by(id=categoria_id)
        .first()
    )


def criar_categoria(categoria_data):

    session = obter_sessao_tenant()

    categoria = Categoria(
        nome=categoria_data.nome,
        descricao=categoria_data.descricao,
        ativo=categoria_data.ativo
    )

    session.add(categoria)
    session.commit()
    session.refresh(categoria)

    return categoria


def atualizar_categoria(categoria, categoria_data):

    session = obter_sessao_tenant()

    dados = categoria_data.model_dump(
        exclude_unset=True
    )

    for campo, valor in dados.items():

        setattr(
            categoria,
            campo,
            valor
        )

    session.commit()
    session.refresh(categoria)

    return categoria


def desativar_categoria(categoria):

    session = obter_sessao_tenant()

    categoria.ativo = False

    session.commit()
    session.refresh(categoria)

    return categoria