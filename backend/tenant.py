from flask import g
from flask_jwt_extended import get_jwt_identity

from backend.models.usuario import Usuario
from backend.models.tenant import Tenant
from backend.database import criar_sessao_tenant


def obter_tenant_atual():

    if hasattr(g, "tenant"):
        return g.tenant

    usuario_id = get_jwt_identity()

    if not usuario_id:
        raise ValueError("Usuário não autenticado.")

    usuario = Usuario.query.get(int(usuario_id))

    if usuario is None:
        raise ValueError("Usuário não encontrado.")

    if not usuario.ativo:
        raise ValueError("Usuário inativo.")

    if usuario.tenant_id is None:
        raise ValueError("Usuário não possui tenant.")

    tenant = Tenant.query.get(usuario.tenant_id)

    if tenant is None:
        raise ValueError("Tenant não encontrado.")

    if not tenant.ativo:
        raise ValueError("Tenant inativo.")

    g.tenant = tenant

    return tenant


def obter_sessao_tenant():

    if hasattr(g, "tenant_session"):
        return g.tenant_session

    tenant = obter_tenant_atual()

    session = criar_sessao_tenant(
        tenant.database_name
    )

    g.tenant_session = session

    return session


def fechar_sessao_tenant(exception=None):

    session = getattr(
        g,
        "tenant_session",
        None
    )

    if session is not None:
        session.close()