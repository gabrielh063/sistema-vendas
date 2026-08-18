import { api } from "./api";


/*
============================================================
CONSULTAR ESTOQUE
============================================================
*/

export async function consultarEstoque(
    produtoId
) {

    const resposta =
        await api.get(
            `/api/estoque/${produtoId}`
        );

    return resposta.data;
}