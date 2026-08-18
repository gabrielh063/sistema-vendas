from datetime import datetime

from backend.database import db


class Venda(db.Model):

    __tablename__ = "vendas"

    id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    cliente_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "clientes.id",
            ondelete="SET NULL",
            onupdate="CASCADE"
        ),
        nullable=True
    )

    usuario_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "usuarios.id",
            onupdate="CASCADE"
        ),
        nullable=False
    )

    data_venda = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow
    )

    subtotal = db.Column(
        db.Numeric(12, 2),
        nullable=False,
        default=0
    )

    desconto = db.Column(
        db.Numeric(12, 2),
        nullable=False,
        default=0
    )

    total = db.Column(
        db.Numeric(12, 2),
        nullable=False,
        default=0
    )

    status = db.Column(
        db.Enum(
            "ABERTA",
            "CONCLUIDA",
            "CANCELADA"
        ),
        nullable=False,
        default="ABERTA"
    )

    observacoes = db.Column(
        db.Text,
        nullable=True
    )

    criado_em = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow
    )

    itens = db.relationship(
        "VendaItem",
        back_populates="venda",
        cascade="all, delete-orphan"
    )