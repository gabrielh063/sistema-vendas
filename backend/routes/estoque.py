from flask import Blueprint, request
from flask_jwt_extended import (
    get_jwt_identity,
    jwt_required
)
from pydantic import ValidationError
from sqlalchemy import or_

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


# ============================================================
# CONSULTAR ESTOQUE DE UM PRODUTO
# ============================================================

@estoque_bp.route(
    "/<int:produto_id>",
    methods=["GET"]
)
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

    try:

        saldo = (
            estoque_service
            .buscar_saldo_atual(
                produto_id
            )
        )

    except Exception as error:

        return erro(
            "ERRO_CONSULTA_ESTOQUE",
            "Não foi possível consultar o estoque.",
            500,
            str(error)
        )

    estoque_minimo = (
        produto.estoque_minimo or 0
    )

    estoque_baixo = (
        float(saldo) <=
        float(estoque_minimo)
    )

    return sucesso(
        "Estoque consultado com sucesso.",
        {
            "produto_id": produto.id,

            "produto": produto.nome,

            "tipo": produto.tipo,

            "controla_estoque":
                produto.controla_estoque,

            "quantidade_atual":
                float(saldo),

            "estoque_minimo":
                float(estoque_minimo),

            "estoque_baixo":
                estoque_baixo
        }
    )


# ============================================================
# LISTAR ESTOQUE
# ============================================================

@estoque_bp.route(
    "",
    methods=["GET"]
)
@jwt_required()
def listar_estoque():

    pagina = request.args.get(
        "page",
        default=1,
        type=int
    )


    por_pagina = request.args.get(
        "per_page",
        default=20,
        type=int
    )


    busca = request.args.get(
        "busca",
        default="",
        type=str
    ).strip()


    somente_ativos = request.args.get(
        "ativo",
        default="true",
        type=str
    ).lower()


    if pagina < 1:

        pagina = 1


    if por_pagina < 1:

        por_pagina = 20


    if por_pagina > 100:

        por_pagina = 100


    query = Produto.query


    if somente_ativos in {
        "true",
        "1",
        "sim"
    }:

        query = query.filter(
            Produto.ativo.is_(True)
        )


    elif somente_ativos in {
        "false",
        "0",
        "nao",
        "não"
    }:

        query = query.filter(
            Produto.ativo.is_(False)
        )


    if busca:

        termo = f"%{busca}%"


        query = query.filter(

            or_(

                Produto.nome.ilike(
                    termo
                ),

                Produto.codigo_interno.ilike(
                    termo
                ),

                Produto.codigo_barras.ilike(
                    termo
                )

            )

        )


    paginacao = query.order_by(
        Produto.nome.asc()
    ).paginate(
        page=pagina,
        per_page=por_pagina,
        error_out=False
    )


    produtos = []


    for produto in paginacao.items:

        saldo = (
            estoque_service
            .buscar_saldo_atual(
                produto.id
            )
        )


        produtos.append({

            "produto_id":
                produto.id,

            "nome":
                produto.nome,

            "codigo_interno":
                produto.codigo_interno,

            "codigo_barras":
                produto.codigo_barras,

            "tipo":
                produto.tipo,

            "controla_estoque":
                produto.controla_estoque,

            "ativo":
                produto.ativo,

            "quantidade_atual":
                float(
                    saldo
                ),

            "preco_custo":
                float(
                    produto.preco_custo or 0
                ),

            "preco_venda":
                float(
                    produto.preco_venda or 0
                )

        })


    return sucesso(

        "Estoque listado com sucesso.",

        {

            "produtos":
                produtos,

            "paginacao": {

                "pagina":
                    paginacao.page,

                "por_pagina":
                    paginacao.per_page,

                "total":
                    paginacao.total,

                "total_paginas":
                    paginacao.pages,

                "tem_anterior":
                    paginacao.has_prev,

                "tem_proxima":
                    paginacao.has_next

            }

        }

    )

# ============================================================
# CRIAR MOVIMENTAÇÃO
# ============================================================

