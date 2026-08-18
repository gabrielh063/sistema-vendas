import { useEffect, useState } from "react";

import {
    obterResumo,
    obterResumoEstoque,
    obterProdutosMaisVendidos
} from "../services/dashboardService";


function moeda(valor) {
    return Number(valor || 0).toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );
}


export default function Dashboard() {

    const [resumo, setResumo] = useState(null);

    const [estoque, setEstoque] = useState(null);

    const [produtos, setProdutos] = useState([]);

    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState("");


    useEffect(() => {

        async function carregarDashboard() {

            try {

                setCarregando(true);

                const [
                    resumoResponse,
                    estoqueResponse,
                    produtosResponse
                ] = await Promise.all([
                    obterResumo(),
                    obterResumoEstoque(),
                    obterProdutosMaisVendidos(5)
                ]);

                setResumo(
                    resumoResponse.dados
                );

                setEstoque(
                    estoqueResponse.dados
                );

                setProdutos(
                    produtosResponse.dados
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

        carregarDashboard();

    }, []);


    if (carregando) {

        return (
            <div className="container-fluid p-4">

                <div className="d-flex align-items-center gap-2">

                    <div
                        className="spinner-border"
                        role="status"
                    />

                    <span>
                        Carregando dashboard...
                    </span>

                </div>

            </div>
        );
    }


    if (erro) {

        return (
            <div className="container-fluid p-4">

                <div className="alert alert-danger">

                    Não foi possível carregar
                    o dashboard.

                    <div className="mt-2">
                        {erro}
                    </div>

                </div>

            </div>
        );
    }


    return (

        <div className="container-fluid p-4">

            <div className="mb-4">

                <h1 className="mb-1">
                    Dashboard
                </h1>

                <p className="text-muted mb-0">
                    Visão geral do seu negócio
                </p>

            </div>


            {/* Indicadores de vendas */}

            <div className="row g-4 mb-4">

                <div className="col-md-6 col-xl-3">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <small className="text-muted">
                                Faturamento
                            </small>

                            <h3 className="mt-2 mb-0">
                                {moeda(
                                    resumo?.faturamento
                                )}
                            </h3>

                        </div>

                    </div>

                </div>


                <div className="col-md-6 col-xl-3">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <small className="text-muted">
                                Vendas concluídas
                            </small>

                            <h3 className="mt-2 mb-0">
                                {resumo?.quantidade_vendas ?? 0}
                            </h3>

                        </div>

                    </div>

                </div>


                <div className="col-md-6 col-xl-3">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <small className="text-muted">
                                Ticket médio
                            </small>

                            <h3 className="mt-2 mb-0">
                                {moeda(
                                    resumo?.ticket_medio
                                )}
                            </h3>

                        </div>

                    </div>

                </div>


                <div className="col-md-6 col-xl-3">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <small className="text-muted">
                                Descontos
                            </small>

                            <h3 className="mt-2 mb-0">
                                {moeda(
                                    resumo?.descontos
                                )}
                            </h3>

                        </div>

                    </div>

                </div>

            </div>


            {/* Indicadores de estoque */}

            <div className="row g-4 mb-4">

                <div className="col-md-6 col-xl-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body">

                            <small className="text-muted">
                                Produtos ativos
                            </small>

                            <h3 className="mt-2">
                                {
                                    estoque?.quantidade_produtos
                                    ?? 0
                                }
                            </h3>

                        </div>

                    </div>

                </div>


                <div className="col-md-6 col-xl-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body">

                            <small className="text-muted">
                                Produtos sem estoque
                            </small>

                            <h3 className="mt-2 text-danger">
                                {
                                    estoque?.produtos_sem_estoque
                                    ?? 0
                                }
                            </h3>

                        </div>

                    </div>

                </div>


                <div className="col-md-6 col-xl-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body">

                            <small className="text-muted">
                                Valor do estoque
                            </small>

                            <h3 className="mt-2">
                                {moeda(
                                    estoque?.valor_total_estoque
                                )}
                            </h3>

                        </div>

                    </div>

                </div>

            </div>


            {/* Produtos mais vendidos */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <h5 className="mb-4">
                        Produtos mais vendidos
                    </h5>


                    {produtos.length === 0 ? (

                        <p className="text-muted">
                            Nenhuma venda encontrada.
                        </p>

                    ) : (

                        <div className="table-responsive">

                            <table className="table align-middle">

                                <thead>

                                    <tr>

                                        <th>
                                            Produto
                                        </th>

                                        <th>
                                            Quantidade
                                        </th>

                                        <th>
                                            Faturamento
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {produtos.map(
                                        (produto) => (

                                            <tr
                                                key={
                                                    produto.produto_id
                                                }
                                            >

                                                <td>
                                                    {
                                                        produto.produto
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        produto.quantidade_vendida
                                                    }
                                                </td>

                                                <td>
                                                    {moeda(
                                                        produto.faturamento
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