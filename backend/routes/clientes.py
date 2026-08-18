from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from pydantic import ValidationError

from backend.schemas.cliente import (
    ClienteCreate,
    ClienteUpdate
)

from backend.services import cliente_service

from backend.utils.responses import (
    sucesso,
    erro
)


clientes_bp = Blueprint(
    "clientes",
    __name__,
    url_prefix="/api/clientes"
)

@clientes_bp.route("/", methods=["GET"])
@jwt_required()
def listar_clientes():

    clientes = cliente_service.listar_clientes()

    resultado = []

    for cliente in clientes:

        resultado.append({
            "id": cliente.id,
            "nome": cliente.nome,
            "tipo": cliente.tipo,
            "documento": cliente.documento,
            "email": cliente.email,
            "telefone": cliente.telefone,
            "observacoes": cliente.observacoes,
            "ativo": cliente.ativo
        })

    return sucesso(
        "Clientes encontrados com sucesso.",
        resultado
    )
    
@clientes_bp.route("/<int:cliente_id>", methods=["GET"])
@jwt_required()
def buscar_cliente(cliente_id):

    cliente = cliente_service.buscar_cliente(
        cliente_id
    )

    if cliente is None:

        return erro(
            "CLIENTE_NAO_ENCONTRADO",
            "Cliente não encontrado.",
            404
        )

    return sucesso(
        "Cliente encontrado com sucesso.",
        {
            "id": cliente.id,
            "nome": cliente.nome,
            "tipo": cliente.tipo,
            "documento": cliente.documento,
            "email": cliente.email,
            "telefone": cliente.telefone,
            "observacoes": cliente.observacoes,
            "ativo": cliente.ativo
        }
    )
    
@clientes_bp.route("/", methods=["POST"])
@jwt_required()
def criar_cliente():

    dados = request.get_json(silent=True)

    if dados is None:

        return erro(
            "CORPO_INVALIDO",
            "O corpo da requisição deve ser um JSON válido.",
            400
        )

    try:

        cliente_data = ClienteCreate.model_validate(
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

        cliente = cliente_service.criar_cliente(
            cliente_data
        )

    except Exception as db_error:

        from backend.database import db

        db.session.rollback()

        return erro(
            "ERRO_CADASTRO_CLIENTE",
            "Não foi possível cadastrar o cliente.",
            400,
            str(db_error)
        )

    return sucesso(
        "Cliente criado com sucesso.",
        {
            "id": cliente.id,
            "nome": cliente.nome,
            "tipo": cliente.tipo,
            "documento": cliente.documento,
            "email": cliente.email,
            "telefone": cliente.telefone,
            "ativo": cliente.ativo
        },
        201
    )
    
@clientes_bp.route("/<int:cliente_id>", methods=["PUT"])
@jwt_required()
def atualizar_cliente(cliente_id):

    cliente = cliente_service.buscar_cliente(
        cliente_id
    )

    if cliente is None:

        return erro(
            "CLIENTE_NAO_ENCONTRADO",
            "Cliente não encontrado.",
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

        cliente_data = ClienteUpdate.model_validate(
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

        cliente = cliente_service.atualizar_cliente(
            cliente,
            cliente_data
        )

    except Exception as db_error:

        from backend.database import db

        db.session.rollback()

        return erro(
            "ERRO_ATUALIZACAO_CLIENTE",
            "Não foi possível atualizar o cliente.",
            400,
            str(db_error)
        )

    return sucesso(
        "Cliente atualizado com sucesso.",
        {
            "id": cliente.id,
            "nome": cliente.nome,
            "tipo": cliente.tipo,
            "documento": cliente.documento,
            "email": cliente.email,
            "telefone": cliente.telefone,
            "observacoes": cliente.observacoes,
            "ativo": cliente.ativo
        }
    )
    
@clientes_bp.route("/<int:cliente_id>", methods=["DELETE"])
@jwt_required()
def excluir_cliente(cliente_id):

    cliente = cliente_service.buscar_cliente(
        cliente_id
    )

    if cliente is None:

        return erro(
            "CLIENTE_NAO_ENCONTRADO",
            "Cliente não encontrado.",
            404
        )

    if not cliente.ativo:

        return erro(
            "CLIENTE_JA_DESATIVADO",
            "O cliente já está desativado.",
            400
        )

    try:

        cliente = cliente_service.desativar_cliente(
            cliente
        )

    except Exception as db_error:

        from backend.database import db

        db.session.rollback()

        return erro(
            "ERRO_DESATIVACAO_CLIENTE",
            "Não foi possível desativar o cliente.",
            400,
            str(db_error)
        )

    return sucesso(
        "Cliente desativado com sucesso.",
        {
            "id": cliente.id,
            "nome": cliente.nome,
            "ativo": cliente.ativo
        }
    )