from datetime import datetime

from backend.database import db


class EstoqueMovimentacao(db.Model):

    __tablename__ = "estoque_movimentacoes"

    id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    produto_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "produtos.id",
            ondelete="SET NULL",
            onupdate="CASCADE"
        ),
        nullable=True
    )

    produto_id = db.Column(
    db.BigInteger,
    db.ForeignKey(
        "produtos.id",
        ondelete="SET NULL",
        onupdate="CASCADE"
    ),
    nullable=True
)

    usuario_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "usuarios.id",
            ondelete="SET NULL",
            onupdate="CASCADE"
        ),
        nullable=True
    )

    tipo = db.Column(
        db.Enum(
            "ENTRADA",
            "SAIDA_VENDA",
            "SAIDA_OS",
            "DEVOLUCAO_CLIENTE",
            "DEVOLUCAO_FORNECEDOR",
            "AJUSTE_POSITIVO",
            "AJUSTE_NEGATIVO",
            "TRANSFERENCIA"
        ),
        nullable=False
    )

    quantidade = db.Column(
        db.Numeric(12, 3),
        nullable=False
    )

    saldo_anterior = db.Column(
        db.Numeric(12, 3),
        nullable=False
    )

    saldo_posterior = db.Column(
        db.Numeric(12, 3),
        nullable=False
    )

    origem = db.Column(
        db.String(30),
        nullable=True
    )

    origem_id = db.Column(
        db.BigInteger,
        nullable=True
    )

    observacao = db.Column(
        db.Text,
        nullable=True
    )

    criado_em = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow
    )