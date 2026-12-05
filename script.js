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
            ${produto.selo}
            </span>

            <div class="imagem-produto">
            <img src="${produto.imagem}"
            alt="${produto.nome}"
            loading="lazy">
            </div>

            <div class="info-produto">

            <span class="categoria-produto">
            ${produto.categoria}
            </span>

            <h3>${produto.nome}</h3>

            <p class="preco-antigo">
            ${formatarPreco(produto.precoAntigo)}
            </p>

            <p class="preco-atual">
            ${formatarPreco(produto.preco)}
            </p>

            <button class="btn-comprar"
            data-id="${produto.id}">

            <i class="fa-solid fa-cart-shopping"></i>
            Adicionar ao carrinho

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

    const existente = carrinho.find(item => item.id === id);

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

            <img src="${produto.imagem}"
            alt="${produto.nome}">

            <div class="item-info">

            <h3>${produto.nome}</h3>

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
