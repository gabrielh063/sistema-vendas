import {
    useEffect,
    useState
} from "react";

import {
    listarVendas,
    criarVenda
} from "../services/vendaService";

import VendaForm from "./VendaForm";
import VendaDetalhes from "./VendaDetalhes";

/*
============================================================
FUNÇÕES AUXILIARES
============================================================
*/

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


function formatarData(data) {

    if (!data) {
        return "-";
    }

    return new Date(
        data
    ).toLocaleString(
        "pt-BR"
    );
}


/*
============================================================
COMPONENTE
============================================================
*/

export default function Vendas() {

    /*
    ========================================================
    ESTADOS
    ========================================================
    */

    const [
        vendas,
        setVendas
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
        pagina,
        setPagina
    ] = useState(1);


    const [
        paginacao,
        setPaginacao
    ] = useState(null);


    const [
        mostrarFormulario,
        setMostrarFormulario
    ] = useState(false);


    const [
        salvando,
        setSalvando
    ] = useState(false);

    const [
        vendaSelecionada,
        setVendaSelecionada
    ] = useState(null);

    /*
    ========================================================
    ABRIR NOVA VENDA
    ========================================================
    */

    function abrirNovaVenda() {

        setErro("");

        setMensagemSucesso("");

        setMostrarFormulario(
            true
        );

    }

    function abrirDetalhesVenda(vendaId) {

        setErro("");

        setVendaSelecionada(
            vendaId
        );
    }


    function fecharDetalhesVenda() {

        setVendaSelecionada(
            null
        );
    }

    /*
    ========================================================
    FECHAR FORMULÁRIO
    ========================================================
    */

    function fecharFormulario() {

        if (salvando) {
            return;
        }

        setMostrarFormulario(
            false
        );

    }


    /*
    ========================================================
    CARREGAR VENDAS
    ========================================================
    */

    async function carregarVendas(
        novaPagina = pagina
    ) {

        try {

            setCarregando(
                true
            );

            setErro("");


            const resposta =
                await listarVendas({
                    page: novaPagina,
                    per_page: 20
                });


            setVendas(
                resposta?.dados?.vendas || []
            );


            setPaginacao(
                resposta?.dados?.paginacao || null
            );


            setPagina(
                novaPagina
            );


        } catch (error) {

            console.error(
                error
            );

            setErro(
                error.message ||
                "Erro ao carregar vendas."
            );

        } finally {

            setCarregando(
                false
            );

        }

    }


    /*
    ========================================================
    SALVAR VENDA
    ========================================================
    */

    async function handleSalvarVenda(
        dados
    ) {

        try {

            setSalvando(
                true
            );

            setErro("");

            setMensagemSucesso("");


            /*
            ------------------------------------------------
            ENVIAR VENDA PARA API
            ------------------------------------------------
            */

            await criarVenda(
                dados
            );


            /*
            ------------------------------------------------
            SUCESSO
            ------------------------------------------------
            */

            setMensagemSucesso(
                "Venda realizada com sucesso."
            );


            /*
            ------------------------------------------------
            FECHAR MODAL
            ------------------------------------------------
            */

            setMostrarFormulario(
                false
            );


            /*
            ------------------------------------------------
            RECARREGAR LISTA
            ------------------------------------------------
            */

            await carregarVendas(
                1
            );


        } catch (error) {

            console.error(
                error
            );

            setErro(
                error.message ||
                "Erro ao realizar venda."
            );

        } finally {

            setSalvando(
                false
            );

        }

    }


    /*
    ========================================================
    CARREGAMENTO INICIAL
    ========================================================
    */

    useEffect(() => {

        carregarVendas(
            1
        );

    }, []);


    /*
    ========================================================
    INTERFACE
    ========================================================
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
                        Vendas
                    </h1>

                    <p className="text-muted mb-0">
                        Gestão de vendas.
                    </p>

                </div>


                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={
                        abrirNovaVenda
                    }
                >
                    + Nova venda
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
                            setMensagemSucesso("")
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
                TABELA DE VENDAS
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
                        CARREGANDO
                    ================================================== */}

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
                                Carregando vendas...
                            </span>

                        </div>

                    ) : (

                        /* ==================================================
                           TABELA
                        ================================================== */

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
                                            Data
                                        </th>

                                        <th>
                                            Cliente
                                        </th>

                                        <th>
                                            Subtotal
                                        </th>

                                        <th>
                                            Desconto
                                        </th>

                                        <th>
                                            Total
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

                                    {vendas.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="8"
                                                className="
                                                    text-center
                                                    text-muted
                                                    py-4
                                                "
                                            >

                                                Nenhuma venda
                                                encontrada.

                                            </td>

                                        </tr>

                                    ) : (

                                        vendas.map(
                                            (venda) => (

                                                <tr
                                                    key={
                                                        venda.id
                                                    }
                                                >

                                                    {/* ID */}

                                                    <td>

                                                        #
                                                        {venda.id}

                                                    </td>


                                                    {/* DATA */}

                                                    <td>

                                                        {formatarData(
                                                            venda.data_venda
                                                        )}

                                                    </td>


                                                    {/* CLIENTE */}

                                                    <td>

                                                        {
                                                            venda.cliente_id
                                                            ?? "-"
                                                        }

                                                    </td>


                                                    {/* SUBTOTAL */}

                                                    <td>

                                                        {moeda(
                                                            venda.subtotal
                                                        )}

                                                    </td>


                                                    {/* DESCONTO */}

                                                    <td>

                                                        {moeda(
                                                            venda.desconto
                                                        )}

                                                    </td>


                                                    {/* TOTAL */}

                                                    <td>

                                                        <strong>

                                                            {moeda(
                                                                venda.total
                                                            )}

                                                        </strong>

                                                    </td>


                                                    {/* STATUS */}

                                                    <td>

                                                        {venda.status ===
                                                            "CONCLUIDA" && (

                                                            <span
                                                                className="
                                                                    badge
                                                                    bg-success
                                                                "
                                                            >
                                                                Concluída
                                                            </span>

                                                        )}


                                                        {venda.status ===
                                                            "ABERTA" && (

                                                            <span
                                                                className="
                                                                    badge
                                                                    bg-warning
                                                                    text-dark
                                                                "
                                                            >
                                                                Aberta
                                                            </span>

                                                        )}


                                                        {venda.status ===
                                                            "CANCELADA" && (

                                                            <span
                                                                className="
                                                                    badge
                                                                    bg-danger
                                                                "
                                                            >
                                                                Cancelada
                                                            </span>

                                                        )}

                                                    </td>


                                                    {/* AÇÕES */}

                                                    <td>

                                                        <button
                                                            type="button"
                                                            className="
                                                                btn
                                                                btn-sm
                                                                btn-outline-primary
                                                            "
                                                            onClick={() =>
                                                                abrirDetalhesVenda(
                                                                    venda.id
                                                                )
                                                            }
                                                        >
                                                            Detalhes
                                                        </button>

                                                    </td>

                                                </tr>

                                            )
                                        )

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>


            {/* ==================================================
                PAGINAÇÃO
            ================================================== */}

            {paginacao && (

                <div
                    className="
                        d-flex
                        justify-content-between
                        align-items-center
                        mt-3
                    "
                >

                    <span className="text-muted">

                        Página{" "}
                        {paginacao.pagina}
                        {" "}de{" "}
                        {paginacao.total_paginas}

                    </span>


                    <div className="d-flex gap-2">


                        {/* ANTERIOR */}

                        <button
                            type="button"
                            className="
                                btn
                                btn-outline-secondary
                            "
                            disabled={
                                !paginacao.tem_anterior
                            }
                            onClick={() =>
                                carregarVendas(
                                    pagina - 1
                                )
                            }
                        >

                            Anterior

                        </button>


                        {/* PRÓXIMA */}

                        <button
                            type="button"
                            className="
                                btn
                                btn-outline-secondary
                            "
                            disabled={
                                !paginacao.tem_proxima
                            }
                            onClick={() =>
                                carregarVendas(
                                    pagina + 1
                                )
                            }
                        >

                            Próxima

                        </button>

                    </div>

                </div>

            )}

            {/* ==================================================
                MODAL - DETALHES DA VENDA
            ================================================== */}

            {vendaSelecionada && (

                <VendaDetalhes

                    vendaId={
                        vendaSelecionada
                    }

                    onFechar={
                        fecharDetalhesVenda
                    }

                />

            )}


            {/* ==================================================
                MODAL - NOVA VENDA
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
                            modal-xl
                            modal-dialog-centered
                            modal-dialog-scrollable
                        "
                        role="document"
                    >

                        <div className="modal-content">


                            {/* ==================================================
                                CABEÇALHO DO MODAL
                            ================================================== */}

                            <div className="modal-header">

                                <h5 className="modal-title">
                                    Nova venda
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


                            {/* ==================================================
                                CORPO DO MODAL
                            ================================================== */}

                            <div className="modal-body">

                                <VendaForm

                                    onSalvar={
                                        handleSalvarVenda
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