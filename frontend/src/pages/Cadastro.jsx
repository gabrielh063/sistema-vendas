import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registrar } from "../services/authService";


export default function Cadastro() {

    const navigate = useNavigate();

    const [empresa, setEmpresa] = useState("");
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");

    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);


    async function handleSubmit(event) {

        event.preventDefault();

        setErro("");


        if (senha !== confirmarSenha) {

            setErro(
                "As senhas não coincidem."
            );

            return;
        }


        if (senha.length < 6) {

            setErro(
                "A senha deve possuir pelo menos 6 caracteres."
            );

            return;
        }


        setCarregando(true);


        try {

            await registrar(
                empresa,
                nome,
                email,
                senha
            );

            navigate("/dashboard");

        } catch (error) {

            console.error(error);

            setErro(
                error.message ||
                "Não foi possível criar a conta."
            );

        } finally {

            setCarregando(false);

        }
    }


    return (

        <div
            className="
                min-vh-100
                d-flex
                align-items-center
                justify-content-center
                bg-light
            "
        >

            <div
                className="card shadow-sm"
                style={{
                    width: "450px"
                }}
            >

                <div className="card-body p-4">

                    <h2 className="text-center mb-2">

                        Criar sua conta

                    </h2>


                    <p
                        className="
                            text-center
                            text-muted
                            mb-4
                        "
                    >

                        Cadastre sua empresa para começar

                    </p>


                    {erro && (

                        <div
                            className="
                                alert
                                alert-danger
                            "
                        >

                            {erro}

                        </div>

                    )}


                    <form
                        onSubmit={handleSubmit}
                    >

                        <div className="mb-3">

                            <label className="form-label">

                                Empresa / Loja

                            </label>

                            <input
                                type="text"
                                className="form-control"
                                value={empresa}
                                onChange={(e) =>
                                    setEmpresa(
                                        e.target.value
                                    )
                                }
                                placeholder="Nome da empresa"
                                maxLength={150}
                                required
                            />

                        </div>


                        <div className="mb-3">

                            <label className="form-label">

                                Seu nome

                            </label>

                            <input
                                type="text"
                                className="form-control"
                                value={nome}
                                onChange={(e) =>
                                    setNome(
                                        e.target.value
                                    )
                                }
                                placeholder="Nome do responsável"
                                maxLength={150}
                                required
                            />

                        </div>


                        <div className="mb-3">

                            <label className="form-label">

                                E-mail

                            </label>

                            <input
                                type="email"
                                className="form-control"
                                value={email}
                                onChange={(e) =>
                                    setEmail(
                                        e.target.value
                                    )
                                }
                                placeholder="seu@email.com"
                                required
                            />

                        </div>


                        <div className="mb-3">

                            <label className="form-label">

                                Senha

                            </label>

                            <input
                                type="password"
                                className="form-control"
                                value={senha}
                                onChange={(e) =>
                                    setSenha(
                                        e.target.value
                                    )
                                }
                                placeholder="Mínimo 6 caracteres"
                                minLength={6}
                                required
                            />

                        </div>


                        <div className="mb-4">

                            <label className="form-label">

                                Confirmar senha

                            </label>

                            <input
                                type="password"
                                className="form-control"
                                value={confirmarSenha}
                                onChange={(e) =>
                                    setConfirmarSenha(
                                        e.target.value
                                    )
                                }
                                placeholder="Digite a senha novamente"
                                minLength={6}
                                required
                            />

                        </div>


                        <button
                            type="submit"
                            className="
                                btn
                                btn-primary
                                w-100
                            "
                            disabled={carregando}
                        >

                            {carregando
                                ? "Criando conta..."
                                : "Criar minha conta"
                            }

                        </button>

                    </form>


                    <div className="text-center mt-3">

                        <span className="text-muted">

                            Já possui uma conta?

                        </span>

                        {" "}

                        <button
                            type="button"
                            className="
                                btn
                                btn-link
                                p-0
                            "
                            onClick={() =>
                                navigate("/login")
                            }
                        >

                            Entrar

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

}