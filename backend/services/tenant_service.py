import re
import secrets

from sqlalchemy import text

from backend.database import (
    db,
    criar_engine_tenant,
    criar_tabelas_tenant
)

from backend.models.tenant import Tenant
from backend.models.perfil import Perfil
from backend.models.usuario import Usuario

from werkzeug.security import generate_password_hash


def gerar_database_name(tenant_id):
    """
    Gera o nome do banco exclusivo do tenant.
    """

    sufixo = secrets.token_hex(4)

    return f"tenant_{tenant_id}_{sufixo}"


def criar_banco_tenant(database_name):
    """
    Cria fisicamente o banco de dados do tenant.
    """

    from backend.config import Config

    engine = None

    try:
        engine = criar_engine_tenant("")

        # Remove a barra final caso exista na URL
        database_url = (
            f"mysql+pymysql://"
            f"{Config.DB_USER}:"
            f"{Config.DB_PASSWORD}@"
            f"{Config.DB_HOST}:"
            f"{Config.DB_PORT}"
        )

        from sqlalchemy import create_engine

        engine = create_engine(
            database_url,
            pool_pre_ping=True
        )

        with engine.connect() as connection:

            connection.execute(
                text(
                    f"CREATE DATABASE `{database_name}` "
                    "CHARACTER SET utf8mb4 "
                    "COLLATE utf8mb4_unicode_ci"
                )
            )

    finally:

        if engine is not None:
            engine.dispose()


def remover_banco_tenant(database_name):
    """
    Remove o banco do tenant caso o processo de
    criação falhe.
    """

    from backend.config import Config
    from sqlalchemy import create_engine

    engine = None

    try:

        database_url = (
            f"mysql+pymysql://"
            f"{Config.DB_USER}:"
            f"{Config.DB_PASSWORD}@"
            f"{Config.DB_HOST}:"
            f"{Config.DB_PORT}"
        )

        engine = create_engine(
            database_url,
            pool_pre_ping=True
        )

        with engine.connect() as connection:

            connection.execute(
                text(
                    f"DROP DATABASE IF EXISTS "
                    f"`{database_name}`"
                )
            )

    finally:

        if engine is not None:
            engine.dispose()


def criar_tenant_com_admin(
    empresa,
    nome,
    email,
    senha
):
    """
    Cria um tenant completo:

    1. Tenant central
    2. Banco exclusivo
    3. Tabelas do tenant
    4. Usuário ADMIN
    """

    email = email.lower().strip()

    tenant = None
    database_name = None

    try:

        # ==================================================
        # 1. VERIFICAR EMAIL
        # ==================================================

        usuario_existente = (
            db.session.query(Usuario)
            .filter(
                Usuario.email == email
            )
            .first()
        )

        if usuario_existente:
            raise ValueError(
                "Já existe um usuário com este email."
            )

        # ==================================================
        # 2. CRIAR TENANT CENTRAL
        # ==================================================

        tenant = Tenant(
            nome=empresa.strip(),
            database_name="TEMPORARIO",
            ativo=True
        )

        db.session.add(tenant)

        # Precisamos do ID
        db.session.flush()

        # ==================================================
        # 3. GERAR NOME DO BANCO
        # ==================================================

        database_name = gerar_database_name(
            tenant.id
        )

        tenant.database_name = database_name

        # ==================================================
        # 4. CRIAR BANCO
        # ==================================================

        criar_banco_tenant(
            database_name
        )

        # ==================================================
        # 5. CRIAR TABELAS
        # ==================================================

        criar_tabelas_tenant(
            database_name
        )

        # ==================================================
        # 6. BUSCAR PERFIL ADMIN
        # ==================================================

        perfil_admin = (
            db.session.query(Perfil)
            .filter(
                Perfil.nome == "ADMIN"
            )
            .first()
        )

        if perfil_admin is None:

            raise ValueError(
                "Perfil ADMIN não encontrado."
            )

        if not perfil_admin.ativo:

            raise ValueError(
                "O perfil ADMIN está inativo."
            )

        # ==================================================
        # 7. CRIAR USUÁRIO ADMIN
        # ==================================================

        usuario = Usuario(
            tenant_id=tenant.id,
            perfil_id=perfil_admin.id,
            nome=nome.strip(),
            email=email,
            senha_hash=generate_password_hash(
                senha
            ),
            ativo=True
        )

        db.session.add(usuario)

        # ==================================================
        # 8. COMMIT CENTRAL
        # ==================================================

        db.session.commit()

        return tenant, usuario

    except Exception:

        db.session.rollback()

        # Se o banco foi criado mas alguma etapa
        # posterior falhou, removemos o banco.

        if database_name:

            try:

                remover_banco_tenant(
                    database_name
                )

            except Exception:
                pass

        raise