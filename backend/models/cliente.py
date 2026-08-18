from datetime import datetime

from backend.database import db


class Cliente(db.Model):

    __tablename__ = "clientes"

    id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    nome = db.Column(
        db.String(150),
        nullable=False
    )

    tipo = db.Column(
        db.Enum("PF", "PJ"),
        nullable=False,
        default="PF"
    )

    documento = db.Column(
        db.String(30),
        nullable=True
    )

    email = db.Column(
        db.String(150),
        nullable=True
    )

    telefone = db.Column(
        db.String(30),
        nullable=True
    )

    observacoes = db.Column(
        db.Text,
        nullable=True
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