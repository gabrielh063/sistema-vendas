from backend.database import db


class Categoria(db.Model):
    __tablename__ = "categorias"

    id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    nome = db.Column(
        db.String(100),
        nullable=False,
        unique=True
    )

    descricao = db.Column(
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
        server_default=db.func.current_timestamp()
    )