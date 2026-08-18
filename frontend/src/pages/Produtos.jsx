import {
    useEffect,
    useState
} from "react";

import {
    listarProdutos,
    buscarProduto,
    criarProduto,
    atualizarProduto,
    desativarProduto,
    ativarProduto,
    excluirProdutoDefinitivamente
} from "../services/produtoService";

import ProdutoForm from "./ProdutoForm";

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


function situacaoEstoque(produto) {

    if (!produto.controla_estoque) {

        return {
            texto: "Não controlado",
            classe: "bg-secondary"
        };

    }


    const quantidade =
        Number(
            produto.quantidade_estoque || 0
        );


    const minimo =
        Number(
            produto.estoque_minimo || 0
        );


    if (quantidade <= 0) {

        return {
            texto: "Sem estoque",
            classe: "bg-danger"
        };

    }


    if (
        minimo > 0 &&
        quantidade <= minimo
    ) {

        return {
            texto: "Estoque baixo",
            classe: "bg-warning text-dark"
        };

    }


    return {
        texto: "Normal",
        classe: "bg-success"
    };

}

export default function Produtos() {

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
        mostrarFormulario,
        setMostrarFormulario
    ] = useState(false);


    const [
        produtoEditando,
        setProdutoEditando
    ] = useState(null);


    const [
        salvando,
        setSalvando
    ] = useState(false);

    const [
        busca,
        setBusca
    ] = useState("");


    const [
        filtroAtivo,
        setFiltroAtivo
    ] = useState("true");

    /*
    ============================================================
    CARREGAR PRODUTOS
    ============================================================
    */
    async function handleDesativar(produto) {

        const confirmar = window.confirm(
            `Deseja desativar o produto "${produto.nome}"?`
        );

        if (!confirmar) {
            return;
        }

        try {

            await desativarProduto(
                produto.id
            );

            await carregarProdutos();

        } catch (error) {

            console.error(error);

            alert(
                error.message
            );
        }
    }

    async function handleAtivar(produto) {

        try {

            await ativarProduto(
                produto.id
            );

            await carregarProdutos();

        } catch (error) {

            console.error(error);

            alert(
                error.message
            );
        }
    }   

    async function handleExcluirDefinitivamente(
        produto
    ) {

        const confirmar = window.confirm(
            `ATENÇÃO!\n\n` +
            `Deseja excluir definitivamente o produto "${produto.nome}"?\n\n` +
            `Essa operação não poderá ser desfeita.`
        );

        if (!confirmar) {
            return;
        }

        try {

            await excluirProdutoDefinitivamente(
                produto.id
            );

            await carregarProdutos();

        } catch (error) {

            console.error(error);

            alert(
                error.message
            );
        }
    }

    async function carregarProdutos() {

        try {

            setCarregando(
                true
            );

            setErro("");

            const resposta =
                await listarProdutos(
                    busca,
                    filtroAtivo
                );

            setProdutos(
                resposta?.dados || []
            );

        } catch (error) {

            console.error(
                error
            );

            setErro(
                error.message
            );

        } finally {

            setCarregando(
                false
            );

        }

    }


    /*
    ============================================================
    CARREGAMENTO INICIAL
    ============================================================
    */

    useEffect(() => {

        carregarProdutos();

    }, [filtroAtivo]);


    /*
    ============================================================
    NOVO PRODUTO
    ============================================================
    */

    function abrirNovoProduto() {

        setProdutoEditando(
            null
        );

        setErro("");

        setMensagemSucesso("");

        setMostrarFormulario(
            true
        );

    }


    /*
    ============================================================
    EDITAR PRODUTO
    ============================================================
    */

    async function handleEditarProduto(
        produtoId
    ) {

        try {

            setErro("");

            setMensagemSucesso("");

            const resposta =
                await buscarProduto(
                    produtoId
                );

            setProdutoEditando(
                resposta?.dados
            );

            setMostrarFormulario(
                true
            );

        } catch (error) {

            console.error(
                error
            );

            setErro(
                error.message
            );

        }

    }


    /*
    ============================================================
    SALVAR PRODUTO
    ============================================================
    */

    async function handleSalvarProduto(
        dados
    ) {

        try {

            setSalvando(
                true
            );

            setErro("");

            setMensagemSucesso("");


            /*
            ----------------------------------------------------
            EDIÇÃO
            ----------------------------------------------------
            */

            if (produtoEditando) {

                await atualizarProduto(

                    produtoEditando.id,

                    dados

                );

                setMensagemSucesso(
                    "Produto atualizado com sucesso."
                );

            }


            /*
            ----------------------------------------------------
            NOVO PRODUTO
            ----------------------------------------------------
            */

            else {

                await criarProduto(
                    dados
                );

                setMensagemSucesso(
                    "Produto criado com sucesso."
                );

            }


            setMostrarFormulario(
                false
            );

            setProdutoEditando(
                null
            );


            await carregarProdutos();

        } catch (error) {

            console.error(
                error
            );

            setErro(
                error.message
            );

        } finally {

            setSalvando(
                false
            );

        }

    }


    /*
    ============================================================
    FECHAR FORMULÁRIO
    ============================================================
    */

    function fecharFormulario() {

        if (salvando) {
            return;
        }

        setMostrarFormulario(
            false
        );

        setProdutoEditando(
            null
        );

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

            <div
                className="
                    d-flex
                    justify-content-between
                    align-items-center
                    mb-4
                "
            >

                <div>

                    <h1 className="mb-1">

                        Produtos

                    </h1>


                    <p className="text-muted mb-0">

                        Gestão de produtos.

                    </p>

                </div>


                <button

                    type="button"

                    className="btn btn-primary"

                    onClick={
                        abrirNovoProduto
                    }

                >

                    + Novo produto

                </button>

            </div>


            {/* ==================================================
                MENSAGEM DE SUCESSO
            ================================================== */}

            {mensagemSucesso && (

                <div
                    className="
                        alert
                        alert-success
                        alert-dismissible
                        fade
                        show
                    "
                    role="alert"
                >

                    {mensagemSucesso}


                    <button

                        type="button"

                        className="btn-close"

                        onClick={() =>
                            setMensagemSucesso(
                                ""
                            )
                        }

                    />

                </div>

            )}


            {/* ==================================================
                MENSAGEM DE ERRO
            ================================================== */}

            {erro && (

                <div
                    className="
                        alert
                        alert-danger
                    "
                    role="alert"
                >

                    {erro}

                </div>

            )}


            {/* ==================================================
                TABELA
            ================================================== */}

            <div
                className="
                    card
                    border-0
                    shadow-sm
                "
            >

                <div className="card-body">

                    {/* ==================================================
                        PESQUISA E FILTROS
                    ================================================== */}

                    <div className="row g-3 mb-4">

                        {/* PESQUISA */}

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
                                    onChange={(e) =>
                                        setBusca(
                                            e.target.value
                                        )
                                    }
                                    onKeyDown={(e) => {

                                        if (e.key === "Enter") {

                                            carregarProdutos();

                                        }

                                    }}
                                />

                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={
                                        carregarProdutos
                                    }
                                >
                                    Pesquisar
                                </button>

                            </div>

                        </div>


                        {/* FILTRO DE STATUS */}

                        <div className="col-md-4">

                            <label className="form-label">
                                Status
                            </label>

                            <select
                                className="form-select"
                                value={filtroAtivo}
                                onChange={(e) =>
                                    setFiltroAtivo(
                                        e.target.value
                                    )
                                }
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

                    {carregando ? (

                        <div
                            className="
                                d-flex
                                align-items-center
                                gap-2
                            "
                        >

                            <div
                                className="
                                    spinner-border
                                "
                                role="status"
                            />

                            <span>

                                Carregando
                                produtos...

                            </span>

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table
                                className="
                                    table
                                    table-hover
                                    align-middle
                                "
                            >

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
                                            Preço venda
                                        </th>

                                        <th>
                                            Estoque atual
                                        </th>

                                        <th>
                                            Estoque mínimo
                                        </th>

                                        <th>
                                            Situação
                                        </th>
                                        <th>
                                            Status
                                        </th>

                                        <th>
                                            Ações
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {produtos.map((produto) => (

                                        <tr key={produto.id}>

                                            {/* ID */}

                                            <td>
                                                {produto.id}
                                            </td>


                                            {/* Produto */}

                                            <td>
                                                {produto.nome}
                                            </td>


                                            {/* Código interno */}

                                            <td>
                                                {produto.codigo_interno || "-"}
                                            </td>


                                            {/* Preço */}

                                            <td>
                                                {moeda(produto.preco_venda)}
                                            </td>


                                            {/* Estoque */}

                                            <td>

                                                {produto.controla_estoque ? (

                                                    Number(
                                                        produto.quantidade_estoque || 0
                                                    ).toLocaleString(
                                                        "pt-BR",
                                                        {
                                                            minimumFractionDigits: 0,
                                                            maximumFractionDigits: 3
                                                        }
                                                    )

                                                ) : (

                                                    <span className="text-muted">
                                                        -
                                                    </span>

                                                )}

                                            </td>


                                            {/* ESTOQUE MÍNIMO */}

                                            <td>

                                                {produto.controla_estoque ? (

                                                    Number(
                                                        produto.estoque_minimo || 0
                                                    ).toLocaleString(
                                                        "pt-BR",
                                                        {
                                                            minimumFractionDigits: 0,
                                                            maximumFractionDigits: 3
                                                        }
                                                    )

                                                ) : (

                                                    <span className="text-muted">
                                                        -
                                                    </span>

                                                )}

                                            </td>


                                            {/* SITUAÇÃO */}

                                            <td>

                                                {(() => {

                                                    const situacao =
                                                        situacaoEstoque(
                                                            produto
                                                        );

                                                    return (

                                                        <span
                                                            className={
                                                                `badge ${situacao.classe}`
                                                            }
                                                        >
                                                            {
                                                                situacao.texto
                                                            }
                                                        </span>

                                                    );

                                                })()}

                                            </td>


                                            {/* Status */}

                                            <td>

                                                {produto.ativo ? (

                                                    <span className="badge bg-success">
                                                        Ativo
                                                    </span>

                                                ) : (

                                                    <span className="badge bg-secondary">
                                                        Inativo
                                                    </span>

                                                )}

                                            </td>


                                            {/* AÇÕES */}

                                            <td>

                                                <div className="d-flex gap-2">

                                                    {/* EDITAR */}

                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() =>
                                                            handleEditarProduto(
                                                                produto.id
                                                            )
                                                        }
                                                    >
                                                        Editar
                                                    </button>


                                                    {/* DESATIVAR */}

                                                    {produto.ativo && (

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-warning"
                                                            onClick={() =>
                                                                handleDesativar(
                                                                    produto
                                                                )
                                                            }
                                                        >
                                                            Desativar
                                                        </button>

                                                    )}


                                                    {/* ATIVAR */}

                                                    {!produto.ativo && (

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-success"
                                                            onClick={() =>
                                                                handleAtivar(
                                                                    produto
                                                                )
                                                            }
                                                        >
                                                            Ativar
                                                        </button>

                                                    )}


                                                    {/* EXCLUIR DEFINITIVAMENTE */}

                                                    {!produto.ativo && (

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() =>
                                                                handleExcluirDefinitivamente(
                                                                    produto
                                                                )
                                                            }
                                                        >
                                                            Excluir
                                                        </button>

                                                    )}

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>


            {/* ==================================================
                MODAL
            ================================================== */}

            {mostrarFormulario && (

                <div
                    className="modal d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{
                        backgroundColor:
                            "rgba(0, 0, 0, 0.5)"
                    }}
                >

                    <div
                        className="
                            modal-dialog
                            modal-lg
                            modal-dialog-centered
                        "
                        role="document"
                    >

                        <div className="modal-content">


                            {/* CABEÇALHO */}

                            <div className="modal-header">

                                <h5 className="modal-title">

                                    {produtoEditando

                                        ? "Editar produto"

                                        : "Novo produto"

                                    }

                                </h5>


                                <button

                                    type="button"

                                    className="btn-close"

                                    onClick={
                                        fecharFormulario
                                    }

                                    disabled={
                                        salvando
                                    }

                                />

                            </div>


                            {/* FORMULÁRIO */}

                            <div className="modal-body">

                                <ProdutoForm

                                    produto={
                                        produtoEditando
                                    }

                                    onSalvar={
                                        handleSalvarProduto
                                    }

                                    onCancelar={
                                        fecharFormulario
                                    }

                                    salvando={
                                        salvando
                                    }

                                />

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}