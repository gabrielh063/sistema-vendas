import {
    useEffect,
    useState
} from "react";

import {
    buscarVenda,
    cancelarVenda
} from "../services/vendaService";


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


function quantidade(valor) {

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


function formatarData(data) {

    if (!data) {
        return "-";
    }


    const dataObj =
        new Date(data);


    if (
        Number.isNaN(
            dataObj.getTime()
        )
    ) {

        return data;

    }


    return dataObj.toLocaleString(
        "pt-BR"
    );

}


/*
============================================================
STATUS DA VENDA
============================================================
*/

function StatusVenda({
    status
}) {

    if (
        status === "CONCLUIDA"
    ) {

        return (

            <span className="badge bg-success">

                Concluída

            </span>

        );

    }


    if (
        status === "CANCELADA"
    ) {

        return (

            <span className="badge bg-danger">

                Cancelada

            </span>

        );

    }


    if (
        status === "ABERTA"
    ) {

        return (

            <span
                className="
                    badge
                    bg-warning
                    text-dark
                "
            >

                Aberta

            </span>

        );

    }


    return (

        <span className="badge bg-secondary">

            {status || "-"}

        </span>

    );

}


/*
============================================================
COMPONENTE
============================================================
*/

export default function VendaDetalhes({

    vendaId,

    onFechar

}) {


    /*
    ========================================================
    ESTADOS
    ========================================================
    */

    const [
        venda,
        setVenda
    ] = useState(null);


    const [
        carregando,
        setCarregando
    ] = useState(true);


    const [
        cancelando,
        setCancelando
    ] = useState(false);


    const [
        erro,
        setErro
    ] = useState("");


    const [
        mensagemSucesso,
        setMensagemSucesso
    ] = useState("");


    /*
    ============================================================
    CARREGAR VENDA
    ============================================================
    */

    async function carregarVenda() {

        try {

            setCarregando(true);

            setErro("");


            const resposta =
                await buscarVenda(
                    vendaId
                );


            console.log(
                "RESPOSTA DA VENDA:",
                resposta
            );


            const dados =
                resposta?.dados;


            console.log(
                "DADOS DA VENDA:",
                dados
            );


            if (!dados) {

                throw new Error(
                    "Os dados da venda não foram encontrados."
                );

            }


            setVenda(
                dados
            );

        } catch (error) {

            console.error(
                error
            );


            setErro(
                error.message ||
                "Não foi possível carregar a venda."
            );

        } finally {

            setCarregando(false);

        }

    }


    /*
    ============================================================
    CANCELAR VENDA
    ============================================================
    */

    async function handleCancelarVenda() {

        if (!venda) {

            return;

        }


        if (
            venda.status !==
            "CONCLUIDA"
        ) {

            return;

        }


        const confirmar =
            window.confirm(

                `Deseja realmente cancelar a venda #${venda.id}?\n\n` +

                `Os produtos desta venda serão devolvidos ao estoque.\n\n` +

                `Essa operação não poderá ser desfeita.`

            );


        if (!confirmar) {

            return;

        }


        try {

            setCancelando(
                true
            );

            setErro("");

            setMensagemSucesso("");


            const resposta =
                await cancelarVenda(
                    venda.id
                );


            console.log(
                "RESPOSTA CANCELAMENTO:",
                resposta
            );


            setMensagemSucesso(
                "Venda cancelada com sucesso. O estoque foi estornado."
            );


            /*
            ----------------------------------------------------
            RECARREGAR VENDA
            ----------------------------------------------------
            */

            await carregarVenda();

        } catch (error) {

            console.error(
                error
            );


            setErro(
                error.message ||
                "Não foi possível cancelar a venda."
            );

        } finally {

            setCancelando(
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

        if (!vendaId) {

            setVenda(null);

            setErro(
                "Venda não informada."
            );

            setCarregando(false);

            return;

        }


        carregarVenda();

    }, [vendaId]);


    /*
    ============================================================
    LOADING
    ============================================================
    */

    if (carregando) {

        return (

            <div
                className="
                    modal
                    d-block
                "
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
                        modal-dialog-centered
                    "
                    role="document"
                >

                    <div className="modal-content">

                        <div
                            className="
                                modal-body
                                p-4
                            "
                        >

                            <div
                                className="
                                    d-flex
                                    align-items-center
                                    justify-content-center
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

                                    Carregando detalhes
                                    da venda...

                                </span>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        );

    }


    /*
    ============================================================
    ERRO SEM VENDA
    ============================================================
    */

    if (!venda) {

        return (

            <div
                className="
                    modal
                    d-block
                "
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
                        modal-dialog-centered
                    "
                    role="document"
                >

                    <div className="modal-content">

                        <div className="modal-header">

                            <h5 className="modal-title">

                                Detalhes da venda

                            </h5>


                            <button
                                type="button"
                                className="btn-close"
                                onClick={
                                    onFechar
                                }
                            />

                        </div>


                        <div className="modal-body">

                            <div
                                className="
                                    alert
                                    alert-danger
                                    mb-0
                                "
                            >

                                {erro ||
                                    "Venda não encontrada."
                                }

                            </div>

                        </div>


                        <div className="modal-footer">

                            <button
                                type="button"
                                className="
                                    btn
                                    btn-secondary
                                "
                                onClick={
                                    onFechar
                                }
                            >

                                Fechar

                            </button>

                        </div>

                    </div>

                </div>

            </div>

        );

    }


    /*
    ============================================================
    INTERFACE
    ============================================================
    */

    return (

        <div
            className="
                modal
                d-block
            "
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
                        CABEÇALHO
                    ================================================== */}

                    <div className="modal-header">

                        <div>

                            <h5 className="modal-title mb-1">

                                Venda #{venda.id}

                            </h5>


                            <small className="text-muted">

                                Detalhes da venda

                            </small>

                        </div>


                        <div
                            className="
                                d-flex
                                align-items-center
                                gap-3
                            "
                        >

                            <StatusVenda
                                status={
                                    venda.status
                                }
                            />


                            <button
                                type="button"
                                className="btn-close"
                                onClick={
                                    onFechar
                                }
                                disabled={
                                    cancelando
                                }
                            />

                        </div>

                    </div>


                    {/* ==================================================
                        CORPO
                    ================================================== */}

                    <div className="modal-body">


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
                            INFORMAÇÕES DA VENDA
                        ================================================== */}

                        <div
                            className="
                                card
                                border-0
                                bg-light
                                mb-4
                            "
                        >

                            <div className="card-body">

                                <h6
                                    className="
                                        card-title
                                        mb-4
                                    "
                                >

                                    Informações da venda

                                </h6>


                                <div className="row g-4">


                                    {/* DATA */}

                                    <div className="col-md-3">

                                        <div
                                            className="
                                                text-muted
                                                small
                                            "
                                        >

                                            Data da venda

                                        </div>


                                        <div
                                            className="
                                                fw-semibold
                                            "
                                        >

                                            {formatarData(
                                                venda.data_venda
                                            )}

                                        </div>

                                    </div>


                                    {/* CLIENTE */}

                                    <div className="col-md-3">

                                        <div
                                            className="
                                                text-muted
                                                small
                                            "
                                        >

                                            Cliente

                                        </div>


                                        <div
                                            className="
                                                fw-semibold
                                            "
                                        >

                                            {venda.cliente_id

                                                ? `Cliente #${venda.cliente_id}`

                                                : "Consumidor não identificado"

                                            }

                                        </div>

                                    </div>


                                    {/* USUÁRIO */}

                                    <div className="col-md-3">

                                        <div
                                            className="
                                                text-muted
                                                small
                                            "
                                        >

                                            Usuário

                                        </div>


                                        <div
                                            className="
                                                fw-semibold
                                            "
                                        >

                                            {venda.usuario_id
                                                ? `#${venda.usuario_id}`
                                                : "-"
                                            }

                                        </div>

                                    </div>


                                    {/* STATUS */}

                                    <div className="col-md-3">

                                        <div
                                            className="
                                                text-muted
                                                small
                                            "
                                        >

                                            Status

                                        </div>


                                        <div>

                                            <StatusVenda
                                                status={
                                                    venda.status
                                                }
                                            />

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>


                        {/* ==================================================
                            ITENS
                        ================================================== */}

                        <div
                            className="
                                card
                                border-0
                                shadow-sm
                                mb-4
                            "
                        >

                            <div className="card-body">

                                <h6
                                    className="
                                        card-title
                                        mb-4
                                    "
                                >

                                    Itens da venda

                                </h6>


                                <div
                                    className="
                                        table-responsive
                                    "
                                >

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
                                                    Produto
                                                </th>

                                                <th>
                                                    Código
                                                </th>

                                                <th
                                                    className="
                                                        text-end
                                                    "
                                                >
                                                    Quantidade
                                                </th>

                                                <th
                                                    className="
                                                        text-end
                                                    "
                                                >
                                                    Preço unitário
                                                </th>

                                                <th
                                                    className="
                                                        text-end
                                                    "
                                                >
                                                    Desconto
                                                </th>

                                                <th
                                                    className="
                                                        text-end
                                                    "
                                                >
                                                    Subtotal
                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {venda.itens?.length > 0 ? (

                                                venda.itens.map(
                                                    (item) => (

                                                        <tr
                                                            key={
                                                                item.id
                                                            }
                                                        >

                                                            {/* PRODUTO */}

                                                            <td>

                                                                <div
                                                                    className="
                                                                        fw-semibold
                                                                    "
                                                                >

                                                                    {item.nome_produto ||

                                                                        `Produto #${item.produto_id}`

                                                                    }

                                                                </div>

                                                            </td>


                                                            {/* CÓDIGO */}

                                                            <td>

                                                                {item.codigo_interno ||

                                                                    item.codigo_barras ||

                                                                    "-"

                                                                }

                                                            </td>


                                                            {/* QUANTIDADE */}

                                                            <td
                                                                className="
                                                                    text-end
                                                                "
                                                            >

                                                                {quantidade(
                                                                    item.quantidade
                                                                )}

                                                            </td>


                                                            {/* PREÇO */}

                                                            <td
                                                                className="
                                                                    text-end
                                                                "
                                                            >

                                                                {moeda(
                                                                    item.preco_unitario
                                                                )}

                                                            </td>


                                                            {/* DESCONTO */}

                                                            <td
                                                                className="
                                                                    text-end
                                                                "
                                                            >

                                                                {moeda(
                                                                    item.desconto
                                                                )}

                                                            </td>


                                                            {/* SUBTOTAL */}

                                                            <td
                                                                className="
                                                                    text-end
                                                                    fw-semibold
                                                                "
                                                            >

                                                                {moeda(
                                                                    item.subtotal
                                                                )}

                                                            </td>

                                                        </tr>

                                                    )

                                                )

                                            ) : (

                                                <tr>

                                                    <td
                                                        colSpan="6"
                                                        className="
                                                            text-center
                                                            text-muted
                                                            py-4
                                                        "
                                                    >

                                                        Nenhum item
                                                        encontrado.

                                                    </td>

                                                </tr>

                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </div>

                        </div>


                        {/* ==================================================
                            RESUMO FINANCEIRO
                        ================================================== */}

                        <div
                            className="
                                row
                                justify-content-end
                            "
                        >

                            <div
                                className="
                                    col-md-5
                                "
                            >

                                <div
                                    className="
                                        card
                                        border-0
                                        shadow-sm
                                    "
                                >

                                    <div className="card-body">

                                        <h6
                                            className="
                                                card-title
                                                mb-4
                                            "
                                        >

                                            Resumo da venda

                                        </h6>


                                        <div
                                            className="
                                                d-flex
                                                justify-content-between
                                                mb-2
                                            "
                                        >

                                            <span>
                                                Subtotal
                                            </span>

                                            <span>

                                                {moeda(
                                                    venda.subtotal
                                                )}

                                            </span>

                                        </div>


                                        <div
                                            className="
                                                d-flex
                                                justify-content-between
                                                mb-3
                                            "
                                        >

                                            <span>
                                                Desconto
                                            </span>

                                            <span>

                                                {moeda(
                                                    venda.desconto
                                                )}

                                            </span>

                                        </div>


                                        <hr />


                                        <div
                                            className="
                                                d-flex
                                                justify-content-between
                                                align-items-center
                                            "
                                        >

                                            <span
                                                className="
                                                    fw-bold
                                                "
                                            >

                                                Total

                                            </span>


                                            <span
                                                className="
                                                    fw-bold
                                                    fs-4
                                                "
                                            >

                                                {moeda(
                                                    venda.total
                                                )}

                                            </span>

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>


                        {/* ==================================================
                            OBSERVAÇÕES
                        ================================================== */}

                        {venda.observacoes && (

                            <div
                                className="
                                    card
                                    border-0
                                    shadow-sm
                                    mt-4
                                "
                            >

                                <div className="card-body">

                                    <h6 className="card-title">

                                        Observações

                                    </h6>


                                    <p className="mb-0">

                                        {venda.observacoes}

                                    </p>

                                </div>

                            </div>

                        )}

                    </div>


                    {/* ==================================================
                        RODAPÉ
                    ================================================== */}

                    <div
                        className="
                            modal-footer
                            justify-content-between
                        "
                    >

                        <button
                            type="button"
                            className="
                                btn
                                btn-secondary
                            "
                            onClick={
                                onFechar
                            }
                            disabled={
                                cancelando
                            }
                        >

                            Fechar

                        </button>


                        <div>

                            {venda.status ===
                                "CONCLUIDA" && (

                                <button
                                    type="button"
                                    className="
                                        btn
                                        btn-danger
                                    "
                                    onClick={
                                        handleCancelarVenda
                                    }
                                    disabled={
                                        cancelando
                                    }
                                >

                                    {cancelando ? (

                                        <>

                                            <span
                                                className="
                                                    spinner-border
                                                    spinner-border-sm
                                                    me-2
                                                "
                                                role="status"
                                            />

                                            Cancelando...

                                        </>

                                    ) : (

                                        "Cancelar venda"

                                    )}

                                </button>

                            )}


                            {venda.status ===
                                "CANCELADA" && (

                                <span
                                    className="
                                        text-danger
                                        fw-semibold
                                    "
                                >

                                    Esta venda foi cancelada.

                                </span>

                            )}

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}