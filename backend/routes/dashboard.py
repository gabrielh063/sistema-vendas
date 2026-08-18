from datetime import datetime, timedelta

from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from backend.services import dashboard_service
from backend.utils.responses import sucesso, erro


dashboard_bp = Blueprint(
    "dashboard",
    __name__,
    url_prefix="/api/dashboard"
)

@dashboard_bp.route(
    "/resumo",
    methods=["GET"]
)
@jwt_required()
def resumo():

    data_inicio = request.args.get(
        "data_inicio"
    )

    data_fim = request.args.get(
        "data_fim"
    )

    try:

        inicio = None
        fim = None

        if data_inicio:

            inicio = datetime.strptime(
                data_inicio,
                "%Y-%m-%d"
            )

        if data_fim:

            fim = datetime.strptime(
                data_fim,
                "%Y-%m-%d"
            ) + timedelta(days=1)

        resultado = (
            dashboard_service.resumo_vendas(
                inicio,
                fim
            )
        )

        return sucesso(
            "Resumo obtido com sucesso.",
            resultado
        )

    except ValueError:

        return erro(
            "DATA_INVALIDA",
            "Use o formato YYYY-MM-DD.",
            400
        )

    except Exception as e:

        return erro(
            "ERRO_DASHBOARD",
            "Não foi possível gerar o resumo.",
            500,
            str(e)
        )
        
@dashboard_bp.route(
    "/vendas-periodo",
    methods=["GET"]
)
@jwt_required()
def vendas_periodo():

    data_inicio = request.args.get(
        "data_inicio"
    )

    data_fim = request.args.get(
        "data_fim"
    )

    try:

        inicio = None
        fim = None

        if data_inicio:

            inicio = datetime.strptime(
                data_inicio,
                "%Y-%m-%d"
            )

        if data_fim:

            fim = datetime.strptime(
                data_fim,
                "%Y-%m-%d"
            ) + timedelta(days=1)

        resultado = (
            dashboard_service.vendas_por_periodo(
                inicio,
                fim
            )
        )

        return sucesso(
            "Dados de vendas obtidos com sucesso.",
            resultado
        )

    except ValueError:

        return erro(
            "DATA_INVALIDA",
            "Use o formato YYYY-MM-DD.",
            400
        )

    except Exception as e:

        return erro(
            "ERRO_DASHBOARD",
            "Não foi possível gerar os dados.",
            500,
            str(e)
        )
        
@dashboard_bp.route(
    "/produtos-mais-vendidos",
    methods=["GET"]
)
@jwt_required()
def produtos_mais_vendidos():

    data_inicio = request.args.get(
        "data_inicio"
    )

    data_fim = request.args.get(
        "data_fim"
    )

    limite = request.args.get(
        "limite",
        default=10,
        type=int
    )

    if limite < 1 or limite > 100:

        return erro(
            "LIMITE_INVALIDO",
            "O limite deve estar entre 1 e 100.",
            400
        )

    try:

        inicio = None
        fim = None

        if data_inicio:

            inicio = datetime.strptime(
                data_inicio,
                "%Y-%m-%d"
            )

        if data_fim:

            fim = datetime.strptime(
                data_fim,
                "%Y-%m-%d"
            ) + timedelta(days=1)

        resultado = (
            dashboard_service.produtos_mais_vendidos(
                inicio,
                fim,
                limite
            )
        )

        return sucesso(
            "Produtos mais vendidos obtidos com sucesso.",
            resultado
        )

    except ValueError:

        return erro(
            "DATA_INVALIDA",
            "Use o formato YYYY-MM-DD.",
            400
        )

    except Exception as e:

        return erro(
            "ERRO_DASHBOARD",
            "Não foi possível gerar os dados.",
            500,
            str(e)
        )
        
@dashboard_bp.route(
    "/estoque",
    methods=["GET"]
)
@jwt_required()
def estoque():

    try:

        resultado = (
            dashboard_service.resumo_estoque()
        )

        return sucesso(
            "Resumo do estoque obtido com sucesso.",
            resultado
        )

    except Exception as e:

        return erro(
            "ERRO_DASHBOARD_ESTOQUE",
            "Não foi possível gerar o resumo do estoque.",
            500,
            str(e)
        )
        
@dashboard_bp.route(
    "/produtos-sem-estoque",
    methods=["GET"]
)
@jwt_required()
def produtos_sem_estoque():

    try:

        resultado = (
            dashboard_service.produtos_sem_estoque()
        )

        return sucesso(
            "Produtos sem estoque obtidos com sucesso.",
            resultado
        )

    except Exception as e:

        return erro(
            "ERRO_PRODUTOS_SEM_ESTOQUE",
            "Não foi possível consultar os produtos.",
            500,
            str(e)
        )
        
@dashboard_bp.route(
    "/estoque-baixo",
    methods=["GET"]
)
@jwt_required()
def estoque_baixo():

    limite = request.args.get(
        "limite",
        default=5,
        type=float
    )

    if limite < 0:

        return erro(
            "LIMITE_INVALIDO",
            "O limite não pode ser negativo.",
            400
        )

    try:

        resultado = (
            dashboard_service.estoque_baixo(
                limite
            )
        )

        return sucesso(
            "Produtos com estoque baixo obtidos com sucesso.",
            resultado
        )

    except Exception as e:

        return erro(
            "ERRO_ESTOQUE_BAIXO",
            "Não foi possível consultar o estoque.",
            500,
            str(e)
        )