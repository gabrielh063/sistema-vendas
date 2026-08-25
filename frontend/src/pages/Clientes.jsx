import {
    useEffect,
    useState
} from "react";

import {
    listarClientes,
    buscarCliente,
    criarCliente,
    atualizarCliente,
    desativarCliente
} from "../services/clienteService";


export default function Clientes() {

    const [
        clientes,
        setClientes
    ] = useState([]);


    const [
        carregando,
        setCarregando
    ] = useState(true);


    const [
        erro,
        setErro
    ] = useState("");


    const [
        mensagemSucesso,
        setMensagemSucesso
    ] = useState("");


    const [
        busca,
        setBusca
    ] = useState("");


    const [
        mostrarFormulario,
        setMostrarFormulario
    ] = useState(false);


    const [
        clienteEditando,
        setClienteEditando
    ] = useState(null);


    const [
        salvando,
        setSalvando
    ] = useState(false);


    const [
        formulario,
        setFormulario
    ] = useState({

        nome: "",
        tipo: "PF",
        documento: "",
        email: "",
        telefone: "",
        observacoes: ""

    });


    /**
     * ============================================================
     * CARREGAR CLIENTES
     * ============================================================
     */

    async function carregarClientes() {

        try {

            setCarregando(true);

            setErro("");

            const resposta =
                await listarClientes();

            setClientes(
                resposta?.dados || []
            );

        } catch (error) {

            console.error(error);

            setErro(
                error.message
            );

        } finally {

            setCarregando(false);

        }

    }


    /**
     * ============================================================
     * CARREGAMENTO INICIAL
     * ============================================================
     */

    useEffect(() => {

        carregarClientes();

    }, []);


    /**
     * ============================================================
     * ABRIR NOVO CLIENTE
     * ============================================================
     */

    function abrirNovoCliente() {

        setClienteEditando(null);

        setFormulario({

            nome: "",
            tipo: "PF",
            documento: "",
            email: "",
            telefone: "",
            observacoes: ""

        });

        setErro("");

        setMensagemSucesso("");

        setMostrarFormulario(true);

    }


    /**
     * ============================================================
     * EDITAR CLIENTE
     * ============================================================
     */

    async function handleEditarCliente(
        clienteId
    ) {

        try {

            setErro("");

            setMensagemSucesso("");

            const resposta =
                await buscarCliente(
                    clienteId
                );

            const cliente =
                resposta?.dados;

            setClienteEditando(
                cliente
            );

            setFormulario({

                nome:
                    cliente?.nome || "",

                tipo:
                    cliente?.tipo || "PF",

                documento:
                    cliente?.documento || "",

                email:
                    cliente?.email || "",

                telefone:
                    cliente?.telefone || "",

                observacoes:
                    cliente?.observacoes || ""

            });

            setMostrarFormulario(true);

        } catch (error) {

            console.error(error);

            setErro(
                error.message
            );

        }

    }


    /**
     * ============================================================
     * ALTERAR CAMPO
     * ============================================================
     */

    function handleCampo(
        campo,
        valor
    ) {

        setFormulario(
            (estadoAnterior) => ({

                ...estadoAnterior,

                [campo]: valor

            })
        );

    }


    /**
     * ============================================================
     * SALVAR CLIENTE
     * ============================================================
     */

    async function handleSalvarCliente(
        event
    ) {

        event.preventDefault();

        try {

            setSalvando(true);

            setErro("");

            setMensagemSucesso("");


            const dados = {

                nome:
                    formulario.nome.trim(),

                tipo:
                    formulario.tipo,

                documento:
                    formulario.documento.trim() || null,

                email:
                    formulario.email.trim() || null,

                telefone:
                    formulario.telefone.trim() || null,

                observacoes:
                    formulario.observacoes.trim() || null

            };


            /**
             * ----------------------------------------------------
             * EDIÇÃO
             * ----------------------------------------------------
             */

            if (clienteEditando) {

                await atualizarCliente(

                    clienteEditando.id,

                    dados

                );

                setMensagemSucesso(
                    "Cliente atualizado com sucesso."
                );

            }


            /**
             * ----------------------------------------------------
             * NOVO CLIENTE
             * ----------------------------------------------------
             */

            else {

                await criarCliente(
                    dados
                );

                setMensagemSucesso(
                    "Cliente criado com sucesso."
                );

            }


            setMostrarFormulario(false);

            setClienteEditando(null);


            await carregarClientes();

        } catch (error) {

            console.error(error);

            setErro(
                error.message
            );

        } finally {

            setSalvando(false);

        }

    }


    /**
     * ============================================================
     * DESATIVAR CLIENTE
     * ============================================================
     */

    async function handleDesativar(
        cliente
    ) {

        const confirmar =
            window.confirm(

                `Deseja desativar o cliente "${cliente.nome}"?`

            );


        if (!confirmar) {

            return;

        }


        try {

            setErro("");

            setMensagemSucesso("");


            await desativarCliente(
                cliente.id
            );


            setMensagemSucesso(
                "Cliente desativado com sucesso."
            );


            await carregarClientes();

        } catch (error) {

            console.error(error);

            setErro(
                error.message
            );

        }

    }


    /**
     * ============================================================
     * FECHAR FORMULÁRIO
     * ============================================================
     */

    function fecharFormulario() {

        if (salvando) {

            return;

        }


        setMostrarFormulario(false);

        setClienteEditando(null);

    }


    /**
     * ============================================================
     * FILTRAR CLIENTES
     * ============================================================
     */

    const clientesFiltrados =
        clientes.filter(
            (cliente) => {

                const texto =
                    busca
                        .toLowerCase()
                        .trim();


                if (!texto) {

                    return true;

                }


                return (

                    cliente.nome
                        ?.toLowerCase()
                        .includes(texto)

                    ||

                    cliente.documento
                        ?.toLowerCase()
                        .includes(texto)

                    ||

                    cliente.telefone
                        ?.toLowerCase()
                        .includes(texto)

                    ||

                    cliente.email
                        ?.toLowerCase()
                        .includes(texto)

                );

            }
        );


    /**
     * ============================================================
     * TELA
     * ============================================================
     */

    return (

        <div className="container-fluid p-4">


            {/* ==================================================
                CABEÇALHO
            ================================================== */}

            <div
                className="
                    d-flex
                    justify-content-between
                    align-items-center
                    mb-4
                "
            >

                <div>

                    <h1 className="mb-1">

                        Clientes

                    </h1>


                    <p className="text-muted mb-0">

                        Gestão de clientes.

                    </p>

                </div>


                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={
                        abrirNovoCliente
                    }
                >

                    + Novo cliente

                </button>

            </div>


            {/* ==================================================
                MENSAGEM DE SUCESSO
            ================================================== */}

            {mensagemSucesso && (

                <div
                    className="
                        alert
                        alert-success
                        alert-dismissible
                        fade
                        show
                    "
                    role="alert"
                >

                    {mensagemSucesso}


                    <button
                        type="button"
                        className="btn-close"
                        onClick={() =>
                            setMensagemSucesso("")
                        }
                    />

                </div>

            )}


            {/* ==================================================
                MENSAGEM DE ERRO
            ================================================== */}

            {erro && (

                <div
                    className="alert alert-danger"
                    role="alert"
                >

                    {erro}

                </div>

            )}


            {/* ==================================================
                CARD
            ================================================== */}

            <div
                className="
                    card
                    border-0
                    shadow-sm
                "
            >

                <div className="card-body">


                    {/* ==================================================
                        PESQUISA
                    ================================================== */}

                    <div className="row g-3 mb-4">

                        <div className="col-md-8">

                            <label className="form-label">

                                Pesquisar cliente

                            </label>


                            <div className="input-group">

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="
                                        Nome, documento,
                                        telefone ou e-mail...
                                    "
                                    value={busca}
                                    onChange={(event) =>
                                        setBusca(
                                            event.target.value
                                        )
                                    }
                                />


                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() =>
                                        setBusca("")
                                    }
                                >

                                    Limpar

                                </button>

                            </div>

                        </div>


                        <div className="col-md-4 d-flex align-items-end">

                            <div className="text-muted">

                                {clientesFiltrados.length}

                                {" "}

                                {clientesFiltrados.length === 1
                                    ? "cliente encontrado"
                                    : "clientes encontrados"
                                }

                            </div>

                        </div>

                    </div>


                    {/* ==================================================
                        CARREGANDO
                    ================================================== */}

                    {carregando ? (

                        <div
                            className="
                                d-flex
                                align-items-center
                                gap-2
                            "
                        >

                            <div
                                className="spinner-border"
                                role="status"
                            />

                            <span>

                                Carregando clientes...

                            </span>

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table
                                className="
                                    table
                                    table-hover
                                    align-middle
                                "
                            >

                                <thead>

                                    <tr>

                                        <th>
                                            ID
                                        </th>

                                        <th>
                                            Nome
                                        </th>

                                        <th>
                                            Tipo
                                        </th>

                                        <th>
                                            Documento
                                        </th>

                                        <th>
                                            E-mail
                                        </th>

                                        <th>
                                            Telefone
                                        </th>

                                        <th>
                                            Status
                                        </th>

                                        <th>
                                            Ações
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {clientesFiltrados.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="8"
                                                className="
                                                    text-center
                                                    text-muted
                                                    py-4
                                                "
                                            >

                                                Nenhum cliente encontrado.

                                            </td>

                                        </tr>

                                    ) : (

                                        clientesFiltrados.map(
                                            (cliente) => (

                                                <tr
                                                    key={
                                                        cliente.id
                                                    }
                                                >

                                                    <td>

                                                        {cliente.id}

                                                    </td>


                                                    <td>

                                                        <strong>

                                                            {
                                                                cliente.nome
                                                            }

                                                        </strong>

                                                    </td>


                                                    <td>

                                                        {cliente.tipo === "PF" ? (

                                                            <span className="badge bg-primary">

                                                                Pessoa Física

                                                            </span>

                                                        ) : (

                                                            <span className="badge bg-info text-dark">

                                                                Pessoa Jurídica

                                                            </span>

                                                        )}

                                                    </td>


                                                    <td>

                                                        {
                                                            cliente.documento ||
                                                            "-"
                                                        }

                                                    </td>


                                                    <td>

                                                        {
                                                            cliente.email ||
                                                            "-"
                                                        }

                                                    </td>


                                                    <td>

                                                        {
                                                            cliente.telefone ||
                                                            "-"
                                                        }

                                                    </td>


                                                    <td>

                                                        {cliente.ativo ? (

                                                            <span className="badge bg-success">

                                                                Ativo

                                                            </span>

                                                        ) : (

                                                            <span className="badge bg-secondary">

                                                                Inativo

                                                            </span>

                                                        )}

                                                    </td>


                                                    <td>

                                                        <div className="d-flex gap-2">

                                                            <button
                                                                type="button"
                                                                className="
                                                                    btn
                                                                    btn-sm
                                                                    btn-outline-primary
                                                                "
                                                                onClick={() =>
                                                                    handleEditarCliente(
                                                                        cliente.id
                                                                    )
                                                                }
                                                            >

                                                                Editar

                                                            </button>


                                                            {cliente.ativo && (

                                                                <button
                                                                    type="button"
                                                                    className="
                                                                        btn
                                                                        btn-sm
                                                                        btn-outline-warning
                                                                    "
                                                                    onClick={() =>
                                                                        handleDesativar(
                                                                            cliente
                                                                        )
                                                                    }
                                                                >

                                                                    Desativar

                                                                </button>

                                                            )}

                                                        </div>

                                                    </td>

                                                </tr>

                                            )
                                        )

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>


            {/* ==================================================
                MODAL
            ================================================== */}

            {mostrarFormulario && (

                <div
                    className="modal d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{
                        backgroundColor:
                            "rgba(0, 0, 0, 0.5)"
                    }}
                >

                    <div
                        className="
                            modal-dialog
                            modal-lg
                            modal-dialog-centered
                        "
                        role="document"
                    >

                        <div className="modal-content">


                            {/* ==================================================
                                CABEÇALHO
                            ================================================== */}

                            <div className="modal-header">

                                <h5 className="modal-title">

                                    {clienteEditando
                                        ? "Editar cliente"
                                        : "Novo cliente"
                                    }

                                </h5>


                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={
                                        fecharFormulario
                                    }
                                    disabled={
                                        salvando
                                    }
                                />

                            </div>


                            {/* ==================================================
                                FORMULÁRIO
                            ================================================== */}

                            <form
                                onSubmit={
                                    handleSalvarCliente
                                }
                            >

                                <div className="modal-body">


                                    {/* NOME */}

                                    <div className="mb-3">

                                        <label className="form-label">

                                            Nome

                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            value={
                                                formulario.nome
                                            }
                                            onChange={(event) =>
                                                handleCampo(
                                                    "nome",
                                                    event.target.value
                                                )
                                            }
                                            minLength="2"
                                            maxLength="150"
                                            required
                                        />

                                    </div>


                                    {/* TIPO */}

                                    <div className="mb-3">

                                        <label className="form-label">

                                            Tipo de cliente

                                        </label>

                                        <select
                                            className="form-select"
                                            value={
                                                formulario.tipo
                                            }
                                            onChange={(event) =>
                                                handleCampo(
                                                    "tipo",
                                                    event.target.value
                                                )
                                            }
                                        >

                                            <option value="PF">

                                                Pessoa Física

                                            </option>

                                            <option value="PJ">

                                                Pessoa Jurídica

                                            </option>

                                        </select>

                                    </div>


                                    <div className="row">


                                        {/* DOCUMENTO */}

                                        <div className="col-md-6 mb-3">

                                            <label className="form-label">

                                                {
                                                    formulario.tipo === "PF"
                                                        ? "CPF"
                                                        : "CNPJ"
                                                }

                                            </label>

                                            <input
                                                type="text"
                                                className="form-control"
                                                value={
                                                    formulario.documento
                                                }
                                                onChange={(event) =>
                                                    handleCampo(
                                                        "documento",
                                                        event.target.value
                                                    )
                                                }
                                                maxLength="30"
                                            />

                                        </div>


                                        {/* TELEFONE */}

                                        <div className="col-md-6 mb-3">

                                            <label className="form-label">

                                                Telefone

                                            </label>

                                            <input
                                                type="text"
                                                className="form-control"
                                                value={
                                                    formulario.telefone
                                                }
                                                onChange={(event) =>
                                                    handleCampo(
                                                        "telefone",
                                                        event.target.value
                                                    )
                                                }
                                                maxLength="30"
                                            />

                                        </div>

                                    </div>


                                    {/* E-MAIL */}

                                    <div className="mb-3">

                                        <label className="form-label">

                                            E-mail

                                        </label>

                                        <input
                                            type="email"
                                            className="form-control"
                                            value={
                                                formulario.email
                                            }
                                            onChange={(event) =>
                                                handleCampo(
                                                    "email",
                                                    event.target.value
                                                )
                                            }
                                            maxLength="150"
                                        />

                                    </div>


                                    {/* OBSERVAÇÕES */}

                                    <div className="mb-3">

                                        <label className="form-label">

                                            Observações

                                        </label>

                                        <textarea
                                            className="form-control"
                                            rows="4"
                                            value={
                                                formulario.observacoes
                                            }
                                            onChange={(event) =>
                                                handleCampo(
                                                    "observacoes",
                                                    event.target.value
                                                )
                                            }
                                        />

                                    </div>

                                </div>


                                {/* ==================================================
                                    RODAPÉ
                                ================================================== */}

                                <div className="modal-footer">

                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        disabled={
                                            salvando
                                        }
                                        onClick={
                                            fecharFormulario
                                        }
                                    >

                                        Cancelar

                                    </button>


                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={
                                            salvando
                                        }
                                    >

                                        {salvando
                                            ? "Salvando..."
                                            : "Salvar cliente"
                                        }

                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}