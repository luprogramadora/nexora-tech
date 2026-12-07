// PARTÍCULAS LUMINOSAS
const particulas = document.querySelector(".particulas");
if (particulas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (let i = 0; i < 8; i++) {
        const p = document.createElement("span");
        p.className = "particula";
        p.style.left = Math.random() * 100 + "%";
        p.style.top = Math.random() * 100 + "%";
        p.style.animationDelay = Math.random() * 6 + "s";
        p.style.animationDuration = 3 + Math.random() * 5 + "s";
        particulas.appendChild(p);
    }
}

// CATÁLOGO DE PRODUTOS

function escaparHTML(valor) {
    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
function validarImagem(valor) {
    const imagem = String(valor ?? "").trim();

    const formatoValido =
        /^[a-zA-Z0-9_-]+\.(webp|png|jpg|jpeg)$/i;
 
    return formatoValido.test(imagem)
        ? imagem
        : "headset.webp";
}
function validarNumero(valor, padrao = 0) {
    if (
        valor === null ||
        valor === undefined ||
        (typeof valor !== "number" &&
         typeof valor !== "string") ||
        String(valor).trim() === ""
    ) {
        return padrao;
    }

    const numero = Number(valor);

    return Number.isFinite(numero) && numero >= 0
        ? numero
        : padrao;
}
function validarInteiro(valor, padrao = 0) {
    const numero = validarNumero(valor, NaN);

    return Number.isSafeInteger(numero)
        ? numero
        : padrao;
}
const listaProdutos = document.getElementById("lista-produtos");

function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function mostrarProdutos(categoria = "Todos") {

    listaProdutos.innerHTML = "";

    const pesquisa = document
        .getElementById("pesquisa-produtos")
        .value.toLowerCase().trim();

    const filtrados = produtos.filter(produto => {

        const categoriaCorreta =
            categoria === "Todos" ||
            produto.categoria === categoria;

        const nomeCorreto = produto.nome
            .toLowerCase()
            .includes(pesquisa);

        return categoriaCorreta && nomeCorreto;
    });

    if (filtrados.length === 0) {

        listaProdutos.innerHTML = `
            <p class="sem-resultados">
            Nenhum produto encontrado.
            </p>
            `;

        return;
    }
    listaProdutos.innerHTML = filtrados.map(produto => `
            <article class="produto-card">
            <button class="btn-favorito"
        data-id="${produto.id}"
        aria-label="Adicionar aos favoritos">
    <i class="fa-regular fa-heart"></i>
</button>

            <span class="selo-produto">
            ${escaparHTML(produto.selo)}
            </span>

            <div class="imagem-produto" data-id="${produto.id}">
    <img src="${escaparHTML(validarImagem(produto.imagem))}" 
         alt="${escaparHTML(produto.nome)}"
         loading="lazy">
</div>

            <div class="info-produto">

            <span class="categoria-produto">
            ${escaparHTML(produto.categoria)}
            </span>

            <h3>${escaparHTML(produto.nome)}</h3>

            <p class="preco-antigo">
            ${formatarPreco(produto.precoAntigo)}
            </p>

            <p class="preco-atual">
            ${formatarPreco(produto.preco)}
            </p>

        <p class="estoque-produto ${
    produto.estoque == null
    ? ""
    : produto.estoque === 0
    ? "estoque-esgotado"
    : produto.estoque <= 3
    ? "estoque-baixo"
    : ""
}">
    ${produto.estoque == null
        ? "Consultando estoque..."
        : produto.estoque === 0
        ? "Produto esgotado"
        : produto.estoque <= 3
        ? `Últimas ${produto.estoque} unidades!`
        : `${produto.estoque} unidades disponíveis`}
</p>

<button class="btn-comprar"
data-id="${produto.id}"
${produto.estoque == null || produto.estoque === 0 ? "disabled" : ""}>

<i class="fa-solid fa-cart-shopping"></i>
${produto.estoque == null
    ? "Aguarde..."
    : produto.estoque === 0
    ? "ESGOTADO"
    : "Adicionar ao carrinho"}

</button>
            </div>

            </article>
            `).join("");
}

// FILTROS POR CATEGORIA

document.querySelectorAll(".filtro").forEach(botao => {

    botao.addEventListener("click", () => {

        document.querySelectorAll(".filtro").forEach(item => {
            item.classList.remove("ativo");
        });

        botao.classList.add("ativo");

        mostrarProdutos(botao.dataset.categoria);
    });
});

mostrarProdutos();
// CARRINHO DE COMPRAS

let carrinho = JSON.parse(
    localStorage.getItem("nexoraCarrinho")
) || [];

const painelCarrinho = document.getElementById("carrinho-lateral");
const overlayCarrinho = document.getElementById("carrinho-overlay");
const itensCarrinho = document.getElementById("itens-carrinho");
const totalCarrinho = document.getElementById("total-carrinho");

// ABRIR CARRINHO

function abrirCarrinho() {
    painelCarrinho.classList.add("ativo");
    overlayCarrinho.classList.add("ativo");
    document.body.style.overflow = "hidden";
}

// FECHAR CARRINHO

function fecharCarrinho() {
    painelCarrinho.classList.remove("ativo");
    overlayCarrinho.classList.remove("ativo");
    document.body.style.overflow = "";
}

document.getElementById("fechar-carrinho")
    .addEventListener("click", fecharCarrinho);

overlayCarrinho.addEventListener("click", fecharCarrinho);

// SALVAR CARRINHO

function salvarCarrinho() {
    localStorage.setItem(
        "nexoraCarrinho",
        JSON.stringify(carrinho)
    );
}

// ADICIONAR PRODUTO

function adicionarProduto(id) {

    const produto = produtos.find(item => item.id === id);

    if (!produto) return;

    if (produto.estoque == null) {
        alert("Aguarde a consulta do estoque.");
        return;
    }

    if (produto.estoque <= 0) {
        alert("Produto esgotado!");
        return;
    }

    const existente = carrinho.find(item => item.id === id);

    if (existente && existente.quantidade >= produto.estoque) {
        alert("Você atingiu o limite de estoque disponível!");
        return;
    }

    if (existente) {
        existente.quantidade++;
    } else {
        carrinho.push({
            ...produto,
            quantidade: 1
        });
    }

    atualizarCarrinho();
    abrirCarrinho();
}
// ALTERAR QUANTIDADE

function alterarQuantidade(id, valor) {

    const produto = carrinho.find(item => item.id === id);

    if (!produto) return;

    const produtoAtual = produtos.find(item => item.id === id);

    if (valor > 0) {

        if (!produtoAtual || produtoAtual.estoque == null) {
            alert("Aguarde a consulta do estoque.");
            return;
        }

        if (produto.quantidade + valor > produtoAtual.estoque) {
            alert("Você atingiu o limite de estoque disponível!");
            return;
        }
    }

    produto.quantidade += valor;

    if (produto.quantidade <= 0) {
        removerProduto(id);
    } else {
        atualizarCarrinho();
    }
}

// REMOVER PRODUTO

function removerProduto(id) {

    carrinho = carrinho.filter(item => item.id !== id);

    atualizarCarrinho();
}

// ATUALIZAR CARRINHO

function atualizarCarrinho() {

    itensCarrinho.innerHTML = "";

    let total = 0;
    let quantidadeTotal = 0;

    if (carrinho.length === 0) {
        itensCarrinho.innerHTML = `
            <p>Seu carrinho está vazio.</p>
            `;
    }

    carrinho.forEach(produto => {

        total += produto.preco * produto.quantidade;
        quantidadeTotal += produto.quantidade;

        itensCarrinho.innerHTML += `
            <div class="item-carrinho">

            <img src="${escaparHTML(validarImagem(produto.imagem))}"
alt="${escaparHTML(produto.nome)}">

            <div class="item-info">

            <h3>${escaparHTML(produto.nome)}</h3>

            <p>
            ${formatarPreco(produto.preco)}
            </p>

            <div class="quantidade">

            <button aria-label="Diminuir quantidade"
            onclick="alterarQuantidade(${produto.id}, -1)">
            -
            </button>

            <span>${produto.quantidade}</span>

            <button aria-label="Aumentar quantidade"
            onclick="alterarQuantidade(${produto.id}, 1)">
            +
            </button>

            </div>

            </div>

            <button class="remover-item"
            aria-label="Remover produto"
            onclick="removerProduto(${produto.id})">

            <i class="fa-solid fa-trash"></i>

            </button>

            </div>
            `;
    });

    totalCarrinho.textContent = formatarPreco(total);

    const contador = document.getElementById("contador-carrinho");

    if (contador) {
        contador.textContent = quantidadeTotal;
    }

    salvarCarrinho();
}

// BOTÕES DE ADICIONAR AO CARRINHO

document.addEventListener("click", evento => {

    const botao = evento.target.closest(".btn-comprar");

    if (botao) {
        adicionarProduto(Number(botao.dataset.id));
    }
});

// ABRIR PELO ÍCONE DO MENU

document.addEventListener("click", evento => {

    if (evento.target.closest("#abrir-carrinho")) {
        abrirCarrinho();
    }
});

// FECHAR COM A TECLA ESC

document.addEventListener("keydown", evento => {

    if (evento.key === "Escape") {
        fecharCarrinho();
    }
});

atualizarCarrinho();

// PESQUISA INTELIGENTE

const campoPesquisa = document.getElementById(
    "pesquisa-produtos"
);

campoPesquisa.addEventListener("input", () => {

    const filtroAtivo = document.querySelector(
        ".filtro.ativo"
    );

    mostrarProdutos(
        filtroAtivo ? filtroAtivo.dataset.categoria : "Todos"
    );
});

// LUPA DO MENU

document.getElementById("btn-pesquisa")
    .addEventListener("click", () => {

        document.getElementById("produtos")
            .scrollIntoView({ behavior: "smooth" });

        campoPesquisa.focus({ preventScroll: true });

    });
// FORMULÁRIO DE CONTATO

const formContato = document.getElementById(
    "form-contato"
);

if (formContato) {

    const avisoContato = document.createElement("div");

    avisoContato.className = "mensagem-contato";

    avisoContato.setAttribute("role", "status");

    formContato.appendChild(avisoContato);

    formContato.addEventListener("submit", evento => {

        evento.preventDefault();

        avisoContato.innerHTML = `
            <i class="fa-solid fa-circle-check"></i>

            <h4>Mensagem simulada com sucesso!</h4>

            <p>
                Obrigado pelo seu contato.
                Nenhuma mensagem real foi enviada.
            </p>
        `;

        avisoContato.classList.add("ativo");

        formContato.reset();

    });

}
// MENU HAMBÚRGUER MOBILE

const botaoMenuMobile = document.getElementById(
    "btn-menu-mobile"
);

const menuNavegacao = document.getElementById(
    "menu-navegacao"
);

if (botaoMenuMobile && menuNavegacao) {

    function fecharMenuMobile() {

        menuNavegacao.classList.remove("ativo");

        botaoMenuMobile.innerHTML = `
            <i class="fa-solid fa-bars"></i>
        `;

        botaoMenuMobile.setAttribute(
            "aria-expanded", "false"
        );

        botaoMenuMobile.setAttribute(
            "aria-label", "Abrir menu"
        );
    }

    botaoMenuMobile.addEventListener("click", () => {

        const menuAberto =
            menuNavegacao.classList.toggle("ativo");

        botaoMenuMobile.innerHTML = menuAberto
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';

        botaoMenuMobile.setAttribute(
            "aria-expanded", String(menuAberto)
        );

        botaoMenuMobile.setAttribute(
            "aria-label",
            menuAberto ? "Fechar menu" : "Abrir menu"
        );

    });

    // FECHAR AO CLICAR EM UM LINK

    menuNavegacao.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", fecharMenuMobile);

    });

    // FECHAR AO CLICAR FORA

