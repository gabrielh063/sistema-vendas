import {
    useEffect,
    useState
} from "react";

import {
    listarEstoque,
    criarMovimentacao
} from "../services/estoqueService";


function moeda(valor) {

    return Number(
        valor || 0
    ).toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );

}


function formatarQuantidade(valor) {

    return Number(
        valor || 0
    ).toLocaleString(
        "pt-BR",
        {
            minimumFractionDigits: 0,
            maximumFractionDigits: 3
        }
    );

}


function situacaoEstoque(produto) {

    if (!produto.controla_estoque) {

        return {
            texto: "Não controlado",
            classe: "bg-secondary"
        };

    }


    const quantidade =
        Number(
            produto.quantidade_atual || 0
        );


    if (quantidade <= 0) {

        return {
            texto: "Sem estoque",
            classe: "bg-danger"
        };

    }


    return {
        texto: "Em estoque",
        classe: "bg-success"
    };

}


export default function Estoque() {

    const [
        produtos,
        setProdutos
    ] = useState([]);


    const [
        carregando,
        setCarregando
    ] = useState(true);


    const [
        erro,
        setErro
    ] = useState("");


    const [
        mensagemSucesso,
        setMensagemSucesso
    ] = useState("");


    const [
        busca,
        setBusca
    ] = useState("");


    const [
        filtroAtivo,
        setFiltroAtivo
    ] = useState("true");


    const [
        pagina,
        setPagina
    ] = useState(1);


    const [
        paginacao,
        setPaginacao
    ] = useState(null);


    const [
        mostrarModal,
        setMostrarModal
    ] = useState(false);


    const [
        produtoSelecionado,
        setProdutoSelecionado
    ] = useState(null);


    const [
        salvando,
        setSalvando
    ] = useState(false);


    const [
        tipoMovimentacao,
        setTipoMovimentacao
    ] = useState("ENTRADA");


    const [
        quantidade,
        setQuantidade
    ] = useState("");


    const [
        observacao,
        setObservacao
    ] = useState("");


    /*
    ============================================================
    CARREGAR ESTOQUE
    ============================================================
    */

    async function carregarEstoque() {

        try {

            setCarregando(true);

            setErro("");


            const resposta =
                await listarEstoque(
                    busca,
                    filtroAtivo,
                    pagina,
                    20
                );


            setProdutos(
                resposta?.dados?.produtos || []
            );


            setPaginacao(
                resposta?.dados?.paginacao || null
            );


        } catch (error) {

            console.error(error);

            setErro(
                error.message
            );

        } finally {

            setCarregando(false);

        }

    }


    /*
    ============================================================
    CARREGAMENTO INICIAL
    ============================================================
    */

    useEffect(() => {

        carregarEstoque();

    }, [
        pagina,
        filtroAtivo
    ]);


    /*
    ============================================================
    PESQUISAR
    ============================================================
    */

    function pesquisar() {

        setPagina(1);

        carregarEstoque();

    }


    /*
    ============================================================
    ABRIR MODAL
    ============================================================
    */

    function abrirMovimentacao(produto) {

        setProdutoSelecionado(
            produto
        );


        setTipoMovimentacao(
            "ENTRADA"
        );


        setQuantidade("");

        setObservacao("");

        setErro("");

        setMensagemSucesso("");

        setMostrarModal(true);

    }


    /*
    ============================================================
    FECHAR MODAL
    ============================================================
    */

    function fecharModal() {

        if (salvando) {

            return;

        }


        setMostrarModal(false);

        setProdutoSelecionado(null);

    }


    /*
    ============================================================
    REALIZAR MOVIMENTAÇÃO
    ============================================================
    */

    async function handleMovimentacao(event) {

        event.preventDefault();


        if (!produtoSelecionado) {

            return;

        }


        if (
            !quantidade ||
            Number(quantidade) <= 0
        ) {

            setErro(
                "Informe uma quantidade válida."
            );

            return;

        }


        try {

            setSalvando(true);

            setErro("");


            await criarMovimentacao({

                produto_id:
                    produtoSelecionado.produto_id,

                tipo:
                    tipoMovimentacao,

                quantidade:
                    Number(quantidade),

                origem:
                    "MANUAL",

                observacao:
                    observacao.trim() || null

            });


            setMostrarModal(false);

            setProdutoSelecionado(null);

            setMensagemSucesso(
                "Movimentação realizada com sucesso."
            );


            await carregarEstoque();


        } catch (error) {

            console.error(error);

            setErro(
                error.message
            );

        } finally {

            setSalvando(false);

        }

    }


    /*
    ============================================================
    TELA
    ============================================================
    */

    return (

        <div className="container-fluid p-4">

            {/* ==================================================
                CABEÇALHO
            ================================================== */}

            <div className="mb-4">

                <h1 className="mb-1">
                    Estoque
                </h1>

                <p className="text-muted mb-0">
                    Controle e movimentação de estoque.
                </p>

            </div>


            {/* ==================================================
                SUCESSO
            ================================================== */}

            {mensagemSucesso && (

                <div className="alert alert-success">

                    {mensagemSucesso}

                    <button
                        type="button"
                        className="btn-close float-end"
                        onClick={() =>
                            setMensagemSucesso("")
                        }
                    />

                </div>

            )}


            {/* ==================================================
                ERRO
            ================================================== */}

            {erro && (

                <div className="alert alert-danger">

                    {erro}

                </div>

            )}


            {/* ==================================================
                CARD
            ================================================== */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">


                    {/* ==================================================
                        FILTROS
                    ================================================== */}

                    <div className="row g-3 mb-4">

                        <div className="col-md-8">

                            <label className="form-label">

                                Pesquisar produto

                            </label>


                            <div className="input-group">

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Nome, código interno ou código de barras..."
                                    value={busca}
                                    onChange={(event) =>
                                        setBusca(
                                            event.target.value
                                        )
                                    }
                                    onKeyDown={(event) => {

                                        if (
                                            event.key === "Enter"
                                        ) {

                                            pesquisar();

                                        }

                                    }}
                                />


                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={pesquisar}
                                >

                                    Pesquisar

                                </button>

                            </div>

                        </div>


                        <div className="col-md-4">

                            <label className="form-label">

                                Status

                            </label>


                            <select
                                className="form-select"
                                value={filtroAtivo}
                                onChange={(event) => {

                                    setFiltroAtivo(
                                        event.target.value
                                    );

                                    setPagina(1);

                                }}
                            >

                                <option value="true">
                                    Ativos
                                </option>

                                <option value="false">
                                    Inativos
                                </option>

                                <option value="all">
                                    Todos
                                </option>

                            </select>

                        </div>

                    </div>


                    {/* ==================================================
                        CARREGANDO
                    ================================================== */}

                    {carregando ? (

                        <div className="d-flex align-items-center gap-2">

                            <div
                                className="spinner-border"
                                role="status"
                            />

                            <span>
                                Carregando estoque...
                            </span>

                        </div>

                    ) : (

                        <>

                            {/* ==================================================
                                TABELA
                            ================================================== */}

                            <div className="table-responsive">

                                <table className="table table-hover align-middle">

                                    <thead>

                                        <tr>

                                            <th>
                                                ID
                                            </th>

                                            <th>
                                                Produto
                                            </th>

                                            <th>
                                                Código
                                            </th>

                                            <th>
                                                Estoque atual
                                            </th>

                                            <th>
                                                Preço custo
                                            </th>

                                            <th>
                                                Preço venda
                                            </th>

                                            <th>
                                                Situação
                                            </th>

                                            <th>
                                                Ações
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {produtos.length === 0 ? (

                                            <tr>

                                                <td
                                                    colSpan="8"
                                                    className="text-center text-muted py-4"
                                                >

                                                    Nenhum produto encontrado.

                                                </td>

                                            </tr>

                                        ) : (

                                            produtos.map(
                                                (produto) => {

                                                    const situacao =
                                                        situacaoEstoque(
                                                            produto
                                                        );


                                                    return (

                                                        <tr
                                                            key={
                                                                produto.produto_id
                                                            }
                                                        >

                                                            <td>

                                                                {
                                                                    produto.produto_id
                                                                }

                                                            </td>


                                                            <td>

                                                                <strong>
                                                                    {
                                                                        produto.nome
                                                                    }
                                                                </strong>

                                                            </td>


                                                            <td>

                                                                {
                                                                    produto.codigo_interno ||
                                                                    "-"
                                                                }

                                                            </td>


                                                            <td>

                                                                {produto.controla_estoque ? (

                                                                    <strong>

                                                                        {
                                                                            formatarQuantidade(
                                                                                produto.quantidade_atual
                                                                            )
                                                                        }

                                                                    </strong>

                                                                ) : (

                                                                    <span className="text-muted">
                                                                        -
                                                                    </span>

                                                                )}

                                                            </td>


                                                            <td>

                                                                {
                                                                    moeda(
                                                                        produto.preco_custo
                                                                    )
                                                                }

                                                            </td>


                                                            <td>

                                                                {
                                                                    moeda(
                                                                        produto.preco_venda
                                                                    )
                                                                }

                                                            </td>


                                                            <td>

                                                                <span
                                                                    className={
                                                                        `badge ${situacao.classe}`
                                                                    }
                                                                >

                                                                    {
                                                                        situacao.texto
                                                                    }

                                                                </span>

                                                            </td>


                                                            <td>

                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-primary"
                                                                    disabled={
                                                                        !produto.controla_estoque
                                                                    }
                                                                    onClick={() =>
                                                                        abrirMovimentacao(
                                                                            produto
                                                                        )
                                                                    }
                                                                >

                                                                    Movimentar

                                                                </button>

                                                            </td>

                                                        </tr>

                                                    );

                                                }
                                            )

                                        )}

                                    </tbody>

                                </table>

                            </div>


                            {/* ==================================================
                                PAGINAÇÃO
                            ================================================== */}

                            {paginacao && paginacao.total_paginas > 1 && (

                                <div className="d-flex justify-content-between align-items-center mt-3">

                                    <span className="text-muted">

                                        Página{" "}
                                        {paginacao.pagina}
                                        {" "}de{" "}
                                        {paginacao.total_paginas}

                                    </span>


                                    <div className="d-flex gap-2">

                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary btn-sm"
                                            disabled={
                                                !paginacao.tem_anterior
                                            }
                                            onClick={() =>
                                                setPagina(
                                                    pagina - 1
                                                )
                                            }
                                        >

                                            Anterior

                                        </button>


                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary btn-sm"
                                            disabled={
                                                !paginacao.tem_proxima
                                            }
                                            onClick={() =>
                                                setPagina(
                                                    pagina + 1
                                                )
                                            }
                                        >

                                            Próxima

                                        </button>

                                    </div>

                                </div>

                            )}

                        </>

                    )}

                </div>

            </div>


            {/* ==================================================
                MODAL DE MOVIMENTAÇÃO
            ================================================== */}

            {mostrarModal && (

                <div
                    className="modal d-block"
                    tabIndex="-1"
                    style={{
                        backgroundColor:
                            "rgba(0, 0, 0, 0.5)"
                    }}
                >

                    <div
                        className="modal-dialog modal-dialog-centered"
                    >

                        <div className="modal-content">


                            <div className="modal-header">

                                <h5 className="modal-title">

                                    Movimentar estoque

                                </h5>


                                <button
                                    type="button"
                                    className="btn-close"
                                    disabled={salvando}
                                    onClick={fecharModal}
                                />

                            </div>


                            <form
                                onSubmit={
                                    handleMovimentacao
                                }
                            >

                                <div className="modal-body">

                                    {/* PRODUTO */}

                                    <div className="mb-3">

                                        <label className="form-label">
                                            Produto
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            value={
                                                produtoSelecionado?.nome ||
                                                ""
                                            }
                                            disabled
                                        />

                                    </div>


                                    {/* ESTOQUE ATUAL */}

                                    <div className="mb-3">

                                        <label className="form-label">
                                            Estoque atual
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            value={
                                                formatarQuantidade(
                                                    produtoSelecionado?.quantidade_atual
                                                )
                                            }
                                            disabled
                                        />

                                    </div>


                                    {/* TIPO */}

                                    <div className="mb-3">

                                        <label className="form-label">
                                            Tipo de movimentação
                                        </label>


                                        <select
                                            className="form-select"
                                            value={
                                                tipoMovimentacao
                                            }
                                            onChange={(event) =>
                                                setTipoMovimentacao(
                                                    event.target.value
                                                )
                                            }
                                        >

                                            <option value="ENTRADA">
                                                Entrada
                                            </option>

                                            <option value="AJUSTE_POSITIVO">
                                                Ajuste positivo
                                            </option>

                                            <option value="AJUSTE_NEGATIVO">
                                                Ajuste negativo
                                            </option>

                                            <option value="DEVOLUCAO_CLIENTE">
                                                Devolução do cliente
                                            </option>

                                            <option value="DEVOLUCAO_FORNECEDOR">
                                                Devolução ao fornecedor
                                            </option>

                                        </select>

                                    </div>


                                    {/* QUANTIDADE */}

                                    <div className="mb-3">

                                        <label className="form-label">
                                            Quantidade
                                        </label>

                                        <input
                                            type="number"
                                            className="form-control"
                                            min="0.001"
                                            step="0.001"
                                            value={quantidade}
                                            onChange={(event) =>
                                                setQuantidade(
                                                    event.target.value
                                                )
                                            }
                                            required
                                        />

                                    </div>


                                    {/* OBSERVAÇÃO */}

                                    <div className="mb-3">

                                        <label className="form-label">
                                            Observação
                                        </label>

                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            value={observacao}
                                            onChange={(event) =>
                                                setObservacao(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Observação opcional..."
                                        />

                                    </div>

                                </div>


                                <div className="modal-footer">

                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        disabled={salvando}
                                        onClick={fecharModal}
                                    >

                                        Cancelar

                                    </button>


                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={salvando}
                                    >

                                        {salvando
                                            ? "Salvando..."
                                            : "Confirmar movimentação"
                                        }

                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}