from datetime import datetime

from backend.database import db


class Tenant(db.Model):

    __tablename__ = "tenants"

    id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    nome = db.Column(
        db.String(150),
        nullable=False
    )

    database_name = db.Column(
        db.String(100),
        nullable=False,
        unique=True
    )

    ativo = db.Column(
        db.Boolean,
        nullable=False,
        default=True
    )

    criado_em = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow
    )

    atualizado_em = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    usuarios = db.relationship(
        "Usuario",
        back_populates="tenant"
    )