import {
    useEffect,
    useState
} from "react";

import {
    listarProdutos
} from "../services/produtoService";


function moeda(valor) {

    return Number(
        valor || 0
    ).toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );
}


function quantidadeFormatada(valor) {

    return Number(
        valor || 0
    ).toLocaleString(
        "pt-BR",
        {
            minimumFractionDigits: 0,
            maximumFractionDigits: 3
        }
    );
}


export default function VendaForm({

    onSalvar,

    onCancelar,

    salvando

}) {

    const [
        produtos,
        setProdutos
    ] = useState([]);


    const [
        carrinho,
        setCarrinho
    ] = useState([]);


    const [
        busca,
        setBusca
    ] = useState("");


    const [
        desconto,
        setDesconto
    ] = useState("0.00");


    const [
        carregandoProdutos,
        setCarregandoProdutos
    ] = useState(true);


    const [
        erro,
        setErro
    ] = useState("");


    /*
    ============================================================
    CARREGAR PRODUTOS
    ============================================================
    */

    useEffect(() => {

        carregarProdutos();

    }, []);


    async function carregarProdutos() {

        try {

            setCarregandoProdutos(
                true
            );

            setErro("");


            /*
            ----------------------------------------------------
            ATENÇÃO:
            O listarProdutos recebe busca e ativo.
            ----------------------------------------------------
            */

            const resposta =
                await listarProdutos(
                    "",
                    "true"
                );


            setProdutos(
                resposta?.dados || []
            );

        } catch (error) {

            console.error(
                error
            );

            setErro(
                error.message
            );

        } finally {

            setCarregandoProdutos(
                false
            );

        }
    }


    /*
    ============================================================
    PRODUTOS FILTRADOS
    ============================================================
    */

    const produtosFiltrados =
        produtos.filter(
            (produto) => {

                const termo =
                    String(
                        busca || ""
                    )
                        .toLowerCase()
                        .trim();


                if (!termo) {

                    return true;

                }


                return (

                    String(
                        produto.nome || ""
                    )
                        .toLowerCase()
                        .includes(
                            termo
                        )

                    ||

                    String(
                        produto.codigo_interno || ""
                    )
                        .toLowerCase()
                        .includes(
                            termo
                        )

                    ||

                    String(
                        produto.codigo_barras || ""
                    )
                        .toLowerCase()
                        .includes(
                            termo
                        )

                );

            }
        );


    /*
    ============================================================
    VERIFICAR SE PRODUTO PODE SER VENDIDO
    ============================================================
    */

    function produtoSemEstoque(
        produto
    ) {

        /*
        --------------------------------------------------------
        SERVIÇO OU PRODUTO SEM CONTROLE DE ESTOQUE
        --------------------------------------------------------
        */

        if (
            produto.tipo === "SERVICO" ||
            !produto.controla_estoque
        ) {

            return false;

        }


        /*
        --------------------------------------------------------
        PRODUTO CONTROLADO
        --------------------------------------------------------
        */

        const estoque =
            Number(
                produto.quantidade_estoque || 0
            );


        return estoque <= 0;

    }


    /*
    ============================================================
    ESTOQUE DISPONÍVEL
    ============================================================
    */

    function estoqueDisponivel(
        produto
    ) {

        if (
            produto.tipo === "SERVICO" ||
            !produto.controla_estoque
        ) {

            return null;

        }


        return Number(
            produto.quantidade_estoque || 0
        );

    }


    /*
    ============================================================
    ADICIONAR PRODUTO
    ============================================================
    */

    function adicionarProduto(
        produto
    ) {

        setErro("");


        /*
        --------------------------------------------------------
        VERIFICAR ESTOQUE
        --------------------------------------------------------
        */

        if (
            produtoSemEstoque(
                produto
            )
        ) {

            setErro(
                `O produto "${produto.nome}" não possui estoque disponível.`
            );

            return;

        }


        /*
        --------------------------------------------------------
        VERIFICAR SE JÁ ESTÁ NO CARRINHO
        --------------------------------------------------------
        */

        const itemExistente =
            carrinho.find(
                (item) =>
                    item.produto_id ===
                    produto.id
            );


        /*
        --------------------------------------------------------
        PRODUTO JÁ EXISTE
        --------------------------------------------------------
        */

        if (itemExistente) {

            const novaQuantidade =
                Number(
                    itemExistente.quantidade
                ) + 1;


            const estoque =
                estoqueDisponivel(
                    produto
                );


            /*
            ----------------------------------------------------
            NÃO PERMITIR ULTRAPASSAR ESTOQUE
            ----------------------------------------------------
            */

            if (
                estoque !== null &&
                novaQuantidade > estoque
            ) {

                setErro(
                    `Estoque insuficiente. Disponível: ${quantidadeFormatada(estoque)}.`
                );

                return;

            }


            setCarrinho(
                carrinho.map(
                    (item) => {

                        if (
                            item.produto_id !==
                            produto.id
                        ) {

                            return item;

                        }


                        return {

                            ...item,

                            quantidade:
                                novaQuantidade

                        };

                    }
                )
            );

            return;

        }


        /*
        --------------------------------------------------------
        NOVO ITEM
        --------------------------------------------------------
        */

        setCarrinho([

            ...carrinho,

            {

                produto_id:
                    produto.id,

                nome:
                    produto.nome,

                tipo:
                    produto.tipo,

                controla_estoque:
                    produto.controla_estoque,

                quantidade_estoque:
                    produto.quantidade_estoque,

                preco_unitario:
                    Number(
                        produto.preco_venda
                    ),

                quantidade:
                    1,

                desconto:
                    0

            }

        ]);

    }


    /*
    ============================================================
    ALTERAR QUANTIDADE
    ============================================================
    */

    function alterarQuantidade(
        produtoId,
        quantidade
    ) {

        setErro("");


        const valor =
            Number(
                quantidade
            );


        if (
            !Number.isFinite(valor) ||
            valor <= 0
        ) {

            return;

        }


        const produto =
            produtos.find(
                (item) =>
                    item.id ===
                    produtoId
            );


        if (!produto) {

            return;

        }


        /*
        --------------------------------------------------------
        VERIFICAR ESTOQUE
        --------------------------------------------------------
        */

        const estoque =
            estoqueDisponivel(
                produto
            );


        if (
            estoque !== null &&
            valor > estoque
        ) {

            setErro(
                `Estoque insuficiente para "${produto.nome}". Disponível: ${quantidadeFormatada(estoque)}.`
            );

            return;

        }


        setCarrinho(
            carrinho.map(
                (item) => {

                    if (
                        item.produto_id !==
                        produtoId
                    ) {

                        return item;

                    }


                    return {

                        ...item,

                        quantidade:
                            valor

                    };

                }
            )
        );

    }


    /*
    ============================================================
    REMOVER ITEM
    ============================================================
    */

    function removerItem(
        produtoId
    ) {

        setCarrinho(
            carrinho.filter(
                (item) =>
                    item.produto_id !==
                    produtoId
            )
        );

    }


    /*
    ============================================================
    SUBTOTAL
    ============================================================
    */

    const subtotal =
        carrinho.reduce(
            (
                total,
                item
            ) => {

                return (

                    total +

                    (
                        Number(
                            item.preco_unitario
                        ) *

                        Number(
                            item.quantidade
                        )
                    )

                );

            },
            0
        );


    /*
    ============================================================
    DESCONTO
    ============================================================
    */

    const descontoNumerico =
        Number(
            desconto || 0
        );


    const total =
        Math.max(
            0,
            subtotal -
            descontoNumerico
        );


    /*
    ============================================================
    FINALIZAR VENDA
    ============================================================
    */

    async function handleFinalizar() {

        setErro("");


        if (
            carrinho.length === 0
        ) {

            setErro(
                "Adicione pelo menos um produto à venda."
            );

            return;

        }


        if (
            descontoNumerico < 0
        ) {

            setErro(
                "O desconto não pode ser negativo."
            );

            return;

        }


        if (
            descontoNumerico > subtotal
        ) {

            setErro(
                "O desconto não pode ser maior que o subtotal."
            );

            return;

        }


        /*
        --------------------------------------------------------
        VALIDAR ESTOQUE NOVAMENTE
        --------------------------------------------------------

        O frontend faz uma validação para melhorar a experiência,
        mas o backend continua sendo a autoridade final.
        --------------------------------------------------------
        */

        for (
            const item of carrinho
        ) {

            const produto =
                produtos.find(
                    (produto) =>
                        produto.id ===
                        item.produto_id
                );


            if (!produto) {

                setErro(
                    `O produto "${item.nome}" não foi encontrado.`
                );

                return;

            }


            if (
                produto.tipo === "SERVICO" ||
                !produto.controla_estoque
            ) {

                continue;

            }


            const estoque =
                Number(
                    produto.quantidade_estoque || 0
                );


            if (
                Number(
                    item.quantidade
                ) > estoque
            ) {

                setErro(
                    `Estoque insuficiente para "${produto.nome}". Disponível: ${quantidadeFormatada(estoque)}.`
                );

                return;

            }

        }


        /*
        --------------------------------------------------------
        DADOS DA VENDA
        --------------------------------------------------------
        */

        const dados = {

            cliente_id:
                null,

            desconto:
                descontoNumerico,

            observacoes:
                null,

            itens:
                carrinho.map(
                    (item) => ({

                        produto_id:
                            item.produto_id,

                        quantidade:
                            Number(
                                item.quantidade
                            ),

                        desconto:
                            Number(
                                item.desconto || 0
                            )

                    })
                )

        };


        try {

            await onSalvar(
                dados
            );

        } catch (error) {

            console.error(
                error
            );

            setErro(
                error.message
            );

        }

    }


    /*
    ============================================================
    INTERFACE
    ============================================================
    */

    return (

        <div>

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


            {/* ==================================================
                PESQUISA
            ================================================== */}

            <div className="mb-4">

                <label className="form-label">

                    Pesquisar produto

                </label>


                <input
                    type="text"
                    className="form-control"
                    placeholder="
                        Nome, código interno
                        ou código de barras
                    "
                    value={
                        busca
                    }
                    onChange={(event) =>
                        setBusca(
                            event.target.value
                        )
                    }
                />

            </div>


            {/* ==================================================
                PRODUTOS
            ================================================== */}

            <div className="mb-4">

                <h6>
                    Produtos
                </h6>


                {carregandoProdutos ? (

                    <div
                        className="
                            d-flex
                            align-items-center
                            gap-2
                        "
                    >

                        <div
                            className="
                                spinner-border
                                spinner-border-sm
                            "
                        />

                        Carregando produtos...

                    </div>

                ) : (

                    <div
                        className="list-group"
                        style={{
                            maxHeight: "300px",
                            overflowY: "auto"
                        }}
                    >

                        {produtosFiltrados.length === 0 ? (

                            <div
                                className="
                                    text-muted
                                    p-3
                                    border
                                    rounded
                                "
                            >

                                Nenhum produto encontrado.

                            </div>

                        ) : (

                            produtosFiltrados.map(
                                (produto) => {

                                    const semEstoque =
                                        produtoSemEstoque(
                                            produto
                                        );


                                    const estoque =
                                        estoqueDisponivel(
                                            produto
                                        );


                                    return (

                                        <button
                                            key={
                                                produto.id
                                            }
                                            type="button"
                                            className={`
                                                list-group-item
                                                list-group-item-action
                                                ${semEstoque
                                                    ? "disabled"
                                                    : ""
                                                }
                                            `}
                                            onClick={() =>
                                                adicionarProduto(
                                                    produto
                                                )
                                            }
                                            disabled={
                                                semEstoque
                                            }
                                        >

                                            <div
                                                className="
                                                    d-flex
                                                    justify-content-between
                                                    align-items-center
                                                "
                                            >

                                                <span>

                                                    <strong>
                                                        {
                                                            produto.nome
                                                        }
                                                    </strong>

                                                </span>


                                                <strong>

                                                    {
                                                        moeda(
                                                            produto.preco_venda
                                                        )
                                                    }

                                                </strong>

                                            </div>


                                            <div
                                                className="
                                                    d-flex
                                                    justify-content-between
                                                    mt-1
                                                "
                                            >

                                                <small
                                                    className="
                                                        text-muted
                                                    "
                                                >

                                                    Código:{" "}

                                                    {
                                                        produto.codigo_interno ||
                                                        "-"
                                                    }

                                                </small>


                                                <small>

                                                    {produto.tipo ===
                                                        "SERVICO" ? (

                                                        <span
                                                            className="
                                                                badge
                                                                bg-info
                                                                text-dark
                                                            "
                                                        >
                                                            Serviço
                                                        </span>

                                                    ) : !produto.controla_estoque ? (

                                                        <span
                                                            className="
                                                                badge
                                                                bg-secondary
                                                            "
                                                        >
                                                            Estoque não controlado
                                                        </span>

                                                    ) : semEstoque ? (

                                                        <span
                                                            className="
                                                                badge
                                                                bg-danger
                                                            "
                                                        >
                                                            Sem estoque
                                                        </span>

                                                    ) : (

                                                        <span
                                                            className="
                                                                badge
                                                                bg-success
                                                            "
                                                        >

                                                            Estoque:{" "}

                                                            {
                                                                quantidadeFormatada(
                                                                    estoque
                                                                )
                                                            }

                                                        </span>

                                                    )}

                                                </small>

                                            </div>

                                        </button>

                                    );

                                }
                            )

                        )}

                    </div>

                )}

            </div>


            {/* ==================================================
                CARRINHO
            ================================================== */}

            <div className="mb-4">

                <h6>
                    Carrinho
                </h6>


                {carrinho.length === 0 ? (

                    <div
                        className="
                            alert
                            alert-light
                            border
                        "
                    >

                        Nenhum produto adicionado.

                    </div>

                ) : (

                    <div
                        className="
                            table-responsive
                        "
                    >

                        <table
                            className="
                                table
                                table-sm
                                align-middle
                            "
                        >

                            <thead>

                                <tr>

                                    <th>
                                        Produto
                                    </th>

                                    <th
                                        style={{
                                            width: "120px"
                                        }}
                                    >
                                        Quantidade
                                    </th>

                                    <th>
                                        Estoque
                                    </th>

                                    <th>
                                        Preço
                                    </th>

                                    <th>
                                        Subtotal
                                    </th>

                                    <th>
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {carrinho.map(
                                    (item) => (

                                        <tr
                                            key={
                                                item.produto_id
                                            }
                                        >

                                            <td>

                                                {item.nome}

                                            </td>


                                            <td>

                                                <input
                                                    type="number"
                                                    min="0.001"
                                                    step="0.001"
                                                    className="
                                                        form-control
                                                        form-control-sm
                                                    "
                                                    value={
                                                        item.quantidade
                                                    }
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        alterarQuantidade(
                                                            item.produto_id,
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                            </td>


                                            <td>

                                                {item.tipo ===
                                                    "SERVICO" ||

                                                !item.controla_estoque ? (

                                                    <span className="text-muted">
                                                        -
                                                    </span>

                                                ) : (

                                                    quantidadeFormatada(
                                                        item.quantidade_estoque
                                                    )

                                                )}

                                            </td>


                                            <td>

                                                {
                                                    moeda(
                                                        item.preco_unitario
                                                    )
                                                }

                                            </td>


                                            <td>

                                                {
                                                    moeda(
                                                        Number(
                                                            item.preco_unitario
                                                        ) *
                                                        Number(
                                                            item.quantidade
                                                        )
                                                    )
                                                }

                                            </td>


                                            <td>

                                                <button
                                                    type="button"
                                                    className="
                                                        btn
                                                        btn-sm
                                                        btn-outline-danger
                                                    "
                                                    onClick={() =>
                                                        removerItem(
                                                            item.produto_id
                                                        )
                                                    }
                                                >

                                                    Remover

                                                </button>

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>


            {/* ==================================================
                VALORES
            ================================================== */}

            <div
                className="
                    border-top
                    pt-3
                "
            >

                <div
                    className="
                        row
                        justify-content-end
                    "
                >

                    <div
                        className="
                            col-md-5
                        "
                    >

                        <div
                            className="
                                d-flex
                                justify-content-between
                                mb-2
                            "
                        >

                            <span>
                                Subtotal
                            </span>

                            <strong>

                                {
                                    moeda(
                                        subtotal
                                    )
                                }

                            </strong>

                        </div>


                        <div className="mb-3">

                            <label className="form-label">

                                Desconto

                            </label>


                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                className="form-control"
                                value={
                                    desconto
                                }
                                onChange={(event) =>
                                    setDesconto(
                                        event.target.value
                                    )
                                }
                            />

                        </div>


                        <div
                            className="
                                d-flex
                                justify-content-between
                                fs-4
                            "
                        >

                            <span>
                                Total
                            </span>


                            <strong>

                                {
                                    moeda(
                                        total
                                    )
                                }

                            </strong>

                        </div>

                    </div>

                </div>

            </div>


            {/* ==================================================
                BOTÕES
            ================================================== */}

            <div
                className="
                    d-flex
                    justify-content-end
                    gap-2
                    mt-4
                "
            >

                <button
                    type="button"
                    className="
                        btn
                        btn-secondary
                    "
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
                    type="button"
                    className="
                        btn
                        btn-primary
                    "
                    onClick={
                        handleFinalizar
                    }
                    disabled={
                        salvando ||
                        carrinho.length === 0
                    }
                >

                    {salvando
                        ? "Finalizando..."
                        : "Finalizar venda"
                    }

                </button>

            </div>

        </div>

    );

}