import {
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    login
} from "../services/authService";


export default function Login() {

    const navigate =
        useNavigate();

    const [
        email,
        setEmail
    ] = useState("");

    const [
        senha,
        setSenha
    ] = useState("");

    const [
        erro,
        setErro
    ] = useState("");

    const [
        carregando,
        setCarregando
    ] = useState(false);


    async function handleSubmit(
        event
    ) {

        event.preventDefault();

        setErro("");

        setCarregando(true);

        try {

            await login(
                email,
                senha
            );

            navigate(
                "/dashboard"
            );

        } catch (error) {

            setErro(
                error.message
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
                    width: "400px"
                }}
            >

                <div
                    className="card-body p-4"
                >

                    <h2
                        className="text-center mb-4"
                    >
                        Sistema de Gestão
                    </h2>


                    <p
                        className="
                            text-center
                            text-muted
                            mb-4
                        "
                    >
                        Acesse sua conta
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
                        onSubmit={
                            handleSubmit
                        }
                    >

                        <div
                            className="mb-3"
                        >

                            <label
                                className="
                                    form-label
                                "
                            >
                                E-mail
                            </label>

                            <input
                                type="email"
                                className="
                                    form-control
                                "
                                value={email}
                                onChange={(e) =>
                                    setEmail(
                                        e.target.value
                                    )
                                }
                                required
                            />

                        </div>


                        <div
                            className="mb-3"
                        >

                            <label
                                className="
                                    form-label
                                "
                            >
                                Senha
                            </label>

                            <input
                                type="password"
                                className="
                                    form-control
                                "
                                value={senha}
                                onChange={(e) =>
                                    setSenha(
                                        e.target.value
                                    )
                                }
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
                            disabled={
                                carregando
                            }
                        >

                            {carregando
                                ? "Entrando..."
                                : "Entrar"
                            }

                        </button>

                        <div className="text-center mt-3">

                            <span className="text-muted">
                                Ainda não possui uma conta?
                            </span>

                            {" "}

                            <button
                                type="button"
                                className="btn btn-link p-0"
                                onClick={() => navigate("/cadastro")}
                            >
                                Criar minha conta
                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>
    );
}