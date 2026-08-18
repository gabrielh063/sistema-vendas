import { api } from "./api";

export async function listarCategorias() {
    return api.get("/categorias/");
}

export async function buscarCategoria(id) {
    return api.get(`/categorias/${id}`);
}