document.addEventListener("click", evento => {

    const caminho = evento.composedPath();

    if (
        !caminho.includes(menuNavegacao) &&
        !caminho.includes(botaoMenuMobile)
    ) {
        fecharMenuMobile();
    }

});

    // FECHAR COM A TECLA ESC

    document.addEventListener("keydown", evento => {

        if (evento.key === "Escape") {
            fecharMenuMobile();
        }

    });

    // AJUSTAR AO MUDAR O TAMANHO DA TELA

    window.addEventListener("resize", () => {

        if (window.innerWidth > 768) {
            fecharMenuMobile();
        }

    });

}
// VOLTAR AO TOPO

const botaoTopo = document.getElementById("voltar-topo");

if (botaoTopo) {

    function atualizarBotaoTopo() {

        botaoTopo.classList.toggle(
            "ativo", window.scrollY > 400
        );

    }

    window.addEventListener(
        "scroll",
        atualizarBotaoTopo,
        { passive: true }
    );

    atualizarBotaoTopo();

    botaoTopo.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

    });

}
// SISTEMA DE FAVORITOS

let favoritos = [];

try {
    favoritos = JSON.parse(
        localStorage.getItem("nexoraFavoritos")
    ) || [];
} catch {
    favoritos = [];
}

let somenteFavoritos = false;

