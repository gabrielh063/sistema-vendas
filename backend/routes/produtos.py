from flask import Blueprint, jsonify, request
from pydantic import ValidationError
from flask_jwt_extended import jwt_required
from sqlalchemy.exc import IntegrityError

from backend.database import db
from backend.models.produto import Produto
from backend.schemas.produto import ProdutoCreate, ProdutoUpdate
from backend.utils.responses import sucesso, erro
from backend.services import produto_service
from backend.services import estoque_service

produtos_bp = Blueprint(
    "produtos",
    __name__,
    url_prefix="/api/produtos"
)


# ============================================================
# GET /api/produtos/
# Listar produtos
# ============================================================

@produtos_bp.route("/", methods=["GET"])
@jwt_required()
def listar_produtos():

    # ============================================================
    # PARÂMETROS DE PESQUISA
    # ============================================================

    busca = request.args.get(
        "busca",
        default=None,
        type=str
    )


    # ============================================================
    # PARÂMETRO DE STATUS
    #
    # true  -> ativos
    # false -> inativos
    # omitido -> ativos
    # all   -> todos
    # ============================================================

    ativo_param = request.args.get(
        "ativo",
        default="true",
        type=str
    ).lower()


    if ativo_param == "true":

        ativo = True

    elif ativo_param == "false":

        ativo = False

    elif ativo_param == "all":

        ativo = None

    else:

        return erro(
            "PARAMETRO_ATIVO_INVALIDO",
            "O parâmetro 'ativo' deve ser 'true', 'false' ou 'all'.",
            400
        )


    # ============================================================
    # BUSCAR PRODUTOS
    # ============================================================

    produtos = produto_service.listar_produtos(
        busca=busca,
        ativo=ativo
    )


    # ============================================================
    # FORMATAR RESPOSTA
    # ============================================================

    resultado = []

    for produto in produtos:

        quantidade_estoque = 0

        if produto.controla_estoque:

            saldo = estoque_service.buscar_saldo_atual(
                produto.id
            )

            quantidade_estoque = float(
                saldo
            )

        resultado.append({

            "id": produto.id,

            "categoria_id": produto.categoria_id,

            "codigo_barras": produto.codigo_barras,

            "codigo_interno": produto.codigo_interno,

            "nome": produto.nome,

            "descricao": produto.descricao,

            "tipo": produto.tipo,

            "preco_custo": float(
                produto.preco_custo
            ),

            "preco_venda": float(
                produto.preco_venda
            ),

            "estoque_minimo": float(
                produto.estoque_minimo
            ),

            "quantidade_estoque":
                quantidade_estoque,

            "controla_estoque":
                produto.controla_estoque,

            "ativo":
                produto.ativo

        })

    return sucesso(
        "Produtos encontrados com sucesso.",
        resultado
    )
# ============================================================
# POST /api/produtos/
# Criar produto
# ============================================================

@produtos_bp.route("/", methods=["POST"])
@jwt_required()
def criar_produto():

    dados = request.get_json(silent=True)

    if dados is None:
        return erro(
            "CORPO_INVALIDO",
            "O corpo da requisição deve ser um JSON válido.",
            400
        )

    try:
        produto_data = ProdutoCreate.model_validate(dados)

    except ValidationError as validation_error:
        return erro(
            "DADOS_INVALIDOS",
            "Os dados enviados são inválidos.",
            400,
            validation_error.errors()
        )

    try:

        produto = produto_service.criar_produto(
            produto_data
        )

    except IntegrityError as db_error:

        db.session.rollback()

        return erro(
            "PRODUTO_DUPLICADO",
            "Já existe um produto cadastrado com este código interno ou código de barras.",
            409
        )

    except Exception as db_error:

        db.session.rollback()

        return erro(
            "ERRO_CADASTRO_PRODUTO",
            "Não foi possível cadastrar o produto.",
            400,
            str(db_error)
        )
    return sucesso(
        "Produto criado com sucesso.",
        {
            "id": produto.id,
            "nome": produto.nome,
            "codigo_barras": produto.codigo_barras,
            "codigo_interno": produto.codigo_interno,
            "preco_venda": float(produto.preco_venda)
        },
        201
    )
    
# ============================================================
# GET /api/produtos/<id>
# Buscar produto por ID
# ============================================================

@produtos_bp.route("/<int:produto_id>", methods=["GET"])
@jwt_required()
def buscar_produto(produto_id):

    produto = produto_service.buscar_produto(produto_id)

    if produto is None:
        return erro(
            "PRODUTO_NAO_ENCONTRADO",
            "Produto não encontrado.",
            404
        )

    return sucesso(
        "Produto encontrado com sucesso.",
        {
            "id": produto.id,
            "categoria_id": produto.categoria_id,
            "codigo_barras": produto.codigo_barras,
            "codigo_interno": produto.codigo_interno,
            "nome": produto.nome,
            "descricao": produto.descricao,
            "tipo": produto.tipo,
            "preco_custo": float(produto.preco_custo),
            "preco_venda": float(produto.preco_venda),
            "estoque_minimo": float(produto.estoque_minimo),
            "controla_estoque": produto.controla_estoque,
            "ativo": produto.ativo
        }
    )
    
