from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from pydantic import ValidationError

from backend.services import categoria_service
from backend.schemas.categoria import (
    CategoriaCreate,
    CategoriaUpdate
)
from backend.utils.responses import sucesso, erro


categorias_bp = Blueprint(
    "categorias",
    __name__,
    url_prefix="/api/categorias"
)


@categorias_bp.route("/", methods=["GET"])
@jwt_required()
def listar_categorias():

    categorias = categoria_service.listar_categorias()

    resultado = []

    for categoria in categorias:

        resultado.append({
            "id": categoria.id,
            "nome": categoria.nome,
            "descricao": categoria.descricao,
            "ativo": categoria.ativo
        })

    return sucesso(
        "Categorias encontradas com sucesso.",
        resultado
    )


@categorias_bp.route("/<int:categoria_id>", methods=["GET"])
@jwt_required()
def buscar_categoria(categoria_id):

    categoria = categoria_service.buscar_categoria(
        categoria_id
    )

    if categoria is None:

        return erro(
            "CATEGORIA_NAO_ENCONTRADA",
            "Categoria não encontrada.",
            404
        )

    return sucesso(
        "Categoria encontrada com sucesso.",
        {
            "id": categoria.id,
            "nome": categoria.nome,
            "descricao": categoria.descricao,
            "ativo": categoria.ativo
        }
    )


@categorias_bp.route("/", methods=["POST"])
@jwt_required()
def criar_categoria():

    dados = request.get_json(silent=True)

    if dados is None:

        return erro(
            "CORPO_INVALIDO",
            "O corpo da requisição deve ser um JSON válido.",
            400
        )

    try:

        categoria_data = CategoriaCreate.model_validate(
            dados
        )

    except ValidationError as validation_error:

        return erro(
            "DADOS_INVALIDOS",
            "Os dados enviados são inválidos.",
            400,
            validation_error.errors()
        )

    try:

        categoria = categoria_service.criar_categoria(
            categoria_data
        )

    except Exception as db_error:

        from backend.database import db

        db.session.rollback()

        return erro(
            "ERRO_CADASTRO_CATEGORIA",
            "Não foi possível cadastrar a categoria.",
            400,
            str(db_error)
        )

    return sucesso(
        "Categoria criada com sucesso.",
        {
            "id": categoria.id,
            "nome": categoria.nome,
            "descricao": categoria.descricao,
            "ativo": categoria.ativo
        },
        201
    )


@categorias_bp.route("/<int:categoria_id>", methods=["PUT"])
@jwt_required()
def atualizar_categoria(categoria_id):

    categoria = categoria_service.buscar_categoria(
        categoria_id
    )

    if categoria is None:

        return erro(
            "CATEGORIA_NAO_ENCONTRADA",
            "Categoria não encontrada.",
            404
        )

    dados = request.get_json(silent=True)

    if dados is None:

        return erro(
            "CORPO_INVALIDO",
            "O corpo da requisição deve ser um JSON válido.",
            400
        )

    try:

        categoria_data = CategoriaUpdate.model_validate(
            dados
        )

    except ValidationError as validation_error:

        return erro(
            "DADOS_INVALIDOS",
            "Os dados enviados são inválidos.",
            400,
            validation_error.errors()
        )

    try:

        categoria = categoria_service.atualizar_categoria(
            categoria,
            categoria_data
        )

    except Exception as db_error:

        from backend.database import db

        db.session.rollback()

        return erro(
            "ERRO_ATUALIZACAO_CATEGORIA",
            "Não foi possível atualizar a categoria.",
            400,
            str(db_error)
        )

    return sucesso(
        "Categoria atualizada com sucesso.",
        {
            "id": categoria.id,
            "nome": categoria.nome,
            "descricao": categoria.descricao,
            "ativo": categoria.ativo
        }
    )


@categorias_bp.route("/<int:categoria_id>", methods=["DELETE"])
@jwt_required()
def excluir_categoria(categoria_id):

    categoria = categoria_service.buscar_categoria(
        categoria_id
    )

    if categoria is None:

        return erro(
            "CATEGORIA_NAO_ENCONTRADA",
            "Categoria não encontrada.",
            404
        )

    if not categoria.ativo:

        return erro(
            "CATEGORIA_JA_DESATIVADA",
            "A categoria já está desativada.",
            400
        )

    try:

        categoria = categoria_service.desativar_categoria(
            categoria
        )

    except Exception as db_error:

        from backend.database import db

        db.session.rollback()

        return erro(
            "ERRO_DESATIVACAO_CATEGORIA",
            "Não foi possível desativar a categoria.",
            400,
            str(db_error)
        )

    return sucesso(
        "Categoria desativada com sucesso.",
        {
            "id": categoria.id,
            "nome": categoria.nome,
            "ativo": categoria.ativo
        }
    )