function atualizarFavoritos() {

    document.querySelectorAll(".btn-favorito").forEach(botao => {

        const id = botao.dataset.id;
        const ativo = favoritos.includes(id);

        botao.classList.toggle("ativo", ativo);

        botao.innerHTML = ativo
            ? '<i class="fa-solid fa-heart"></i>'
            : '<i class="fa-regular fa-heart"></i>';

        botao.setAttribute("aria-pressed", String(ativo));

        botao.setAttribute("aria-label", ativo
            ? "Remover dos favoritos"
            : "Adicionar aos favoritos");

        const card = botao.closest(".produto-card");

        if (card) {
            card.style.display =
                somenteFavoritos && !ativo ? "none" : "";
        }

    });

    const contador = document.getElementById(
        "contador-favoritos"
    );

    if (contador) {
        contador.textContent = favoritos.length;
    }

    const menu = document.getElementById("abrir-favoritos");

    if (menu) {
        menu.classList.toggle("ativo", somenteFavoritos);
        menu.setAttribute(
            "aria-pressed", String(somenteFavoritos)
        );
    }

}

// ADICIONAR E REMOVER FAVORITOS

document.addEventListener("click", evento => {

    const botao = evento.target.closest(".btn-favorito");

    if (!botao) return;

    const id = botao.dataset.id;

    if (favoritos.includes(id)) {
        favoritos = favoritos.filter(item => item !== id);
    } else {
        favoritos.push(id);
    }

    localStorage.setItem(
        "nexoraFavoritos",
        JSON.stringify(favoritos)
    );

    atualizarFavoritos();

});

