from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class VendaItemCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    produto_id: int = Field(
        gt=0
    )

    quantidade: Decimal = Field(
        gt=0
    )

    desconto: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )


class VendaCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    cliente_id: Optional[int] = Field(
        default=None,
        gt=0
    )

    desconto: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    observacoes: Optional[str] = None

    itens: list[VendaItemCreate] = Field(
        min_length=1
    )