from datetime import datetime

from backend.database import db


class Usuario(db.Model):

    __tablename__ = "usuarios"

    id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    tenant_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "tenants.id",
            onupdate="CASCADE"
        ),
        nullable=False
    )
    
    tenant = db.relationship(
        "Tenant",
        back_populates="usuarios"
    )
        
    perfil_id = db.Column(
    db.BigInteger,
    db.ForeignKey(
        "perfis.id",
        onupdate="CASCADE"
    ),
    nullable=False
    )

    perfil = db.relationship(
        "Perfil",
        back_populates="usuarios"
    )

    nome = db.Column(
        db.String(150),
        nullable=False
    )

    email = db.Column(
        db.String(150),
        nullable=False,
        unique=True
    )

    senha_hash = db.Column(
        db.String(255),
        nullable=False
    )

    ativo = db.Column(
        db.Boolean,
        nullable=False,
        default=True
    )

    ultimo_login = db.Column(
        db.DateTime,
        nullable=True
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