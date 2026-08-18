import {
    useEffect,
    useState
} from "react";

import {
    buscarVenda
} from "../services/vendaService";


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


function textoStatus(status) {

    if (status === "CONCLUIDA") {
        return "Concluída";
    }

    if (status === "ABERTA") {
        return "Aberta";
    }

    if (status === "CANCELADA") {
        return "Cancelada";
    }

    return status || "-";
}


function classeStatus(status) {

    if (status === "CONCLUIDA") {
        return "badge bg-success";
    }

    if (status === "ABERTA") {
        return "badge bg-warning text-dark";
    }

    if (status === "CANCELADA") {
        return "badge bg-danger";
    }

    return "badge bg-secondary";
}


export default function VendaDetalhes({

    vendaId,

    onFechar

}) {

    const [
        venda,
        setVenda
    ] = useState(null);


    const [
        carregando,
        setCarregando
    ] = useState(true);


    const [
        erro,
        setErro
    ] = useState("");


    /*
    ============================================================
    CARREGAR VENDA
    ============================================================
    */

    useEffect(() => {

        async function carregarVenda() {

            try {

                setCarregando(true);
                setErro("");

                const resposta =
                    await buscarVenda(
                        vendaId
                    );

                setVenda(
                    resposta?.dados || null
                );

            } catch (error) {

                console.error(
                    "ERRO AO BUSCAR VENDA:",
                    error
                );

                setErro(
                    error.message
                );

            } finally {

                setCarregando(false);

            }

        }


        if (vendaId) {

            carregarVenda();

        }

    }, [vendaId]);


    return (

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
                    modal-dialog-scrollable
                "
                role="document"
            >

                <div className="modal-content">


                    {/* ==================================================
                        CABEÇALHO
                    ================================================== */}

                    <div className="modal-header">

                        <h5 className="modal-title">

                            Detalhes da venda #{vendaId}

                        </h5>


                        <button
                            type="button"
                            className="btn-close"
                            onClick={onFechar}
                            disabled={carregando}
                        />

                    </div>


                    {/* ==================================================
                        CORPO
                    ================================================== */}

                    <div className="modal-body">

                        {carregando ? (

                            <div
                                className="
                                    d-flex
                                    justify-content-center
                                    align-items-center
                                    gap-2
                                    py-5
                                "
                            >

                                <div
                                    className="
                                        spinner-border
                                    "
                                    role="status"
                                />

                                <span>
                                    Carregando detalhes da venda...
                                </span>

                            </div>

                        ) : erro ? (

                            <div
                                className="
                                    alert
                                    alert-danger
                                "
                            >

                                {erro}

                            </div>

                        ) : !venda ? (

                            <div
                                className="
                                    alert
                                    alert-warning
                                "
                            >

                                Venda não encontrada.

                            </div>

                        ) : (

                            <>

                                {/* ==================================================
                                    INFORMAÇÕES DA VENDA
                                ================================================== */}

                                <div className="row g-3 mb-4">

                                    <div className="col-md-4">

                                        <div className="text-muted small">
                                            Venda
                                        </div>

                                        <strong>
                                            #{venda.id}
                                        </strong>

                                    </div>


                                    <div className="col-md-4">

                                        <div className="text-muted small">
                                            Data
                                        </div>

                                        <strong>
                                            {formatarData(
                                                venda.data_venda
                                            )}
                                        </strong>

                                    </div>


                                    <div className="col-md-4">

                                        <div className="text-muted small">
                                            Status
                                        </div>

                                        <span
                                            className={
                                                classeStatus(
                                                    venda.status
                                                )
                                            }
                                        >
                                            {textoStatus(
                                                venda.status
                                            )}
                                        </span>

                                    </div>

                                </div>


                                {/* ==================================================
                                    CLIENTE
                                ================================================== */}

                                <div
                                    className="
                                        card
                                        border
                                        mb-4
                                    "
                                >

                                    <div className="card-body">

                                        <h6 className="card-title">
                                            Cliente
                                        </h6>

                                        <div>

                                            {venda.cliente
                                                ? (
                                                    <>
                                                        <strong>
                                                            {
                                                                venda.cliente.nome
                                                            }
                                                        </strong>

                                                        {venda.cliente.id && (

                                                            <div className="text-muted">

                                                                ID:{" "}
                                                                {
                                                                    venda.cliente.id
                                                                }

                                                            </div>

                                                        )}

                                                    </>
                                                )
                                                : venda.cliente_id
                                                    ? (
                                                        <>
                                                            Cliente #{venda.cliente_id}
                                                        </>
                                                    )
                                                    : (
                                                        <span className="text-muted">
                                                            Venda sem cliente informado.
                                                        </span>
                                                    )
                                            }

                                        </div>

                                    </div>

                                </div>


                                {/* ==================================================
                                    ITENS
                                ================================================== */}

                                <h6 className="mb-3">

                                    Itens vendidos

                                </h6>


                                {(!venda.itens ||
                                    venda.itens.length === 0) ? (

                                    <div
                                        className="
                                            alert
                                            alert-light
                                            border
                                        "
                                    >

                                        Nenhum item encontrado
                                        nesta venda.

                                    </div>

                                ) : (

                                    <div className="table-responsive">

                                        <table
                                            className="
                                                table
                                                table-sm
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
                                                        Quantidade
                                                    </th>

                                                    <th>
                                                        Preço unitário
                                                    </th>

                                                    <th>
                                                        Subtotal
                                                    </th>

                                                </tr>

                                            </thead>


                                            <tbody>

                                                {venda.itens.map(
                                                    (item, index) => (

                                                        <tr
                                                            key={
                                                                item.id ||
                                                                index
                                                            }
                                                        >

                                                            <td>

                                                                {
                                                                    item.produto?.nome ||
                                                                    item.produto_nome ||
                                                                    `Produto #${item.produto_id}`
                                                                }

                                                                {(item.produto?.codigo_interno ||
                                                                    item.codigo_interno) && (

                                                                    <div
                                                                        className="
                                                                            text-muted
                                                                            small
                                                                        "
                                                                    >

                                                                        Código:{" "}

                                                                        {
                                                                            item.produto?.codigo_interno ||
                                                                            item.codigo_interno
                                                                        }

                                                                    </div>

                                                                )}

                                                            </td>


                                                            <td>

                                                                {
                                                                    item.quantidade
                                                                }

                                                            </td>


                                                            <td>

                                                                {moeda(
                                                                    item.preco_unitario
                                                                )}

                                                            </td>


                                                            <td>

                                                                <strong>

                                                                    {moeda(
                                                                        item.subtotal
                                                                    )}

                                                                </strong>

                                                            </td>

                                                        </tr>

                                                    )
                                                )}

                                            </tbody>

                                        </table>

                                    </div>

                                )}


                                {/* ==================================================
                                    RESUMO FINANCEIRO
                                ================================================== */}

                                <div
                                    className="
                                        border-top
                                        mt-4
                                        pt-3
                                    "
                                >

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
                                                    d-flex
                                                    justify-content-between
                                                    mb-2
                                                "
                                            >

                                                <span>
                                                    Subtotal
                                                </span>

                                                <strong>
                                                    {moeda(
                                                        venda.subtotal
                                                    )}
                                                </strong>

                                            </div>


                                            <div
                                                className="
                                                    d-flex
                                                    justify-content-between
                                                    mb-2
                                                "
                                            >

                                                <span>
                                                    Desconto
                                                </span>

                                                <strong>
                                                    {moeda(
                                                        venda.desconto
                                                    )}
                                                </strong>

                                            </div>


                                            <div
                                                className="
                                                    d-flex
                                                    justify-content-between
                                                    fs-4
                                                "
                                            >

                                                <span>
                                                    Total
                                                </span>

                                                <strong>
                                                    {moeda(
                                                        venda.total
                                                    )}
                                                </strong>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            </>

                        )}

                    </div>


                    {/* ==================================================
                        RODAPÉ
                    ================================================== */}

                    <div className="modal-footer">

                        <button
                            type="button"
                            className="
                                btn
                                btn-secondary
                            "
                            onClick={onFechar}
                        >

                            Fechar

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

}