import { api } from "./api";


/*
============================================================
LISTAR PRODUTOS
============================================================
*/

export async function listarProdutos(
    busca = "",
    ativo = "true"
) {

    /*
    --------------------------------------------------------
    COMPATIBILIDADE COM OBJETO
    --------------------------------------------------------

    Permite chamadas como:

    listarProdutos()

    listarProdutos("mouse")

    listarProdutos("mouse", "true")

    listarProdutos({
        busca: "mouse",
        ativo: "true"
    })
    */

    if (
        typeof busca === "object" &&
        busca !== null
    ) {

        ativo = busca.ativo ?? "true";

        busca = busca.busca ?? "";

    }


    /*
    --------------------------------------------------------
    GARANTIR STRING
    --------------------------------------------------------
    */

    busca = String(
        busca ?? ""
    );


    /*
    --------------------------------------------------------
    PARÂMETROS
    --------------------------------------------------------
    */

    const params =
        new URLSearchParams();


    /*
    --------------------------------------------------------
    BUSCA
    --------------------------------------------------------
    */

    if (
        busca.trim()
    ) {

        params.append(
            "busca",
            busca.trim()
        );

    }


    /*
    --------------------------------------------------------
    STATUS
    --------------------------------------------------------
    */

    if (
        ativo !== null &&
        ativo !== undefined &&
        ativo !== ""
    ) {

        params.append(
            "ativo",
            String(ativo)
        );

    }


    /*
    --------------------------------------------------------
    REQUISIÇÃO
    --------------------------------------------------------
    */

    return api.get(
        `/produtos/?${params.toString()}`
    );
}


/*
============================================================
BUSCAR PRODUTO
============================================================
*/

export async function buscarProduto(
    produtoId
) {

    return api.get(
        `/produtos/${produtoId}`
    );
}


/*
============================================================
CRIAR PRODUTO
============================================================
*/

export async function criarProduto(
    dados
) {

    return api.post(
        "/produtos/",
        dados
    );
}


/*
============================================================
ATUALIZAR PRODUTO
============================================================
*/

export async function atualizarProduto(
    produtoId,
    dados
) {

    return api.put(
        `/produtos/${produtoId}`,
        dados
    );
}


/*
============================================================
DESATIVAR PRODUTO
============================================================
*/

export async function desativarProduto(
    produtoId
) {

    return api.delete(
        `/produtos/${produtoId}`
    );
}


/*
============================================================
EXCLUIR DEFINITIVAMENTE
============================================================
*/

export async function excluirProdutoDefinitivamente(
    produtoId
) {

    return api.delete(
        `/produtos/${produtoId}/definitivo`
    );
}


/*
============================================================
ATIVAR PRODUTO
============================================================
*/

export async function ativarProduto(
    produtoId
) {

    return api.put(
        `/produtos/${produtoId}/ativar`,
        {}
    );
}