import { api } from "./api";

export async function obterResumo() {
    return api.get(
        "/dashboard/resumo"
    );
}

export async function obterResumoEstoque() {
    return api.get(
        "/dashboard/estoque"
    );
}

export async function obterProdutosMaisVendidos(
    limite = 5
) {
    return api.get(
        `/dashboard/produtos-mais-vendidos?limite=${limite}`
    );
}

export async function obterVendasPeriodo(
    dataInicio,
    dataFim
) {
    return api.get(
        `/dashboard/vendas-periodo?data_inicio=${dataInicio}&data_fim=${dataFim}`
    );
}