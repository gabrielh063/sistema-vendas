from flask import Blueprint, request
from flask_jwt_extended import (
    get_jwt_identity,
    jwt_required
)
from pydantic import ValidationError

from backend.database import db
from backend.models.produto import Produto
from backend.schemas.estoque_movimentacao import (
    EstoqueMovimentacaoCreate
)
from backend.services import estoque_service
from backend.utils.responses import sucesso, erro


estoque_bp = Blueprint(
    "estoque",
    __name__,
    url_prefix="/api/estoque"
)

@estoque_bp.route("/<int:produto_id>", methods=["GET"])
@jwt_required()
def consultar_estoque(produto_id):

    produto = Produto.query.get(
        produto_id
    )

    if produto is None:

        return erro(
            "PRODUTO_NAO_ENCONTRADO",
            "Produto não encontrado.",
            404
        )

    saldo = estoque_service.buscar_saldo_atual(
        produto_id
    )

    return sucesso(
        "Estoque consultado com sucesso.",
        {
            "produto_id": produto.id,
            "produto": produto.nome,
            "quantidade_atual": float(saldo)
        }
    )
    
@estoque_bp.route("/movimentacao", methods=["POST"])
@jwt_required()
def criar_movimentacao():

    dados = request.get_json(
        silent=True
    )

    if dados is None:

        return erro(
            "CORPO_INVALIDO",
            "O corpo da requisição deve ser um JSON válido.",
            400
        )

    try:

        movimentacao_data = (
            EstoqueMovimentacaoCreate
            .model_validate(dados)
        )

    except ValidationError as validation_error:

        return erro(
            "DADOS_INVALIDOS",
            "Os dados enviados são inválidos.",
            400,
            validation_error.errors()
        )

    produto = Produto.query.get(
        movimentacao_data.produto_id
    )

    if produto is None:

        return erro(
            "PRODUTO_NAO_ENCONTRADO",
            "Produto não encontrado.",
            404
        )

    usuario_id = int(
        get_jwt_identity()
    )

    try:

        movimentacao = (
            estoque_service.criar_movimentacao(
                produto_id=movimentacao_data.produto_id,
                usuario_id=usuario_id,
                tipo=movimentacao_data.tipo,
                quantidade=movimentacao_data.quantidade,
                origem=movimentacao_data.origem,
                origem_id=movimentacao_data.origem_id,
                observacao=movimentacao_data.observacao
            )
        )

        db.session.commit()
    
    except ValueError as validation_error:

        return erro(
            "MOVIMENTACAO_INVALIDA",
            str(validation_error),
            400
        )

    except Exception as db_error:

        db.session.rollback()

        return erro(
            "ERRO_ESTOQUE",
            "Não foi possível realizar a movimentação.",
            400,
            str(db_error)
        )

    return sucesso(
        "Movimentação realizada com sucesso.",
        {
            "id": movimentacao.id,
            "produto_id": movimentacao.produto_id,
            "usuario_id": movimentacao.usuario_id,
            "tipo": movimentacao.tipo,
            "quantidade": float(
                movimentacao.quantidade
            ),
            "saldo_anterior": float(
                movimentacao.saldo_anterior
            ),
            "saldo_posterior": float(
                movimentacao.saldo_posterior
            ),
            "origem": movimentacao.origem,
            "origem_id": movimentacao.origem_id,
            "observacao": movimentacao.observacao
        },
        201
    )