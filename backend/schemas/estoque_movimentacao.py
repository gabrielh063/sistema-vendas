from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


TipoMovimentacao = Literal[
    "ENTRADA",
    "SAIDA_VENDA",
    "SAIDA_OS",
    "DEVOLUCAO_CLIENTE",
    "DEVOLUCAO_FORNECEDOR",
    "AJUSTE_POSITIVO",
    "AJUSTE_NEGATIVO",
    "TRANSFERENCIA"
]


class EstoqueMovimentacaoCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    produto_id: int = Field(
        gt=0
    )

    tipo: TipoMovimentacao

    quantidade: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=3
    )

    origem: Optional[str] = Field(
        default=None,
        max_length=30
    )

    origem_id: Optional[int] = Field(
        default=None,
        gt=0
    )

    observacao: Optional[str] = None