@estoque_bp.route(
    "/movimentacao",
    methods=["POST"]
)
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

                produto_id=
                    movimentacao_data.produto_id,

                usuario_id=
                    usuario_id,

                tipo=
                    movimentacao_data.tipo,

                quantidade=
                    movimentacao_data.quantidade,

                origem=
                    movimentacao_data.origem,

                origem_id=
                    movimentacao_data.origem_id,

                observacao=
                    movimentacao_data.observacao
            )
        )

        db.session.commit()


    except ValueError as validation_error:

        db.session.rollback()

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
            500,
            str(db_error)
        )


    return sucesso(
        "Movimentação realizada com sucesso.",
        {
            "id":
                movimentacao.id,

            "produto_id":
                movimentacao.produto_id,

            "usuario_id":
                movimentacao.usuario_id,

            "tipo":
                movimentacao.tipo,

            "quantidade":
                float(
                    movimentacao.quantidade
                ),

            "saldo_anterior":
                float(
                    movimentacao.saldo_anterior
                ),

            "saldo_posterior":
                float(
                    movimentacao.saldo_posterior
                ),

            "origem":
                movimentacao.origem,

            "origem_id":
                movimentacao.origem_id,

            "observacao":
                movimentacao.observacao,

            "criado_em":
                movimentacao.criado_em.isoformat()
                if movimentacao.criado_em
                else None
        },
        201
    )


# ============================================================
# LISTAR HISTÓRICO DE MOVIMENTAÇÕES
# ============================================================

@estoque_bp.route(
    "/movimentacoes",
    methods=["GET"]
)
@jwt_required()
def listar_movimentacoes():

    produto_id = request.args.get(
        "produto_id",
        type=int
    )

    tipo = request.args.get(
        "tipo"
    )

    limite = request.args.get(
        "limite",
        default=100,
        type=int
    )


    if limite <= 0:

        return erro(
            "LIMITE_INVALIDO",
            "O limite deve ser maior que zero.",
            400
        )


    if limite > 500:

        limite = 500


    try:

        movimentacoes = (
            estoque_service
            .listar_movimentacoes(

                produto_id=
                    produto_id,

                tipo=
                    tipo,

                limite=
                    limite
            )
        )

    except Exception as error:

        return erro(
            "ERRO_HISTORICO_ESTOQUE",
            "Não foi possível consultar o histórico.",
            500,
            str(error)
        )


    dados = []


    for movimentacao in movimentacoes:

        dados.append({

            "id":
                movimentacao.id,

            "produto_id":
                movimentacao.produto_id,

            "usuario_id":
                movimentacao.usuario_id,

            "tipo":
                movimentacao.tipo,

            "quantidade":
                float(
                    movimentacao.quantidade
                ),

            "saldo_anterior":
                float(
                    movimentacao.saldo_anterior
                ),

            "saldo_posterior":
                float(
                    movimentacao.saldo_posterior
                ),

            "origem":
                movimentacao.origem,

            "origem_id":
                movimentacao.origem_id,

            "observacao":
                movimentacao.observacao,

            "criado_em":
                movimentacao.criado_em.isoformat()
                if movimentacao.criado_em
                else None
        })


    return sucesso(
        "Histórico de estoque consultado com sucesso.",
        dados
    )


# ============================================================
# PRODUTOS COM ESTOQUE BAIXO
# ============================================================

@estoque_bp.route(
    "/baixo",
    methods=["GET"]
)
@jwt_required()
def estoque_baixo():

    try:

        produtos = (
            estoque_service
            .buscar_produtos_estoque_baixo()
        )

    except Exception as error:

        return erro(
            "ERRO_ESTOQUE_BAIXO",
            "Não foi possível consultar os produtos com estoque baixo.",
            500,
            str(error)
        )


    dados = []


    for produto in produtos:

        dados.append({

            "produto_id":
                produto["produto_id"],

            "nome":
                produto["nome"],

            "estoque_atual":
                float(
                    produto["estoque_atual"]
                ),

            "estoque_minimo":
                float(
                    produto["estoque_minimo"]
                ),

            "diferenca":
                float(
                    produto["diferenca"]
                )
        })


    return sucesso(
        "Produtos com estoque baixo consultados com sucesso.",
        dados
    )