// FAVORITOS NO MENU SUPERIOR

const menuFavoritos = document.getElementById(
    "abrir-favoritos"
);

if (menuFavoritos) {

    menuFavoritos.addEventListener("click", () => {

        somenteFavoritos = !somenteFavoritos;

        document.getElementById("pesquisa-produtos").value = "";

        document.querySelectorAll(".filtro").forEach(botao => {
            botao.classList.toggle(
                "ativo", botao.dataset.categoria === "Todos"
            );
        });

        mostrarProdutos("Todos");

        atualizarFavoritos();

        document.getElementById("produtos").scrollIntoView({
            behavior: "smooth"
        });

    });

}

// ATUALIZAR APÓS PESQUISAS E FILTROS

const observadorFavoritos = new MutationObserver(() => {
    atualizarFavoritos();
});

observadorFavoritos.observe(
    document.getElementById("lista-produtos"),
    { childList: true }
);

atualizarFavoritos();
// MODAL DE DETALHES DOS PRODUTOS

const modalProduto = document.getElementById("modal-produto");

const detalhesProduto = document.getElementById("detalhes-produto");

function abrirDetalhes(id) {

    const produto = produtos.find(
        item => String(item.id) === String(id)
    );

    if (!produto || !modalProduto || !detalhesProduto) return;

    const nomeImagem = produto.imagem.split("/").pop();

    const informacoes = informacoesProdutos[nomeImagem] || {
        descricao: "Conheça este produto da NEXORA TECH.",
        especificacoes: []
    };

    detalhesProduto.innerHTML = `

        <div class="detalhes-grid">

            <div class="detalhes-imagem">

                <img src="${escaparHTML(validarImagem(produto.imagem))}"
alt="${escaparHTML(produto.nome)}">

            </div>

            <div class="detalhes-info">

                <span class="categoria-produto">
                    ${escaparHTML(produto.categoria)}
                </span>

                <h2>${escaparHTML(produto.nome)}</h2>

                <div class="detalhes-avaliacao">
                    ★★★★★
                    <small>Avaliação demonstrativa</small>
                </div>

                <p class="preco-antigo">
                    ${formatarPreco(produto.precoAntigo)}
                </p>

                <p class="preco-atual">
                    ${formatarPreco(produto.preco)}
                </p>

                <p class="detalhes-descricao">
                    ${escaparHTML(informacoes.descricao)}
                </p>

                <h3>Especificações técnicas</h3>

                <ul class="detalhes-especificacoes">

                    ${informacoes.especificacoes.map(item => `
                        <li>
                            <i class="fa-solid fa-check"></i>
                            ${escaparHTML(item)}
                        </li>
                    `).join("")}

                </ul>

                <button class="btn-comprar"
                        data-id="${produto.id}">

                    <i class="fa-solid fa-cart-shopping"></i>

                    Adicionar ao carrinho

                </button>

            </div>

        </div>

    `;

    modalProduto.hidden = false;

    document.body.style.overflow = "hidden";

    document.getElementById("fechar-modal")?.focus();

}

// FECHAR DETALHES

function fecharDetalhes() {

    if (!modalProduto) return;

    modalProduto.hidden = true;

    const carrinhoAberto = document
        .getElementById("carrinho-lateral")
        ?.classList.contains("ativo");

    if (!carrinhoAberto) {
        document.body.style.overflow = "";
    }

}

