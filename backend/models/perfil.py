from datetime import datetime

from backend.database import db


class Perfil(db.Model):

    __tablename__ = "perfis"

    id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    nome = db.Column(
        db.String(50),
        nullable=False,
        unique=True
    )

    descricao = db.Column(
        db.String(255),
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

    usuarios = db.relationship(
        "Usuario",
        back_populates="perfil"
    )