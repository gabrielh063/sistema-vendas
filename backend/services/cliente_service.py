from backend.models.cliente import Cliente
from backend.tenant import obter_sessao_tenant


def listar_clientes():
    session = obter_sessao_tenant()

    try:
        return (
            session.query(Cliente)
            .filter(
                Cliente.ativo == True
            )
            .order_by(
                Cliente.nome.asc()
            )
            .all()
        )

    finally:
        session.close()


def buscar_cliente(cliente_id):
    session = obter_sessao_tenant()

    try:
        return (
            session.query(Cliente)
            .filter(
                Cliente.id == cliente_id
            )
            .first()
        )

    finally:
        session.close()


def criar_cliente(cliente_data):
    session = obter_sessao_tenant()

    try:
        cliente = Cliente(
            nome=cliente_data.nome,
            tipo=cliente_data.tipo,
            documento=cliente_data.documento,
            email=cliente_data.email,
            telefone=cliente_data.telefone,
            observacoes=cliente_data.observacoes,
            ativo=True
        )

        session.add(cliente)
        session.commit()
        session.refresh(cliente)

        return cliente

    except Exception:
        session.rollback()
        raise

    finally:
        session.close()


def atualizar_cliente(cliente_id, cliente_data):
    session = obter_sessao_tenant()

    try:
        cliente = (
            session.query(Cliente)
            .filter(
                Cliente.id == cliente_id
            )
            .first()
        )

        if cliente is None:
            return None

        dados = cliente_data.model_dump(
            exclude_unset=True
        )

        for campo, valor in dados.items():
            setattr(
                cliente,
                campo,
                valor
            )

        session.commit()
        session.refresh(cliente)

        return cliente

    except Exception:
        session.rollback()
        raise

    finally:
        session.close()


def desativar_cliente(cliente_id):
    session = obter_sessao_tenant()

    try:
        cliente = (
            session.query(Cliente)
            .filter(
                Cliente.id == cliente_id
            )
            .first()
        )

        if cliente is None:
            return None

        cliente.ativo = False

        session.commit()
        session.refresh(cliente)

        return cliente

    except Exception:
        session.rollback()
        raise

    finally:
        session.close()