// ABRIR AO CLICAR NA IMAGEM

document.addEventListener("click", evento => {

    const imagem = evento.target.closest(
        ".imagem-produto"
    );

    if (imagem) {
        abrirDetalhes(imagem.dataset.id);
    }

});

// BOTÕES E FECHAMENTO DO MODAL

if (modalProduto) {

    document.getElementById("fechar-modal")
        ?.addEventListener("click", fecharDetalhes);

    modalProduto.addEventListener("click", evento => {

        if (evento.target === modalProduto) {
            fecharDetalhes();
        }

        if (evento.target.closest(".btn-comprar")) {
            fecharDetalhes();
        }

    });

    document.addEventListener("keydown", evento => {

        if (evento.key === "Escape" && !modalProduto.hidden) {
            fecharDetalhes();
        }

    });

}
// CHECKOUT NEXORA TECH

const checkoutModal = document.getElementById("checkout-modal");

const resumoItens = document.getElementById("resumo-itens");

const resumoValores = document.getElementById("resumo-valores");

// CALCULAR FRETE
// MODALIDADE DE ENTREGA

const campoModalidade = document.getElementById(
    "modalidade-checkout"
);

function atualizarModalidadeEntrega() {

    const entrega = campoModalidade.value === "entrega";

    const camposEndereco = [
        "cep-checkout",
        "rua-checkout",
        "numero-checkout",
        "bairro-checkout",
        "cidade-checkout",
        "estado-checkout"
    ];

    camposEndereco.forEach(id => {

        const campo = document.getElementById(id);

        if (!campo) return;

        campo.required = entrega;
        campo.disabled = !entrega;
        campo.hidden = !entrega;

        const label = document.querySelector(
            `label[for="${id}"]`
        );

        if (label) {
            label.hidden = !entrega;
        }

    });

    atualizarResumoPedido();

}

campoModalidade.addEventListener(
    "change",
    atualizarModalidadeEntrega
);

// CALCULAR FRETE

function calcularFrete(subtotal) {

    if (campoModalidade.value === "retirada") {
        return 0;
    }

    return subtotal >= 500 ? 0 : 19.90;

}



// ATUALIZAR RESUMO DO PEDIDO

function atualizarResumoPedido() {

    let subtotal = 0;

    resumoItens.innerHTML = carrinho.map(produto => {

        const valorProduto =
            produto.preco * produto.quantidade;

        subtotal += valorProduto;

        return `

            <div class="resumo-item">

                <img src="${escaparHTML(validarImagem(produto.imagem))}"
     alt="${escaparHTML(produto.nome)}">

                <div>

                    <h4>${escaparHTML(produto.nome)}</h4>

                    <p>Quantidade: ${produto.quantidade}</p>

                    <strong>
                        ${formatarPreco(valorProduto)}
                    </strong>

                </div>

            </div>

        `;

    }).join("");

    const frete = calcularFrete(subtotal);

    const total = subtotal + frete;

    resumoValores.innerHTML = `

        <div class="resumo-linha">

            <span>Subtotal</span>

            <strong>${formatarPreco(subtotal)}</strong>

        </div>

        <div class="resumo-linha">

            <span>Frete</span>

            <strong>
                ${frete === 0 ? "GRÁTIS" : formatarPreco(frete)}
            </strong>

        </div>

        <div class="resumo-total">

            <span>Total</span>

            <strong>${formatarPreco(total)}</strong>

        </div>

    `;

}

// ABRIR CHECKOUT

async function abrirCheckout() {

    if (!checkoutModal) return;

    if (carrinho.length === 0) {
        alert("Adicione produtos ao carrinho primeiro.");
        return;
    }

    const botao = document.getElementById("finalizar-compra");

    if (botao?.disabled) return;

    if (botao) botao.disabled = true;

    try {

        const dados = await buscarProdutosSupabase();

        for (const item of carrinho) {

            const produtoAtual = dados.find(
                produto => produto.id === item.id
            );

            if (
                !produtoAtual ||
                produtoAtual.estoque < item.quantidade ||
                produtoAtual.preco !== item.preco
            ) {
                alert("O estoque ou preço foi alterado. Atualize a página e confira seu carrinho.");
                return;
            }
        }

        if (carrinho.length === 0) return;

        atualizarResumoPedido();

        fecharCarrinho();

        checkoutModal.hidden = false;

        document.body.style.overflow = "hidden";

        document.getElementById("nome-checkout")?.focus();

    } catch (erro) {

        console.error("Erro ao consultar estoque:", erro);

        alert("Não foi possível consultar o estoque. Tente novamente.");

    } finally {

        if (botao) botao.disabled = false;

    }
}

