const API_URL = "/api/categorias";


function getHeaders() {
    const token = localStorage.getItem("access_token");

    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };
}


async function processarResposta(response) {

    const texto = await response.text();

    if (!texto) {
        if (!response.ok) {
            throw new Error(
                `Erro HTTP ${response.status}`
            );
        }

        return null;
    }

    let data;

    try {
        data = JSON.parse(texto);
    } catch {
        console.error(
            "Resposta não é JSON:",
            texto
        );

        throw new Error(
            `O servidor retornou uma resposta inválida (HTTP ${response.status}).`
        );
    }

    if (!response.ok) {
        throw new Error(
            data.mensagem ||
            data.message ||
            `Erro HTTP ${response.status}`
        );
    }

    return data;
}


export async function listarCategorias() {

    const response = await fetch(
        `${API_URL}/`,
        {
            method: "GET",
            headers: getHeaders()
        }
    );

    return processarResposta(response);
}


export async function criarCategoria(categoria) {

    const response = await fetch(
        `${API_URL}/`,
        {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(categoria)
        }
    );

    return processarResposta(response);
}


export async function atualizarCategoria(
    categoriaId,
    categoria
) {

    if (!categoriaId) {
        throw new Error(
            "ID da categoria não informado."
        );
    }

    const response = await fetch(
        `${API_URL}/${categoriaId}`,
        {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify(categoria)
        }
    );

    return processarResposta(response);
}


export async function desativarCategoria(
    categoriaId
) {

    if (!categoriaId) {
        throw new Error(
            "ID da categoria não informado."
        );
    }

    const response = await fetch(
        `${API_URL}/${categoriaId}`,
        {
            method: "DELETE",
            headers: getHeaders()
        }
    );

    return processarResposta(response);
}