from decimal import Decimal, ROUND_HALF_UP

from backend.models.cliente import Cliente
from backend.models.produto import Produto
from backend.models.venda import Venda
from backend.models.venda_item import VendaItem

from backend.tenant import obter_sessao_tenant
from backend.services import estoque_service


CENT = Decimal("0.01")


def dinheiro(valor):
    """
    Normaliza valores monetários para duas casas decimais.
    """
    return Decimal(
        str(valor)
    ).quantize(
        CENT,
        rounding=ROUND_HALF_UP
    )


def criar_venda(
    cliente_id,
    usuario_id,
    desconto,
    observacoes,
    itens
):
    """
    Cria uma venda completa dentro do banco
    do tenant atual.

    Toda a operação utiliza uma única sessão
    e uma única transação.
    """

    session = obter_sessao_tenant()

    try:

        # ==================================================
        # 1. VALIDAR CLIENTE
        # ==================================================

        if cliente_id is not None:

            cliente = (
                session.query(Cliente)
                .filter(
                    Cliente.id == cliente_id
                )
                .first()
            )

            if cliente is None:
                raise ValueError(
                    "Cliente não encontrado."
                )

            if not cliente.ativo:
                raise ValueError(
                    "O cliente está desativado."
                )

        # ==================================================
        # 2. VALIDAR DESCONTO
        # ==================================================

        desconto = dinheiro(desconto)

        if desconto < 0:
            raise ValueError(
                "O desconto não pode ser negativo."
            )

        # ==================================================
        # 3. CRIAR VENDA
        # ==================================================

        venda = Venda(
            cliente_id=cliente_id,
            usuario_id=usuario_id,
            desconto=desconto,
            observacoes=observacoes,
            status="ABERTA"
        )

        session.add(venda)

        # Precisamos do ID antes das movimentações
        session.flush()

        subtotal_venda = Decimal("0.00")

        produtos_processados = set()

        # ==================================================
        # 4. PROCESSAR ITENS
        # ==================================================

        for item_data in itens:

            produto_id = item_data.produto_id

            # ----------------------------------------------
            # Produto duplicado
            # ----------------------------------------------

            if produto_id in produtos_processados:
                raise ValueError(
                    f"O produto {produto_id} "
                    "foi informado mais de uma vez."
                )

            produtos_processados.add(produto_id)

            # ----------------------------------------------
            # Buscar produto no tenant
            # ----------------------------------------------

            produto = (
                session.query(Produto)
                .filter(
                    Produto.id == produto_id
                )
                .first()
            )

            if produto is None:
                raise ValueError(
                    f"Produto {produto_id} "
                    "não encontrado."
                )

            # ----------------------------------------------
            # Produto ativo
            # ----------------------------------------------

            if not produto.ativo:
                raise ValueError(
                    f"O produto {produto.nome} "
                    "está inativo."
                )

            # ----------------------------------------------
            # Quantidade
            # ----------------------------------------------

            quantidade = Decimal(
                str(item_data.quantidade)
            )

            if quantidade <= 0:
                raise ValueError(
                    "A quantidade deve ser maior que zero."
                )

            # ----------------------------------------------
            # Preço
            # ----------------------------------------------

            preco_unitario = dinheiro(
                produto.preco_venda
            )

            # ----------------------------------------------
            # Desconto do item
            # ----------------------------------------------

            desconto_item = dinheiro(
                item_data.desconto
            )

            # ----------------------------------------------
            # Subtotal
            # ----------------------------------------------

            valor_bruto = (
                preco_unitario * quantidade
            )

            subtotal_item = dinheiro(
                valor_bruto - desconto_item
            )

            if subtotal_item < 0:
                raise ValueError(
                    f"O desconto do produto "
                    f"{produto.nome} não pode ser "
                    "maior que o valor do item."
                )

            # ----------------------------------------------
            # Verificar estoque
            # ----------------------------------------------

            if produto.controla_estoque:

                saldo_atual = (
                    estoque_service.buscar_saldo_atual(
                        produto_id
                    )
                )

                if saldo_atual < quantidade:
                    raise ValueError(
                        f"Estoque insuficiente para "
                        f"o produto {produto.nome}. "
                        f"Disponível: {saldo_atual}"
                    )

            # ----------------------------------------------
            # Criar item
            # ----------------------------------------------

            venda_item = VendaItem(
                venda_id=venda.id,
                produto_id=produto_id,
                nome_produto=produto.nome,
                codigo_barras=produto.codigo_barras,
                codigo_interno=produto.codigo_interno,
                quantidade=quantidade,
                preco_unitario=preco_unitario,
                desconto=desconto_item,
                subtotal=subtotal_item
            )

            session.add(venda_item)

            subtotal_venda += subtotal_item

        # ==================================================
        # 5. CALCULAR TOTAL
        # ==================================================

        subtotal_venda = dinheiro(
            subtotal_venda
        )

        total_venda = dinheiro(
            subtotal_venda - desconto
        )

        if total_venda < 0:
            raise ValueError(
                "O desconto da venda não pode "
                "ser maior que o subtotal."
            )

        # ==================================================
        # 6. ATUALIZAR VENDA
        # ==================================================

        venda.subtotal = subtotal_venda
        venda.total = total_venda

        # ==================================================
        # 7. BAIXAR ESTOQUE
        # ==================================================

        for item_data in itens:

            produto_id = item_data.produto_id

            quantidade = Decimal(
                str(item_data.quantidade)
            )

            produto = (
                session.query(Produto)
                .filter(
                    Produto.id == produto_id
                )
                .first()
            )

            if produto is None:
                raise ValueError(
                    f"Produto {produto_id} "
                    "não encontrado."
                )

            if produto.controla_estoque:

                estoque_service.criar_movimentacao(
                    produto_id=produto_id,
                    usuario_id=usuario_id,
                    tipo="SAIDA_VENDA",
                    quantidade=quantidade,
                    origem="VENDA",
                    origem_id=venda.id,
                    observacao=f"Venda #{venda.id}"
                )

        # ==================================================
        # 8. CONCLUIR VENDA
        # ==================================================

        venda.status = "CONCLUIDA"

        # ==================================================
        # 9. COMMIT ÚNICO
        # ==================================================

        session.commit()

        return venda

    except Exception:

        session.rollback()

        raise


