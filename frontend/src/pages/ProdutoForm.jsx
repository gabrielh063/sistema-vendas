import {
    useEffect,
    useState
} from "react";

import {
    listarCategorias
} from "../services/categoriaService";


const estadoInicial = {

    categoria_id: "",

    codigo_barras: "",

    codigo_interno: "",

    nome: "",

    descricao: "",

    tipo: "PRODUTO",

    preco_custo: "",

    preco_venda: "",

    estoque_minimo: "",

    controla_estoque: true,

    ativo: true
};


export default function ProdutoForm({

    produto,

    onSalvar,

    onCancelar,

    salvando

}) {

    const [
        formulario,
        setFormulario
    ] = useState(
        estadoInicial
    );


    const [
        categorias,
        setCategorias
    ] = useState([]);


    const [
        carregandoCategorias,
        setCarregandoCategorias
    ] = useState(true);


    const [
        erroCategorias,
        setErroCategorias
    ] = useState("");


    /*
    ============================================================
    CARREGAR CATEGORIAS
    ============================================================
    */

    useEffect(() => {

        async function carregarCategorias() {

            try {

                setCarregandoCategorias(
                    true
                );

                const resposta =
                    await listarCategorias();

                setCategorias(
                    resposta?.dados || []
                );

            } catch (error) {

                console.error(
                    error
                );

                setErroCategorias(
                    error.message
                );

            } finally {

                setCarregandoCategorias(
                    false
                );

            }

        }


        carregarCategorias();

    }, []);


    /*
    ============================================================
    PREENCHER FORMULÁRIO
    ============================================================
    */

    useEffect(() => {

        if (!produto) {

            setFormulario(
                estadoInicial
            );

            return;
        }


        setFormulario({

            categoria_id:
                produto.categoria_id
                ?? "",

            codigo_barras:
                produto.codigo_barras
                ?? "",

            codigo_interno:
                produto.codigo_interno
                ?? "",

            nome:
                produto.nome
                ?? "",

            descricao:
                produto.descricao
                ?? "",

            tipo:
                produto.tipo
                ?? "PRODUTO",

            preco_custo:
                produto.preco_custo
                ?? "",

            preco_venda:
                produto.preco_venda
                ?? "",

            estoque_minimo:
                produto.estoque_minimo
                ?? "",

            controla_estoque:
                produto.controla_estoque
                ?? true,

            ativo:
                produto.ativo
                ?? true

        });

    }, [produto]);


    /*
    ============================================================
    ALTERAR CAMPOS
    ============================================================
    */

    function handleChange(event) {

        const {

            name,

            value,

            type,

            checked

        } = event.target;


        setFormulario(
            anterior => ({

                ...anterior,

                [name]:
                    type === "checkbox"
                        ? checked
                        : value

            })
        );

    }


    /*
    ============================================================
    ENVIAR FORMULÁRIO
    ============================================================
    */

    async function handleSubmit(event) {

        event.preventDefault();


        await onSalvar({

            ...formulario,

            categoria_id:
                formulario.categoria_id
                    ? Number(
                        formulario.categoria_id
                    )
                    : null,

            preco_custo:
                formulario.preco_custo
                || 0,

            preco_venda:
                formulario.preco_venda
                || 0,

            estoque_minimo:
                formulario.estoque_minimo
                || 0

        });

    }


    return (

        <form
            onSubmit={
                handleSubmit
            }
        >

            {/* ==================================================
                NOME
            ================================================== */}

            <div className="mb-3">

                <label className="form-label">
                    Nome *
                </label>

                <input
                    type="text"
                    name="nome"
                    className="form-control"
                    value={
                        formulario.nome
                    }
                    onChange={
                        handleChange
                    }
                    maxLength={150}
                    required
                    autoFocus
                />

            </div>


            {/* ==================================================
                CÓDIGOS
            ================================================== */}

            <div className="row">

                <div className="col-md-6 mb-3">

                    <label className="form-label">
                        Código interno
                    </label>

                    <input
                        type="text"
                        name="codigo_interno"
                        className="form-control"
                        value={
                            formulario.codigo_interno
                        }
                        onChange={
                            handleChange
                        }
                        maxLength={50}
                    />

                </div>


                <div className="col-md-6 mb-3">

                    <label className="form-label">
                        Código de barras
                    </label>

                    <input
                        type="text"
                        name="codigo_barras"
                        className="form-control"
                        value={
                            formulario.codigo_barras
                        }
                        onChange={
                            handleChange
                        }
                        maxLength={50}
                    />

                </div>

            </div>


            {/* ==================================================
                CATEGORIA / TIPO
            ================================================== */}

            <div className="row">

                <div className="col-md-6 mb-3">

                    <label className="form-label">
                        Categoria
                    </label>

                    <select
                        name="categoria_id"
                        className="form-select"
                        value={
                            formulario.categoria_id
                        }
                        onChange={
                            handleChange
                        }
                        disabled={
                            carregandoCategorias
                        }
                    >

                        <option value="">

                            {carregandoCategorias
                                ? "Carregando..."
                                : "Selecione uma categoria"
                            }

                        </option>


                        {categorias.map(
                            categoria => (

                                <option
                                    key={
                                        categoria.id
                                    }
                                    value={
                                        categoria.id
                                    }
                                >
                                    {
                                        categoria.nome
                                    }
                                </option>

                            )
                        )}

                    </select>


                    {erroCategorias && (

                        <div
                            className="
                                form-text
                                text-danger
                            "
                        >

                            Não foi possível
                            carregar as categorias.

                            <br />

                            {erroCategorias}

                        </div>

                    )}

                </div>


                <div className="col-md-6 mb-3">

                    <label className="form-label">
                        Tipo *
                    </label>

                    <select
                        name="tipo"
                        className="form-select"
                        value={
                            formulario.tipo
                        }
                        onChange={
                            handleChange
                        }
                        required
                    >

                        <option value="PRODUTO">
                            Produto
                        </option>

                        <option value="SERVICO">
                            Serviço
                        </option>

                    </select>

                </div>

            </div>


            {/* ==================================================
                PREÇOS
            ================================================== */}

            <div className="row">

                <div className="col-md-4 mb-3">

                    <label className="form-label">
                        Preço de custo
                    </label>

                    <input
                        type="number"
                        name="preco_custo"
                        className="form-control"
                        value={
                            formulario.preco_custo
                        }
                        onChange={
                            handleChange
                        }
                        min="0"
                        step="0.01"
                    />

                </div>


                <div className="col-md-4 mb-3">

                    <label className="form-label">
                        Preço de venda
                    </label>

                    <input
                        type="number"
                        name="preco_venda"
                        className="form-control"
                        value={
                            formulario.preco_venda
                        }
                        onChange={
                            handleChange
                        }
                        min="0"
                        step="0.01"
                    />

                </div>


                <div className="col-md-4 mb-3">

                    <label className="form-label">
                        Estoque mínimo
                    </label>

                    <input
                        type="number"
                        name="estoque_minimo"
                        className="form-control"
                        value={
                            formulario.estoque_minimo
                        }
                        onChange={
                            handleChange
                        }
                        min="0"
                        step="0.001"
                        disabled={
                            !formulario.controla_estoque
                        }
                    />

                    <div className="form-text">

                        O sistema poderá alertar quando
                        o estoque atingir este limite.

                    </div>

                </div>

            </div>


            {/* ==================================================
                CONTROLE DE ESTOQUE
            ================================================== */}

            <div
                className="
                    border
                    rounded
                    p-3
                    mb-3
                "
            >

                <div className="form-check">

                    <input
                        type="checkbox"
                        name="controla_estoque"
                        className="form-check-input"
                        id="controlaEstoque"
                        checked={
                            formulario.controla_estoque
                        }
                        onChange={
                            handleChange
                        }
                    />

                    <label
                        className="form-check-label"
                        htmlFor="controlaEstoque"
                    >

                        <strong>
                            Controlar estoque deste produto
                        </strong>

                    </label>

                </div>


                <div className="form-text mt-2">

                    {formulario.controla_estoque ? (

                        <>
                            Este produto terá seu estoque
                            controlado pelo sistema.
                            Entradas, vendas, devoluções e
                            ajustes alterarão a quantidade
                            disponível.
                        </>

                    ) : (

                        <>
                            Este produto não terá controle
                            de quantidade em estoque.
                            Vendas e movimentações não
                            utilizarão saldo de estoque.
                        </>

                    )}

                </div>

            </div>


            {/* ==================================================
                ESTOQUE ATUAL - SOMENTE EDIÇÃO
            ================================================== */}

            {produto && formulario.controla_estoque && (

                <div
                    className="
                        alert
                        alert-info
                        mb-3
                    "
                >

                    <strong>
                        Estoque atual:
                    </strong>{" "}

                    {Number(
                        produto.quantidade_estoque ?? 0
                    ).toLocaleString(
                        "pt-BR",
                        {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 3
                        }
                    )}

                    <div className="small mt-1">

                        A quantidade atual não é alterada
                        neste formulário. Utilize o módulo
                        de movimentação de estoque para
                        realizar entradas, saídas ou ajustes.

                    </div>

                </div>

            )}


            {/* ==================================================
                DESCRIÇÃO
            ================================================== */}

            <div className="mb-3">

                <label className="form-label">
                    Descrição
                </label>

                <textarea
                    name="descricao"
                    className="form-control"
                    rows="3"
                    value={
                        formulario.descricao
                    }
                    onChange={
                        handleChange
                    }
                />

            </div>


            {/* ==================================================
                BOTÕES
            ================================================== */}

            <div
                className="
                    d-flex
                    justify-content-end
                    gap-2
                    pt-3
                    border-top
                "
            >

                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={
                        onCancelar
                    }
                    disabled={
                        salvando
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

                        : produto

                            ? "Salvar alterações"

                            : "Salvar produto"

                    }

                </button>

            </div>

        </form>

    );

}