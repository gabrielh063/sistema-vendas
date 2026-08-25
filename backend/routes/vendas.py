from datetime import datetime, timedelta

from flask import Blueprint, request
from flask_jwt_extended import (
    get_jwt_identity,
    jwt_required
)
from pydantic import ValidationError

from backend.models.venda import Venda
from backend.schemas.venda import VendaCreate
from backend.services import venda_service
from backend.tenant import obter_sessao_tenant
from backend.utils.responses import sucesso, erro


vendas_bp = Blueprint(
    "vendas",
    __name__,
    url_prefix="/api/vendas"
)


# ============================================================
# CRIAR VENDA
# ============================================================

@vendas_bp.route("/", methods=["POST"])
@jwt_required()
def criar_venda():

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
        venda_data = VendaCreate.model_validate(
            dados
        )

    except ValidationError as validation_error:
        return erro(
            "DADOS_INVALIDOS",
            "Os dados enviados são inválidos.",
            400,
            validation_error.errors()
        )

    usuario_id = int(
        get_jwt_identity()
    )

    try:

        venda = venda_service.criar_venda(
            cliente_id=venda_data.cliente_id,
            usuario_id=usuario_id,
            desconto=venda_data.desconto,
            observacoes=venda_data.observacoes,
            itens=venda_data.itens
        )

    except ValueError as validation_error:

        return erro(
            "VENDA_INVALIDA",
            str(validation_error),
            400
        )

    except Exception as db_error:

        return erro(
            "ERRO_CADASTRO_VENDA",
            "Não foi possível realizar a venda.",
            500,
            str(db_error)
        )

    return sucesso(
        "Venda realizada com sucesso.",
        {
            "id": venda.id,

            "cliente_id":
                venda.cliente_id,

            "usuario_id":
                venda.usuario_id,

            "subtotal":
                float(venda.subtotal),

            "desconto":
                float(venda.desconto),

            "total":
                float(venda.total),

            "status":
                venda.status,

            "itens": [
                {
                    "produto_id":
                        item.produto_id,

                    "quantidade":
                        float(item.quantidade),

                    "preco_unitario":
                        float(item.preco_unitario),

                    "desconto":
                        float(item.desconto),

                    "subtotal":
                        float(item.subtotal)
                }

                for item in venda.itens
            ]
        },
        201
    )


# ============================================================
# BUSCAR VENDA
# ============================================================

@vendas_bp.route(
    "/<int:venda_id>",
    methods=["GET"]
)
@jwt_required()
def buscar_venda(venda_id):

    session = obter_sessao_tenant()

    venda = (
        session.query(Venda)
        .filter(
            Venda.id == venda_id
        )
        .first()
    )

    if venda is None:
        return erro(
            "VENDA_NAO_ENCONTRADA",
            "Venda não encontrada.",
            404
        )

    return sucesso(
        "Venda encontrada com sucesso.",
        {
            "id":
                venda.id,

            "cliente_id":
                venda.cliente_id,

            "usuario_id":
                venda.usuario_id,

            "data_venda":
                venda.data_venda.isoformat()
                if venda.data_venda
                else None,

            "subtotal":
                float(venda.subtotal),

            "desconto":
                float(venda.desconto),

            "total":
                float(venda.total),

            "status":
                venda.status,

            "observacoes":
                venda.observacoes,

            "itens": [
                {
                    "id":
                        item.id,

                    "produto_id":
                        item.produto_id,

                    "quantidade":
                        float(item.quantidade),

                    "preco_unitario":
                        float(item.preco_unitario),

                    "desconto":
                        float(item.desconto),

                    "subtotal":
                        float(item.subtotal)
                }

                for item in venda.itens
            ]
        }
    )


# ============================================================
# LISTAR VENDAS
# ============================================================

