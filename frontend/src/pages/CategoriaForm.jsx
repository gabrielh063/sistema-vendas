import { useEffect, useState } from "react";

export default function CategoriaForm({
    categoria,
    onSalvar,
    onCancelar
}) {
    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [ativo, setAtivo] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    const editando = Boolean(categoria);

    useEffect(() => {
        if (categoria) {
            setNome(categoria.nome || "");
            setDescricao(categoria.descricao || "");
            setAtivo(categoria.ativo ?? true);
        } else {
            setNome("");
            setDescricao("");
            setAtivo(true);
        }

        setErro("");
    }, [categoria]);

    async function handleSubmit(event) {
        event.preventDefault();

        if (!nome.trim()) {
            setErro("Informe o nome da categoria.");
            return;
        }

        try {
            setSalvando(true);
            setErro("");

            await onSalvar({
                nome: nome.trim(),
                descricao: descricao.trim() || null,
                ativo
            });

        } catch (error) {
            console.error(error);

            setErro(
                error.message ||
                "Não foi possível salvar a categoria."
            );
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="card mb-4">

            <div className="card-header">
                <strong>
                    {editando
                        ? "Editar categoria"
                        : "Nova categoria"
                    }
                </strong>
            </div>

            <div className="card-body">

                {erro && (
                    <div className="alert alert-danger">
                        {erro}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="row">

                        <div className="col-md-5 mb-3">

                            <label className="form-label">
                                Nome
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                value={nome}
                                onChange={(event) =>
                                    setNome(event.target.value)
                                }
                                maxLength={100}
                                placeholder="Ex.: Celulares"
                                required
                            />

                        </div>

                        <div className="col-md-5 mb-3">

                            <label className="form-label">
                                Descrição
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                value={descricao}
                                onChange={(event) =>
                                    setDescricao(event.target.value)
                                }
                                placeholder="Descrição da categoria"
                            />

                        </div>

                        <div className="col-md-2 mb-3">

                            <label className="form-label">
                                Status
                            </label>

                            <select
                                className="form-select"
                                value={ativo ? "true" : "false"}
                                onChange={(event) =>
                                    setAtivo(
                                        event.target.value === "true"
                                    )
                                }
                            >
                                <option value="true">
                                    Ativa
                                </option>

                                <option value="false">
                                    Inativa
                                </option>
                            </select>

                        </div>

                    </div>

                    <div className="d-flex gap-2">

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={salvando}
                        >
                            {salvando
                                ? "Salvando..."
                                : editando
                                    ? "Atualizar"
                                    : "Cadastrar"
                            }
                        </button>

                        {editando && (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onCancelar}
                                disabled={salvando}
                            >
                                Cancelar
                            </button>
                        )}

                    </div>

                </form>

            </div>

        </div>
    );
}