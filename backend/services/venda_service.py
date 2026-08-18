from decimal import Decimal, ROUND_HALF_UP

from backend.database import db
from backend.models.cliente import Cliente
from backend.models.produto import Produto
from backend.models.venda import Venda
from backend.models.venda_item import VendaItem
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
    Cria uma venda completa.

    Esta função controla toda a transação:

        Venda
        VendaItens
        EstoqueMovimentacoes

    Se qualquer etapa falhar, a transação
    deve ser revertida pelo chamador.
    """

    try:

        # --------------------------------------------------
        # 1. Validar cliente
        # --------------------------------------------------

        if cliente_id is not None:

            cliente = Cliente.query.get(
                cliente_id
            )

            if cliente is None:

                raise ValueError(
                    "Cliente não encontrado."
                )

            if not cliente.ativo:

                raise ValueError(
                    "O cliente está desativado."
                )

        # --------------------------------------------------
        # 2. Validar desconto da venda
        # --------------------------------------------------

        desconto = dinheiro(
            desconto
        )

        if desconto < 0:

            raise ValueError(
                "O desconto não pode ser negativo."
            )

        # --------------------------------------------------
        # 3. Criar venda
        # --------------------------------------------------

        venda = Venda(
            cliente_id=cliente_id,
            usuario_id=usuario_id,
            desconto=desconto,
            observacoes=observacoes,
            status="ABERTA"
        )

        db.session.add(
            venda
        )

        # Precisamos do ID da venda antes
        # de criar as movimentações de estoque.
        db.session.flush()

        subtotal_venda = Decimal(
            "0.00"
        )

        produtos_processados = set()

        # --------------------------------------------------
        # 4. Processar itens
        # --------------------------------------------------

        for item_data in itens:

            produto_id = item_data.produto_id

            # ----------------------------------------------
            # Impedir produto duplicado
            # ----------------------------------------------

            if produto_id in produtos_processados:

                raise ValueError(
                    f"O produto {produto_id} "
                    "foi informado mais de uma vez."
                )

            produtos_processados.add(
                produto_id
            )

            # ----------------------------------------------
            # Buscar produto
            # ----------------------------------------------

            produto = Produto.query.get(
                produto_id
            )

            if produto is None:

                raise ValueError(
                    f"Produto {produto_id} "
                    "não encontrado."
                )

            # ----------------------------------------------
            # Verificar produto ativo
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
            # Preço atual do produto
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
            # Calcular subtotal do item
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
            # Criar item da venda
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
            
            db.session.add(
                venda_item
            )

            # ----------------------------------------------
            # Acumular subtotal
            # ----------------------------------------------

            subtotal_venda += (
                subtotal_item
            )

        # --------------------------------------------------
        # 5. Calcular total
        # --------------------------------------------------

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

        # --------------------------------------------------
        # 6. Atualizar venda
        # --------------------------------------------------

        venda.subtotal = (
            subtotal_venda
        )

        venda.total = (
            total_venda
        )

        # --------------------------------------------------
        # 7. Baixar estoque
        # --------------------------------------------------

        for item_data in itens:

            produto_id = item_data.produto_id

            quantidade = Decimal(
                str(item_data.quantidade)
            )

            produto = Produto.query.get(
                produto_id
            )

            if produto is None:
                raise ValueError(
                    f"Produto {produto_id} não encontrado."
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
        # --------------------------------------------------
        # 8. Concluir venda
        # --------------------------------------------------

        venda.status = "CONCLUIDA"

        # --------------------------------------------------
        # 9. Commit único
        # --------------------------------------------------

        db.session.commit()

        return venda

    except Exception:

        # ----------------------------------------------
        # Rollback de TODA a operação
        # ----------------------------------------------

        db.session.rollback()

        raise

def cancelar_venda(
    venda_id,
    usuario_id
):
    """
    Cancela uma venda concluída e realiza
    o estorno dos produtos no estoque.

    O cancelamento não exclui a venda.

    Para cada item que controla estoque,
    é criada uma movimentação:

        DEVOLUCAO_CLIENTE

    Toda a operação utiliza uma única transação.
    """

    try:

        # --------------------------------------------------
        # 1. Buscar venda
        # --------------------------------------------------

        venda = Venda.query.get(
            venda_id
        )

        if venda is None:

            raise ValueError(
                "Venda não encontrada."
            )

        # --------------------------------------------------
        # 2. Verificar status
        # --------------------------------------------------

        if venda.status == "CANCELADA":

            raise ValueError(
                "A venda já está cancelada."
            )

        if venda.status != "CONCLUIDA":

            raise ValueError(
                "Somente vendas concluídas podem ser canceladas."
            )

        # --------------------------------------------------
        # 3. Verificar se existem itens
        # --------------------------------------------------

        if not venda.itens:

            raise ValueError(
                "A venda não possui itens para estornar."
            )

        # --------------------------------------------------
        # 4. Estornar estoque
        # --------------------------------------------------

        for item in venda.itens:

            # ----------------------------------------------
            # Produto pode ter sido excluído?
            # ----------------------------------------------

            if item.produto_id is None:

                # Como o produto_id é nullable=False,
                # normalmente isso não acontecerá.
                raise ValueError(
                    f"O item #{item.id} da venda "
                    "não possui produto associado."
                )

            produto = Produto.query.get(
                item.produto_id
            )

            if produto is None:

                raise ValueError(
                    f"O produto do item #{item.id} "
                    "não foi encontrado."
                )

            # ----------------------------------------------
            # Somente produtos que controlam estoque
            # ----------------------------------------------

            if not produto.controla_estoque:

                continue

            # ----------------------------------------------
            # Criar movimentação de estorno
            # ----------------------------------------------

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

        # --------------------------------------------------
        # 5. Alterar status da venda
        # --------------------------------------------------

        venda.status = "CANCELADA"

        # --------------------------------------------------
        # 6. Commit único
        # --------------------------------------------------

        db.session.commit()

        return venda

    except Exception:

        # --------------------------------------------------
        # Rollback completo
        # --------------------------------------------------

        db.session.rollback()

        raise