@vendas_bp.route(
    "/",
    methods=["GET"]
)
@jwt_required()
def listar_vendas():

    try:

        session = obter_sessao_tenant()

        # ----------------------------------------------------
        # PAGINAÇÃO
        # ----------------------------------------------------

        page = request.args.get(
            "page",
            default=1,
            type=int
        )

        per_page = request.args.get(
            "per_page",
            default=20,
            type=int
        )

        if page < 1:
            return erro(
                "PAGINA_INVALIDA",
                "A página deve ser maior que zero.",
                400
            )

        if per_page < 1 or per_page > 100:
            return erro(
                "LIMITE_INVALIDO",
                "per_page deve estar entre 1 e 100.",
                400
            )

        # ----------------------------------------------------
        # FILTROS
        # ----------------------------------------------------

        status = request.args.get(
            "status"
        )

        cliente_id = request.args.get(
            "cliente_id",
            type=int
        )

        data_inicio = request.args.get(
            "data_inicio"
        )

        data_fim = request.args.get(
            "data_fim"
        )

        # ----------------------------------------------------
        # QUERY DO TENANT
        # ----------------------------------------------------

        query = session.query(Venda)

        # ----------------------------------------------------
        # FILTRO POR STATUS
        # ----------------------------------------------------

        if status:

            status_permitidos = {
                "ABERTA",
                "CONCLUIDA",
                "CANCELADA"
            }

            if status not in status_permitidos:
                return erro(
                    "STATUS_INVALIDO",
                    "Status de venda inválido.",
                    400
                )

            query = query.filter(
                Venda.status == status
            )

        # ----------------------------------------------------
        # FILTRO POR CLIENTE
        # ----------------------------------------------------

        if cliente_id is not None:

            if cliente_id <= 0:
                return erro(
                    "CLIENTE_INVALIDO",
                    "cliente_id deve ser maior que zero.",
                    400
                )

            query = query.filter(
                Venda.cliente_id == cliente_id
            )

        # ----------------------------------------------------
        # FILTRO DATA INICIAL
        # ----------------------------------------------------

        if data_inicio:

            try:

                inicio = datetime.strptime(
                    data_inicio,
                    "%Y-%m-%d"
                )

            except ValueError:

                return erro(
                    "DATA_INVALIDA",
                    "data_inicio deve estar no formato YYYY-MM-DD.",
                    400
                )

            query = query.filter(
                Venda.data_venda >= inicio
            )

        # ----------------------------------------------------
        # FILTRO DATA FINAL
        # ----------------------------------------------------

        if data_fim:

            try:

                fim = datetime.strptime(
                    data_fim,
                    "%Y-%m-%d"
                )

            except ValueError:

                return erro(
                    "DATA_INVALIDA",
                    "data_fim deve estar no formato YYYY-MM-DD.",
                    400
                )

            # Inclui o dia inteiro
            fim_exclusivo = (
                fim + timedelta(days=1)
            )

            query = query.filter(
                Venda.data_venda < fim_exclusivo
            )

        # ----------------------------------------------------
        # ORDENAR
        # ----------------------------------------------------

        query = query.order_by(
            Venda.data_venda.desc(),
            Venda.id.desc()
        )

        # ----------------------------------------------------
        # TOTAL DE REGISTROS
        # ----------------------------------------------------

        total = query.count()

        # ----------------------------------------------------
        # CALCULAR PAGINAÇÃO
        # ----------------------------------------------------

        offset = (
            (page - 1) *
            per_page
        )

        total_paginas = (
            (total + per_page - 1)
            // per_page
        )

        # ----------------------------------------------------
        # BUSCAR REGISTROS
        # ----------------------------------------------------

        vendas_query = (
            query
            .offset(offset)
            .limit(per_page)
            .all()
        )

        vendas = []

        for venda in vendas_query:

            vendas.append({

                "id":
                    venda.id,

                "cliente_id":
                    venda.cliente_id,

                "usuario_id":
                    venda.usuario_id,

                "data_venda":
                    venda.data_venda.isoformat()
                    if venda.data_venda
                    else None,

                "subtotal":
                    float(venda.subtotal),

                "desconto":
                    float(venda.desconto),

                "total":
                    float(venda.total),

                "status":
                    venda.status,

                "observacoes":
                    venda.observacoes
            })

        return sucesso(
            "Vendas listadas com sucesso.",
            {
                "vendas":
                    vendas,

                "paginacao": {

                    "pagina":
                        page,

                    "por_pagina":
                        per_page,

                    "total":
                        total,

                    "total_paginas":
                        total_paginas,

                    "tem_anterior":
                        page > 1,

                    "tem_proxima":
                        page < total_paginas
                }
            }
        )

    except Exception as e:

        return erro(
            "ERRO_LISTAGEM_VENDAS",
            "Não foi possível listar as vendas.",
            500,
            str(e)
        )


# ============================================================
# CANCELAR VENDA
# ============================================================

@vendas_bp.route(
    "/<int:venda_id>/cancelar",
    methods=["PUT"]
)
@jwt_required()
def cancelar_venda(venda_id):

    usuario_id = int(
        get_jwt_identity()
    )

    try:

        venda = venda_service.cancelar_venda(
            venda_id=venda_id,
            usuario_id=usuario_id
        )

    except ValueError as validation_error:

        return erro(
            "CANCELAMENTO_INVALIDO",
            str(validation_error),
            400
        )

    except Exception as db_error:

        return erro(
            "ERRO_CANCELAMENTO_VENDA",
            "Não foi possível cancelar a venda.",
            500,
            str(db_error)
        )

    return sucesso(
        "Venda cancelada com sucesso.",
        {
            "id":
                venda.id,

            "cliente_id":
                venda.cliente_id,

            "usuario_id":
                venda.usuario_id,

            "subtotal":
                float(venda.subtotal),

            "desconto":
                float(venda.desconto),

            "total":
                float(venda.total),

            "status":
                venda.status
        }
    )