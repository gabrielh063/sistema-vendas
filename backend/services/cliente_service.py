from backend.database import db
from backend.models.cliente import Cliente


def listar_clientes():

    return Cliente.query.filter_by(
        ativo=True
    ).order_by(
        Cliente.nome.asc()
    ).all()


def buscar_cliente(cliente_id):

    return Cliente.query.get(cliente_id)


def criar_cliente(cliente_data):

    cliente = Cliente(
        nome=cliente_data.nome,
        tipo=cliente_data.tipo,
        documento=cliente_data.documento,
        email=cliente_data.email,
        telefone=cliente_data.telefone,
        observacoes=cliente_data.observacoes,
        ativo=True
    )

    db.session.add(cliente)
    db.session.commit()

    return cliente


def atualizar_cliente(cliente, cliente_data):

    dados = cliente_data.model_dump(
        exclude_unset=True
    )

    for campo, valor in dados.items():

        setattr(
            cliente,
            campo,
            valor
        )

    db.session.commit()

    return cliente


def desativar_cliente(cliente):

    cliente.ativo = False

    db.session.commit()

    return cliente