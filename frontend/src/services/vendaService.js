import { api } from "./api";


export async function criarVenda(dados) {

    return api.post(
        "/vendas/",
        dados
    );
}


export async function buscarVenda(vendaId) {

    const resposta =
        await api.get(
            `/vendas/${vendaId}`
        );

    return resposta;
}

export async function consultarEstoque(
    produtoId
) {

    const resposta = await api.get(
        `/estoque/${produtoId}`
    );

    return resposta.data;
}

export async function cancelarVenda(vendaId) {

    return api.put(
        `/vendas/${vendaId}/cancelar`
    );

}

export async function listarVendas({
    page = 1,
    per_page = 20,
    status = "",
    cliente_id = "",
    data_inicio = "",
    data_fim = ""
} = {}) {

    const params = new URLSearchParams();

    params.append(
        "page",
        page
    );

    params.append(
        "per_page",
        per_page
    );

    if (status) {

        params.append(
            "status",
            status
        );
    }

    if (cliente_id) {

        params.append(
            "cliente_id",
            cliente_id
        );
    }

    if (data_inicio) {

        params.append(
            "data_inicio",
            data_inicio
        );
    }

    if (data_fim) {

        params.append(
            "data_fim",
            data_fim
        );
    }

    return api.get(
        `/vendas/?${params.toString()}`
    );
}