# ============================================================
# PUT /api/produtos/<id>
# Atualizar produto
# ============================================================

@produtos_bp.route("/<int:produto_id>", methods=["PUT"])
@jwt_required()
def atualizar_produto(produto_id):

    produto = produto_service.buscar_produto(
        produto_id
    )

    if produto is None:
        return erro(
            "PRODUTO_NAO_ENCONTRADO",
            "Produto não encontrado.",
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
        produto_data = ProdutoUpdate.model_validate(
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

        produto = produto_service.atualizar_produto(
            produto,
            produto_data
        )

    except Exception as db_error:

        db.session.rollback()

        return erro(
            "ERRO_ATUALIZACAO_PRODUTO",
            "Não foi possível atualizar o produto.",
            400,
            str(db_error)
        )

    return sucesso(
        "Produto atualizado com sucesso.",
        {
            "id": produto.id,
            "nome": produto.nome,
            "codigo_barras": produto.codigo_barras,
            "codigo_interno": produto.codigo_interno,
            "preco_custo": float(produto.preco_custo),
            "preco_venda": float(produto.preco_venda),
            "ativo": produto.ativo
        }
    )
    
# ============================================================
# DELETE /api/produtos/<id>
# Desativar produto
# ============================================================

@produtos_bp.route("/<int:produto_id>", methods=["DELETE"])
@jwt_required()
def excluir_produto(produto_id):

    produto = produto_service.buscar_produto(
        produto_id
    )

    if produto is None:
        return erro(
            "PRODUTO_NAO_ENCONTRADO",
            "Produto não encontrado.",
            404
        )

    if not produto.ativo:
        return erro(
            "PRODUTO_JA_DESATIVADO",
            "O produto já está desativado.",
            400
        )

    try:

        produto = produto_service.desativar_produto(
            produto
        )

    except Exception as db_error:

        db.session.rollback()

        return erro(
            "ERRO_DESATIVACAO_PRODUTO",
            "Não foi possível desativar o produto.",
            400,
            str(db_error)
        )

    return sucesso(
        "Produto desativado com sucesso.",
        {
            "id": produto.id,
            "nome": produto.nome,
            "ativo": produto.ativo
        }
    )
    
# ============================================================
# DELETE /api/produtos/<id>/definitivo
# Excluir produto definitivamente
# ============================================================

@produtos_bp.route(
    "/<int:produto_id>/definitivo",
    methods=["DELETE"]
)
@jwt_required()
def excluir_produto_definitivamente(produto_id):

    produto = produto_service.buscar_produto(
        produto_id
    )

    if produto is None:

        return erro(
            "PRODUTO_NAO_ENCONTRADO",
            "Produto não encontrado.",
            404
        )

    try:

        produto_service.excluir_definitivamente(
            produto
        )

    except ValueError as validation_error:

        return erro(
            "EXCLUSAO_NAO_PERMITIDA",
            str(validation_error),
            400
        )

    except Exception as db_error:

        db.session.rollback()

        return erro(
            "ERRO_EXCLUSAO_PRODUTO",
            "Não foi possível excluir o produto.",
            400,
            str(db_error)
        )

    return sucesso(
        "Produto excluído definitivamente com sucesso.",
        {
            "id": produto_id
        }
    )
    
    
# ============================================================
# PUT /api/produtos/<id>/ativar
# Ativar produto
# ============================================================

@produtos_bp.route(
    "/<int:produto_id>/ativar",
    methods=["PUT"]
)
@jwt_required()
def ativar_produto(produto_id):

    produto = produto_service.buscar_produto(
        produto_id
    )

    if produto is None:

        return erro(
            "PRODUTO_NAO_ENCONTRADO",
            "Produto não encontrado.",
            404
        )

    if produto.ativo:

        return erro(
            "PRODUTO_JA_ATIVO",
            "O produto já está ativo.",
            400
        )

    try:

        produto = produto_service.ativar_produto(
            produto
        )

    except Exception as db_error:

        db.session.rollback()

        return erro(
            "ERRO_ATIVACAO_PRODUTO",
            "Não foi possível ativar o produto.",
            400,
            str(db_error)
        )

    return sucesso(
        "Produto ativado com sucesso.",
        {
            "id": produto.id,
            "nome": produto.nome,
            "ativo": produto.ativo
        }
    )