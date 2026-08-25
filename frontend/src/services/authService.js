import { api } from "./api";


export async function login(email, senha) {

    const resposta = await api.post(
        "/auth/login",
        {
            email,
            senha
        }
    );

    const token =
        resposta?.dados?.access_token ||
        resposta?.access_token;

    if (!token) {
        throw new Error(
            "Token não foi retornado pela API."
        );
    }

    localStorage.setItem(
        "access_token",
        token
    );

    return resposta;
}


export async function registrar(
    empresa,
    nome,
    email,
    senha
) {

    const resposta = await api.post(
        "/auth/register",
        {
            empresa,
            nome,
            email,
            senha
        }
    );

    const token =
        resposta?.dados?.access_token ||
        resposta?.access_token;

    if (!token) {
        throw new Error(
            "Token não foi retornado pela API."
        );
    }

    localStorage.setItem(
        "access_token",
        token
    );

    return resposta;
}


export function logout() {

    localStorage.removeItem(
        "access_token"
    );

    window.location.href =
        "/login";
}


export function isAuthenticated() {

    return Boolean(
        localStorage.getItem(
            "access_token"
        )
    );
} 