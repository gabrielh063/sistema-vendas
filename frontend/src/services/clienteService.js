import { api } from "./api";


/**
 * ============================================================
 * LISTAR CLIENTES
 * ============================================================
 */

export async function listarClientes() {

    return api.get(
        "/clientes/"
    );

}


/**
 * ============================================================
 * BUSCAR CLIENTE
 * ============================================================
 */

export async function buscarCliente(
    clienteId
) {

    return api.get(
        `/clientes/${clienteId}`
    );

}


/**
 * ============================================================
 * CRIAR CLIENTE
 * ============================================================
 */

export async function criarCliente(
    dados
) {

    return api.post(
        "/clientes/",
        dados
    );

}


/**
 * ============================================================
 * ATUALIZAR CLIENTE
 * ============================================================
 */

export async function atualizarCliente(
    clienteId,
    dados
) {

    return api.put(
        `/clientes/${clienteId}`,
        dados
    );

}


/**
 * ============================================================
 * DESATIVAR CLIENTE
 * ============================================================
 */

export async function desativarCliente(
    clienteId
) {

    return api.delete(
        `/clientes/${clienteId}`
    );

}