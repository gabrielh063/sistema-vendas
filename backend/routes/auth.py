from flask import Blueprint, request
from flask_jwt_extended import create_access_token
from pydantic import ValidationError
from flask_jwt_extended import (
    create_access_token,
    get_jwt_identity,
    jwt_required
)

from backend.services import usuario_service
from backend.schemas.usuario import (
    UsuarioCreate,
    LoginRequest
)
from backend.utils.responses import sucesso, erro


auth_bp = Blueprint(
    "auth",
    __name__,
    url_prefix="/api/auth"
)

@auth_bp.route("/register", methods=["POST"])
def registrar():

    dados = request.get_json(silent=True)

    if dados is None:
        return erro(
            "CORPO_INVALIDO",
            "O corpo da requisição deve ser um JSON válido.",
            400
        )

    try:

        usuario_data = UsuarioCreate.model_validate(
            dados
        )

    except ValidationError as validation_error:

        return erro(
            "DADOS_INVALIDOS",
            "Os dados enviados são inválidos.",
            400,
            validation_error.errors()
        )

    usuario_existente = usuario_service.buscar_por_email(
        usuario_data.email.lower().strip()
    )

    if usuario_existente:

        return erro(
            "EMAIL_JA_CADASTRADO",
            "Já existe um usuário com este email.",
            409
        )

    try:

        usuario = usuario_service.criar_usuario(
            usuario_data
        )

    except Exception as db_error:

        return erro(
            "ERRO_CADASTRO_USUARIO",
            "Não foi possível cadastrar o usuário.",
            400,
            str(db_error)
        )

    return sucesso(
        "Usuário criado com sucesso.",
        {
            "id": usuario.id,
            "nome": usuario.nome,
            "email": usuario.email,
            "perfil_id": usuario.perfil_id,
            "ativo": usuario.ativo
        },
        201
    )
    
@auth_bp.route("/login", methods=["POST"])
def login():

    dados = request.get_json(silent=True)

    if dados is None:
        return erro(
            "CORPO_INVALIDO",
            "O corpo da requisição deve ser um JSON válido.",
            400
        )

    try:

        login_data = LoginRequest.model_validate(
            dados
        )

    except ValidationError as validation_error:

        return erro(
            "DADOS_INVALIDOS",
            "Os dados enviados são inválidos.",
            400,
            validation_error.errors()
        )

    usuario = usuario_service.buscar_por_email(
        login_data.email.lower().strip()
    )

    if usuario is None:

        return erro(
            "CREDENCIAIS_INVALIDAS",
            "Email ou senha inválidos.",
            401
        )

    if not usuario.ativo:

        return erro(
            "USUARIO_INATIVO",
            "Este usuário está inativo.",
            403
        )

    senha_valida = usuario_service.verificar_senha(
        usuario,
        login_data.senha
    )

    if not senha_valida:

        return erro(
            "CREDENCIAIS_INVALIDAS",
            "Email ou senha inválidos.",
            401
        )

    usuario_service.registrar_login(
        usuario
    )

    token = create_access_token(
        identity=str(usuario.id)
    )

    return sucesso(
        "Login realizado com sucesso.",
        {
            "access_token": token,
            "usuario": {
                "id": usuario.id,
                "nome": usuario.nome,
                "email": usuario.email,
                "perfil_id": usuario.perfil_id
            }
        }
    )
    
@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def usuario_atual():

    usuario_id = get_jwt_identity()

    usuario = usuario_service.buscar_por_id(
        int(usuario_id)
    )

    if usuario is None:
        return erro(
            "USUARIO_NAO_ENCONTRADO",
            "Usuário não encontrado.",
            404
        )

    if not usuario.ativo:
        return erro(
            "USUARIO_INATIVO",
            "Este usuário está inativo.",
            403
        )

    return sucesso(
        "Usuário autenticado.",
        {
            "id": usuario.id,
            "nome": usuario.nome,
            "email": usuario.email,
            "perfil_id": usuario.perfil_id,
            "ativo": usuario.ativo
        }
    )