// FECHAR CHECKOUT

function fecharCheckout() {

    if (!checkoutModal) return;

    checkoutModal.hidden = true;

    document.body.style.overflow = "";

}

// BOTÃO FINALIZAR COMPRA

document.getElementById("finalizar-compra")
    ?.addEventListener("click", abrirCheckout);

// BOTÃO FECHAR

document.getElementById("fechar-checkout")
    ?.addEventListener("click", fecharCheckout);

// FECHAR AO CLICAR FORA

if (checkoutModal) {

    checkoutModal.addEventListener("click", evento => {

        if (evento.target === checkoutModal) {

            fecharCheckout();

        }

    });

}

// FECHAR COM A TECLA ESC

document.addEventListener("keydown", evento => {

    if (evento.key === "Escape") {

        fecharCheckout();

    }

});
// CONSULTA AUTOMÁTICA DE CEP

const campoCep = document.getElementById("cep-checkout");

if (campoCep) {

    campoCep.addEventListener("input", async () => {

        let cep = campoCep.value.replace(/\D/g, "").slice(0, 8);

        campoCep.value = cep.replace(/^(\d{5})(\d)/, "$1-$2");

        if (cep.length !== 8) return;

        try {

            const resposta = await fetch(
                `https://viacep.com.br/ws/${cep}/json/`
            );

            if (!resposta.ok) {
                throw new Error("Falha na consulta");
            }

            const endereco = await resposta.json();

            if (campoCep.value.replace(/\D/g, "") !== cep) return;

            if (endereco.erro) {
                alert("CEP não encontrado.");
                return;
            }

            document.getElementById("rua-checkout").value =
                endereco.logradouro || "";

            document.getElementById("bairro-checkout").value =
                endereco.bairro || "";

            document.getElementById("cidade-checkout").value =
                endereco.localidade || "";

            document.getElementById("estado-checkout").value =
                endereco.uf || "";

            document.getElementById("numero-checkout").focus();

        } catch (erro) {

            console.error("Erro ao consultar CEP:", erro);

            alert("Não foi possível consultar o CEP. Preencha o endereço manualmente.");

        }

    });

}
// MÁSCARA AUTOMÁTICA DE TELEFONE

const campoTelefone = document.getElementById("telefone-checkout");

if (campoTelefone) {

    campoTelefone.setAttribute("maxlength", "15");

    campoTelefone.addEventListener("input", () => {

        let telefone = campoTelefone.value
            .replace(/\D/g, "")
            .slice(0, 11);

        if (telefone.length > 10) {

            telefone = telefone.replace(
                /^(\d{2})(\d{5})(\d{4})$/,
                "($1) $2-$3"
            );

        } else if (telefone.length > 6) {

            telefone = telefone.replace(
                /^(\d{2})(\d{4})(\d{0,4})$/,
                "($1) $2-$3"
            );

        } else if (telefone.length > 2) {

            telefone = telefone.replace(
                /^(\d{2})(\d{0,4})$/,
                "($1) $2"
            );

        } else if (telefone.length > 0) {

            telefone = "(" + telefone;

        }

        campoTelefone.value = telefone;

    });

}
// =================================
// CONFIRMAÇÃO DO PEDIDO
// =================================

const formularioCheckout = document.getElementById("form-checkout");

const janelaConfirmacao = document.getElementById("pedido-confirmado");

// GERAR NÚMERO DO PEDIDO

function gerarNumeroPedido() {

    const data = new Date();

    const ano = data.getFullYear();

    const mes = String(data.getMonth() + 1).padStart(2, "0");

    const dia = String(data.getDate()).padStart(2, "0");

    const codigo = Date.now().toString(36).toUpperCase();

    return `NXR-${ano}${mes}${dia}-${codigo}`;

}

// CONFIRMAR PEDIDO

