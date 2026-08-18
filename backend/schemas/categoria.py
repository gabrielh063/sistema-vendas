from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class CategoriaCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    nome: str = Field(
        min_length=1,
        max_length=100
    )

    descricao: Optional[str] = None

    ativo: bool = True


class CategoriaUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    nome: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    descricao: Optional[str] = None

    ativo: Optional[bool] = None