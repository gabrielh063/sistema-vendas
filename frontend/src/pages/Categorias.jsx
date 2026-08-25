import { useEffect, useState } from "react";

import CategoriaForm from "./CategoriaForm";

import {
    listarCategorias,
    criarCategoria,
    atualizarCategoria,
    desativarCategoria
} from "../services/categoriaService";


export default function Categorias() {

    const [categorias, setCategorias] = useState([]);

    const [categoriaSelecionada, setCategoriaSelecionada] =
        useState(null);

    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState("");


    async function carregarCategorias() {

        try {

            setCarregando(true);
            setErro("");

            const resposta = await listarCategorias();

            /*
             * O backend retorna:
             *
             * {
             *     sucesso: true,
             *     mensagem: "...",
             *     dados: [...]
             * }
             */

            setCategorias(
                resposta.dados || []
            );

        } catch (error) {

            console.error(error);

            setErro(
                error.message ||
                "Não foi possível carregar as categorias."
            );

        } finally {

            setCarregando(false);

        }
    }


    useEffect(() => {

        carregarCategorias();

    }, []);


    async function handleSalvar(dados) {

        try {

            setErro("");

            /*
             * Se existe categoriaSelecionada,
             * estamos editando.
             */
            if (categoriaSelecionada) {

                await atualizarCategoria(
                    categoriaSelecionada.id,
                    dados
                );

            } else {

                /*
                 * Caso contrário,
                 * estamos criando uma nova categoria.
                 */
                await criarCategoria(dados);

            }

            /*
             * Depois de salvar,
             * atualizamos a lista.
             */
            await carregarCategorias();

            /*
             * Sai do modo de edição.
             */
            setCategoriaSelecionada(null);

        } catch (error) {

            console.error(error);

            throw error;
        }
    }


    function handleEditar(categoria) {

        /*
         * Aqui preservamos o objeto inteiro,
         * principalmente o ID.
         */
        setCategoriaSelecionada(categoria);
    }


    function handleCancelar() {

        setCategoriaSelecionada(null);
    }


    async function handleDesativar(categoria) {

        const confirmar = window.confirm(
            `Deseja desativar a categoria "${categoria.nome}"?`
        );

        if (!confirmar) {
            return;
        }

        try {

            setErro("");

            await desativarCategoria(
                categoria.id
            );

            await carregarCategorias();

            /*
             * Se a categoria que estava sendo
             * editada foi desativada, saímos
             * do modo de edição.
             */
            if (
                categoriaSelecionada &&
                categoriaSelecionada.id === categoria.id
            ) {

                setCategoriaSelecionada(null);
            }

        } catch (error) {

            console.error(error);

            setErro(
                error.message ||
                "Não foi possível desativar a categoria."
            );
        }
    }


    return (
        <div className="container-fluid p-4">

            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>

                    <h2 className="mb-1">
                        Categorias
                    </h2>

                    <p className="text-muted mb-0">
                        Gerencie as categorias da sua loja.
                    </p>

                </div>

            </div>


            {erro && (

                <div className="alert alert-danger">

                    {erro}

                </div>

            )}


            <CategoriaForm
                categoria={categoriaSelecionada}
                onSalvar={handleSalvar}
                onCancelar={handleCancelar}
            />


            <div className="card">

                <div className="card-header">

                    <strong>
                        Categorias cadastradas
                    </strong>

                </div>


                <div className="card-body p-0">

                    {carregando ? (

                        <div className="p-4 text-center">

                            <div
                                className="spinner-border"
                                role="status"
                            >
                                <span className="visually-hidden">
                                    Carregando...
                                </span>
                            </div>

                        </div>

                    ) : categorias.length === 0 ? (

                        <div className="p-4 text-center text-muted">

                            Nenhuma categoria cadastrada.

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover mb-0">

                                <thead>

                                    <tr>

                                        <th>
                                            ID
                                        </th>

                                        <th>
                                            Nome
                                        </th>

                                        <th>
                                            Descrição
                                        </th>

                                        <th>
                                            Status
                                        </th>

                                        <th className="text-end">
                                            Ações
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {categorias.map(
                                        (categoria) => (

                                            <tr
                                                key={categoria.id}
                                            >

                                                <td>
                                                    {categoria.id}
                                                </td>

                                                <td>
                                                    <strong>
                                                        {categoria.nome}
                                                    </strong>
                                                </td>

                                                <td>
                                                    {categoria.descricao ||
                                                        "-"}
                                                </td>

                                                <td>

                                                    {categoria.ativo ? (

                                                        <span className="badge bg-success">
                                                            Ativa
                                                        </span>

                                                    ) : (

                                                        <span className="badge bg-secondary">
                                                            Inativa
                                                        </span>

                                                    )}

                                                </td>

                                                <td className="text-end">

                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary me-2"
                                                        onClick={() =>
                                                            handleEditar(
                                                                categoria
                                                            )
                                                        }
                                                    >
                                                        Editar
                                                    </button>


                                                    {categoria.ativo && (

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() =>
                                                                handleDesativar(
                                                                    categoria
                                                                )
                                                            }
                                                        >
                                                            Desativar
                                                        </button>

                                                    )}

                                                </td>

                                            </tr>

                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}