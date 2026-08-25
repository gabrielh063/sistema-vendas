from flask_sqlalchemy import SQLAlchemy

from sqlalchemy import create_engine

from sqlalchemy.orm import sessionmaker


db = SQLAlchemy()


def criar_engine_tenant(database_name):

    from backend.config import Config

    url = (
        f"mysql+pymysql://"
        f"{Config.DB_USER}:"
        f"{Config.DB_PASSWORD}@"
        f"{Config.DB_HOST}:"
        f"{Config.DB_PORT}/"
        f"{database_name}"
    )

    return create_engine(
        url,
        pool_pre_ping=True
    )


def criar_sessao_tenant(database_name):

    engine = criar_engine_tenant(database_name)

    Session = sessionmaker(
        bind=engine,
        expire_on_commit=False
    )

    return Session()


def criar_tabelas_tenant(database_name):

    engine = criar_engine_tenant(database_name)

    tabelas_tenant = [
        db.metadata.tables["categorias"],
        db.metadata.tables["clientes"],
        db.metadata.tables["produtos"],
        db.metadata.tables["estoque_movimentacoes"],
        db.metadata.tables["vendas"],
        db.metadata.tables["venda_itens"],
    ]

    db.metadata.create_all(
        bind=engine,
        tables=tabelas_tenant
    )

    engine.dispose()