if (formularioCheckout) {

    formularioCheckout.addEventListener("submit", (evento) => {

        evento.preventDefault();

        if (carrinho.length === 0) {

            alert("Seu carrinho está vazio.");

            return;

        }

        const nome = document.getElementById("nome-checkout").value.trim();

        const telefone = document.getElementById("telefone-checkout").value.replace(/\D/g, "");

        const cep = document.getElementById("cep-checkout").value.replace(/\D/g, "");

        const pagamento = document.getElementById("pagamento-checkout").value;

        // VALIDAR NOME

        if (nome.length < 3) {

            alert("Informe seu nome corretamente.");

            return;

        }

        // VALIDAR TELEFONE

        if (telefone.length !== 10 && telefone.length !== 11) {

            alert("Informe um telefone com DDD válido.");

            return;

        }

        // VALIDAR CEP

        if (cep.length !== 8) {

            alert("Informe um CEP com 8 números.");

            return;

        }

        // VALIDAR PAGAMENTO

        if (!pagamento) {

            alert("Escolha uma forma de pagamento.");

            return;

        }

        // CALCULAR TOTAL

        const subtotal = carrinho.reduce((total, produto) => {

            return total + produto.preco * produto.quantidade;

        }, 0);

        const frete = calcularFrete(subtotal);

        const total = subtotal + frete;

        // FORMAS DE PAGAMENTO

        const formasPagamento = {

            pix: "Pix",

            cartao: "Cartão de crédito",

            boleto: "Boleto bancário"

        };

        // GERAR PEDIDO

        const numeroPedido = gerarNumeroPedido();
        // SALVAR PEDIDO NO HISTÓRICO

const novoPedido = {

    numero: numeroPedido,

    data: new Date().toISOString(),

    produtos: carrinho.map(produto => ({

        nome: produto.nome,

        imagem: produto.imagem,

        preco: produto.preco,

        quantidade: produto.quantidade

    })),

    subtotal: subtotal,

    frete: frete,

    total: total,

    pagamento: formasPagamento[pagamento],

    status: "Confirmado"

};

salvarPedidoHistorico(novoPedido);

        // PREENCHER CONFIRMAÇÃO

        document.getElementById("mensagem-pedido").textContent =
            `Obrigado, ${nome.split(" ")[0]}! Seu pedido demonstrativo foi realizado com sucesso.`;

        document.getElementById("numero-pedido").textContent =
            "#" + numeroPedido;

        document.getElementById("valor-pedido").textContent =
            formatarPreco(total);

        document.getElementById("pagamento-pedido").textContent =
            formasPagamento[pagamento];

        // LIMPAR CARRINHO

        carrinho = [];

        salvarCarrinho();

        atualizarCarrinho();

        // LIMPAR FORMULÁRIO

        formularioCheckout.reset();

        // ABRIR CONFIRMAÇÃO

        fecharCheckout();

        janelaConfirmacao.hidden = false;

        document.body.style.overflow = "hidden";

        document.getElementById("continuar-comprando").focus();

    });

}

// FECHAR CONFIRMAÇÃO

function fecharConfirmacao() {

    janelaConfirmacao.hidden = true;

    document.body.style.overflow = "";

}

// CONTINUAR COMPRANDO

document.getElementById("continuar-comprando")?.addEventListener("click", () => {

    fecharConfirmacao();

    document.getElementById("produtos").scrollIntoView({

        behavior: "smooth"

    });

});
// =================================
// HISTÓRICO DE PEDIDOS
// =================================

function carregarHistoricoPedidos() {

    try {

        const dados = JSON.parse(
            localStorage.getItem("nexoraPedidos")
        );

        return Array.isArray(dados) ? dados : [];

    } catch (erro) {

        console.error("Erro ao carregar pedidos:", erro);

        return [];

    }

}

let historicoPedidos = carregarHistoricoPedidos();

function salvarPedidoHistorico(pedido) {

    historicoPedidos.unshift(pedido);

    try {

        localStorage.setItem(
            "nexoraPedidos",
            JSON.stringify(historicoPedidos)
        );

    } catch (erro) {

        console.error("Erro ao salvar pedido:", erro);

        alert("Não foi possível salvar o histórico neste navegador.");

    }

}
// =================================
// EXIBIR HISTÓRICO DE PEDIDOS
// =================================

const modalPedidos = document.getElementById("modal-pedidos");

const listaPedidos = document.getElementById("lista-pedidos");

// EXIBIR PEDIDOS

