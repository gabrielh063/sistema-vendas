from backend.database import db


class VendaItem(db.Model):

    __tablename__ = "venda_itens"

    id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    venda_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "vendas.id",
            ondelete="CASCADE",
            onupdate="CASCADE"
        ),
        nullable=False
    )

    produto_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "produtos.id",
            onupdate="CASCADE",
            ondelete="SET NULL"
        ),
        nullable=False
    )
    
    nome_produto = db.Column(
        db.String(150),
        nullable=False
    )

    codigo_barras = db.Column(
        db.String(50),
        nullable=True
    )

    codigo_interno = db.Column(
        db.String(50),
        nullable=True
    )

    quantidade = db.Column(
        db.Numeric(12, 3),
        nullable=False
    )

    preco_unitario = db.Column(
        db.Numeric(12, 2),
        nullable=False
    )

    desconto = db.Column(
        db.Numeric(12, 2),
        nullable=False,
        default=0
    )

    subtotal = db.Column(
        db.Numeric(12, 2),
        nullable=False
    )

    venda = db.relationship(
        "Venda",
        back_populates="itens"
    )