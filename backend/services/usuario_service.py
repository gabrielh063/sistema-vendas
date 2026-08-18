from datetime import datetime

from werkzeug.security import check_password_hash, generate_password_hash

from backend.database import db
from backend.models.usuario import Usuario


def buscar_por_email(email):

    return Usuario.query.filter_by(
        email=email
    ).first()


def buscar_por_id(usuario_id):

    return Usuario.query.get(usuario_id)


def criar_usuario(usuario_data):

    senha_hash = generate_password_hash(
        usuario_data.senha
    )

    usuario = Usuario(
        perfil_id=usuario_data.perfil_id,
        nome=usuario_data.nome,
        email=usuario_data.email.lower().strip(),
        senha_hash=senha_hash,
        ativo=True
    )

    db.session.add(usuario)
    db.session.commit()

    return usuario


def verificar_senha(usuario, senha):

    return check_password_hash(
        usuario.senha_hash,
        senha
    )


def registrar_login(usuario):

    usuario.ultimo_login = datetime.utcnow()

    db.session.commit()

    return usuario