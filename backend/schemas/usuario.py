from pydantic import BaseModel, ConfigDict, Field


class UsuarioCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    perfil_id: int = Field(
        gt=0
    )

    nome: str = Field(
        min_length=2,
        max_length=150
    )

    email: str = Field(
        min_length=5,
        max_length=150
    )

    senha: str = Field(
        min_length=8,
        max_length=128
    )


class RegistroSaaS(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    empresa: str = Field(
        min_length=2,
        max_length=150
    )

    nome: str = Field(
        min_length=2,
        max_length=150
    )

    email: str = Field(
        min_length=5,
        max_length=150
    )

    senha: str = Field(
        min_length=8,
        max_length=128
    )


class LoginRequest(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    email: str = Field(
        min_length=5,
        max_length=150
    )

    senha: str = Field(
        min_length=1,
        max_length=128
    )