function mostrarHistoricoPedidos() {

    listaPedidos.innerHTML = "";

    // HISTÓRICO VAZIO

    if (historicoPedidos.length === 0) {

        listaPedidos.innerHTML = `
            <div class="pedidos-vazios">

                <i class="fa-solid fa-box-open"></i>

                <h3>Nenhum pedido realizado</h3>

                <p>Suas próximas compras aparecerão aqui.</p>

            </div>
        `;

        return;

    }

    // PERCORRER PEDIDOS

    historicoPedidos.forEach(pedido => {

        const card = document.createElement("article");

        card.className = "pedido-card";

        const dataFormatada = new Date(
            pedido.data
        ).toLocaleString("pt-BR");

        // ESTRUTURA DO PEDIDO

        card.innerHTML = `
            <div class="pedido-header">

                <div>

                    <div class="pedido-numero"></div>

                    <div class="pedido-data"></div>

                </div>

                <span class="pedido-status">
                    <i class="fa-solid fa-check-circle"></i>
                    Confirmado
                </span>

            </div>

            <div class="pedido-produtos"></div>

            <div class="pedido-footer">

                <div class="pedido-pagamento"></div>

                <div class="pedido-total"></div>

            </div>
        `;

        card.querySelector(".pedido-numero").textContent =
            "#" + pedido.numero;

        card.querySelector(".pedido-data").textContent =
            dataFormatada;

        card.querySelector(".pedido-pagamento").textContent =
            "Pagamento: " + pedido.pagamento;

        card.querySelector(".pedido-total").textContent =
            formatarPreco(pedido.total);

        // EXIBIR PRODUTOS COMPRADOS

        pedido.produtos.forEach(produto => {

            const item = document.createElement("div");

            item.className = "pedido-produto";

            item.innerHTML = `
                <img alt="">

                <div>

                    <h4></h4>

                    <p class="pedido-quantidade"></p>

                    <p class="pedido-preco"></p>

                </div>
            `;

            item.querySelector("img").src = produto.imagem;

            item.querySelector("img").alt = produto.nome;

            item.querySelector("h4").textContent =
                produto.nome;

            item.querySelector(".pedido-quantidade").textContent =
                "Quantidade: " + produto.quantidade;

            item.querySelector(".pedido-preco").textContent =
                formatarPreco(
                    produto.preco * produto.quantidade
                );

            card.querySelector(".pedido-produtos").appendChild(item);

        });

        listaPedidos.appendChild(card);

    });

}

// ABRIR JANELA DE PEDIDOS

function abrirHistoricoPedidos() {

    historicoPedidos = carregarHistoricoPedidos();

    mostrarHistoricoPedidos();

    modalPedidos.hidden = false;

    document.body.style.overflow = "hidden";

    document.getElementById("fechar-pedidos").focus();

}

// FECHAR JANELA DE PEDIDOS

function fecharHistoricoPedidos() {

    if (modalPedidos.hidden) return;

    modalPedidos.hidden = true;

    document.body.style.overflow = "";

    document.getElementById("abrir-pedidos").focus();

}

// BOTÃO DO MENU

document.getElementById("abrir-pedidos")
    ?.addEventListener("click", abrirHistoricoPedidos);

// BOTÃO FECHAR

document.getElementById("fechar-pedidos")
    ?.addEventListener("click", fecharHistoricoPedidos);

// FECHAR CLICANDO FORA

modalPedidos.addEventListener("click", evento => {

    if (evento.target === modalPedidos) {

        fecharHistoricoPedidos();

    }

});

// FECHAR COM A TECLA ESC

document.addEventListener("keydown", evento => {

    if (evento.key === "Escape") {

        fecharHistoricoPedidos();

    }

});
// CARREGAR PRODUTOS DO SUPABASE

async function carregarProdutos() {
    try {
        const dados = await buscarProdutosSupabase();

        produtos.splice(0, produtos.length, ...dados);
        // SINCRONIZAR CARRINHO COM O BANCO

let estoqueAlterado = false;

carrinho = carrinho.map(item => {

    const produtoAtual = produtos.find(
        produto => produto.id === item.id
    );

    if (!produtoAtual || produtoAtual.estoque <= 0) {
        estoqueAlterado = true;
        return null;
    }

    const quantidade = Math.min(
        item.quantidade,
        produtoAtual.estoque
    );

    if (quantidade !== item.quantidade) {
        estoqueAlterado = true;
    }

    return {
        ...produtoAtual,
        quantidade: quantidade
    };

}).filter(item => item !== null);

atualizarCarrinho();

if (estoqueAlterado) {
    alert("Seu carrinho foi atualizado conforme o estoque disponível.");
}
        dados.forEach(produto => {
            informacoesProdutos[produto.imagem] = {
                descricao: produto.descricao,
                especificacoes: produto.especificacoes
            };
        });

        const filtroAtivo = document.querySelector(".filtro.ativo");

        mostrarProdutos(
            filtroAtivo ? filtroAtivo.dataset.categoria : "Todos"
        );

        atualizarFavoritos();

        console.log("Produtos carregados do Supabase:", dados.length);

    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);
    }
}

carregarProdutos();
