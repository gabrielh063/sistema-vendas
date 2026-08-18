from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


class ClienteCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    nome: str = Field(
        min_length=2,
        max_length=150
    )

    tipo: Literal["PF", "PJ"] = "PF"

    documento: Optional[str] = Field(
        default=None,
        max_length=30
    )

    email: Optional[str] = Field(
        default=None,
        max_length=150
    )

    telefone: Optional[str] = Field(
        default=None,
        max_length=30
    )

    observacoes: Optional[str] = None


class ClienteUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    nome: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    tipo: Optional[Literal["PF", "PJ"]] = None

    documento: Optional[str] = Field(
        default=None,
        max_length=30
    )

    email: Optional[str] = Field(
        default=None,
        max_length=150
    )

    telefone: Optional[str] = Field(
        default=None,
        max_length=30
    )

    observacoes: Optional[str] = None

    ativo: Optional[bool] = None