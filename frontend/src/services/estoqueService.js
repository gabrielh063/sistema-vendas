import { api } from "./api";


/*
============================================================
LISTAR ESTOQUE
============================================================
*/

export async function listarEstoque(
    busca = "",
    ativo = "true",
    page = 1,
    perPage = 20
) {

    const params = new URLSearchParams();

    params.append(
        "page",
        page
    );

    params.append(
        "per_page",
        perPage
    );


    if (busca.trim()) {

        params.append(
            "busca",
            busca.trim()
        );

    }


    if (
        ativo !== "all"
    ) {

        params.append(
            "ativo",
            ativo
        );

    }


    return api.get(
        `/estoque?${params.toString()}`
    );

}


/*
============================================================
CONSULTAR ESTOQUE DE UM PRODUTO
============================================================
*/

export async function consultarEstoque(
    produtoId
) {

    return api.get(
        `/estoque/${produtoId}`
    );

}


/*
============================================================
CRIAR MOVIMENTAÇÃO
============================================================
*/

export async function criarMovimentacao(
    dados
) {

    return api.post(
        "/estoque/movimentacao",
        dados
    );

}


/*
============================================================
LISTAR MOVIMENTAÇÕES
============================================================
*/

export async function listarMovimentacoes(
    produtoId = null,
    tipo = null,
    page = 1,
    perPage = 20
) {

    const params = new URLSearchParams();

    params.append(
        "page",
        page
    );

    params.append(
        "per_page",
        perPage
    );


    if (produtoId) {

        params.append(
            "produto_id",
            produtoId
        );

    }


    if (tipo) {

        params.append(
            "tipo",
            tipo
        );

    }


    return api.get(
        `/estoque/movimentacoes?${params.toString()}`
    );

}