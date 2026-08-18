from backend.database import db
from backend.models.categoria import Categoria


def listar_categorias():

    return Categoria.query.filter_by(
        ativo=True
    ).all()


def buscar_categoria(categoria_id):

    return Categoria.query.get(categoria_id)


def criar_categoria(categoria_data):

    categoria = Categoria(
        nome=categoria_data.nome,
        descricao=categoria_data.descricao,
        ativo=categoria_data.ativo
    )

    db.session.add(categoria)
    db.session.commit()

    return categoria


def atualizar_categoria(categoria, categoria_data):

    dados = categoria_data.model_dump(
        exclude_unset=True
    )

    for campo, valor in dados.items():
        setattr(
            categoria,
            campo,
            valor
        )

    db.session.commit()

    return categoria


def desativar_categoria(categoria):

    categoria.ativo = False

    db.session.commit()

    return categoria