def cancelar_venda(
    venda_id,
    usuario_id
):
    """
    Cancela uma venda concluída e realiza
    o estorno dos produtos no estoque.

    A venda não é excluída.
    """

    session = obter_sessao_tenant()

    try:

        # ==================================================
        # 1. BUSCAR VENDA
        # ==================================================

        venda = (
            session.query(Venda)
            .filter(
                Venda.id == venda_id
            )
            .first()
        )

        if venda is None:
            raise ValueError(
                "Venda não encontrada."
            )

        # ==================================================
        # 2. VALIDAR STATUS
        # ==================================================

        if venda.status == "CANCELADA":
            raise ValueError(
                "A venda já está cancelada."
            )

        if venda.status != "CONCLUIDA":
            raise ValueError(
                "Somente vendas concluídas "
                "podem ser canceladas."
            )

        # ==================================================
        # 3. VALIDAR ITENS
        # ==================================================

        if not venda.itens:
            raise ValueError(
                "A venda não possui itens para estornar."
            )

        # ==================================================
        # 4. ESTORNAR ESTOQUE
        # ==================================================

        for item in venda.itens:

            if item.produto_id is None:
                raise ValueError(
                    f"O item #{item.id} da venda "
                    "não possui produto associado."
                )

            produto = (
                session.query(Produto)
                .filter(
                    Produto.id == item.produto_id
                )
                .first()
            )

            if produto is None:
                raise ValueError(
                    f"O produto do item #{item.id} "
                    "não foi encontrado."
                )

            if not produto.controla_estoque:
                continue

            estoque_service.criar_movimentacao(
                produto_id=item.produto_id,
                usuario_id=usuario_id,
                tipo="DEVOLUCAO_CLIENTE",
                quantidade=Decimal(
                    str(item.quantidade)
                ),
                origem="VENDA",
                origem_id=venda.id,
                observacao=(
                    f"Estorno da venda #{venda.id}"
                )
            )

        # ==================================================
        # 5. ALTERAR STATUS
        # ==================================================

        venda.status = "CANCELADA"

        # ==================================================
        # 6. COMMIT
        # ==================================================

        session.commit()

        return venda

    except Exception:

        session.rollback()

        raise