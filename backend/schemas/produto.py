from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class ProdutoCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    categoria_id: Optional[int] = None

    codigo_barras: Optional[str] = Field(
        default=None,
        max_length=50
    )

    codigo_interno: Optional[str] = Field(
        default=None,
        max_length=50
    )

    nome: str = Field(
        min_length=1,
        max_length=150
    )

    descricao: Optional[str] = None

    tipo: str = Field(
        default="PRODUTO"
    )

    preco_custo: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    preco_venda: Decimal = Field(
        default=Decimal("0.00"),
        ge=0
    )

    estoque_minimo: Decimal = Field(
        default=Decimal("0.000"),
        ge=0
    )

    controla_estoque: bool = True

    ativo: bool = True
    
class ProdutoUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    categoria_id: Optional[int] = None

    codigo_barras: Optional[str] = Field(
        default=None,
        max_length=50
    )

    codigo_interno: Optional[str] = Field(
        default=None,
        max_length=50
    )

    nome: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=150
    )

    descricao: Optional[str] = None

    tipo: Optional[str] = None

    preco_custo: Optional[Decimal] = Field(
        default=None,
        ge=0
    )

    preco_venda: Optional[Decimal] = Field(
        default=None,
        ge=0
    )

    estoque_minimo: Optional[Decimal] = Field(
        default=None,
        ge=0
    )

    controla_estoque: Optional[bool] = None

    ativo: Optional[bool] = None