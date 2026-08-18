from backend.database import db


class Produto(db.Model):
    __tablename__ = "produtos"

    id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    categoria_id = db.Column(
        db.BigInteger,
        db.ForeignKey("categorias.id"),
        nullable=True
    )

    codigo_barras = db.Column(
        db.String(50),
        unique=True,
        nullable=True
    )

    codigo_interno = db.Column(
        db.String(50),
        unique=True,
        nullable=True
    )

    nome = db.Column(
        db.String(150),
        nullable=False
    )

    descricao = db.Column(
        db.Text,
        nullable=True
    )

    tipo = db.Column(
        db.Enum("PRODUTO", "SERVICO"),
        nullable=False,
        default="PRODUTO"
    )

    preco_custo = db.Column(
        db.Numeric(12, 2),
        nullable=False,
        default=0
    )

    preco_venda = db.Column(
        db.Numeric(12, 2),
        nullable=False,
        default=0
    )

    estoque_minimo = db.Column(
        db.Numeric(12, 3),
        nullable=False,
        default=0
    )

    controla_estoque = db.Column(
        db.Boolean,
        nullable=False,
        default=True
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

    atualizado_em = db.Column(
        db.DateTime,
        nullable=False,
        server_default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp()
    )