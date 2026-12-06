const SUPABASE_URL = "https://pttxjkwadyoxcazaggol.supabase.co";

const SUPABASE_KEY = "sb_publishable_w_lOblWf_2NOtsiwy4Zp1w_yKAecX1Z";
async function buscarProdutosSupabase() {
    const resposta = await fetch(
        `${SUPABASE_URL}/rest/v1/produtos?select=*&order=id.asc`,
        {
            headers: {
                apikey: SUPABASE_KEY
            }
        }
    );

    if (!resposta.ok) {
        throw new Error(
            `Erro HTTP: ${resposta.status}`
        );
    }

    const dados = await resposta.json();
return dados.map(produto => ({
    id: validarInteiro(produto.id),
    nome: String(produto.nome ?? ""),
    categoria: String(produto.categoria ?? ""),
    preco: validarNumero(produto.preco, NaN),
    precoAntigo: validarNumero(produto.preco_antigo),
    imagem: validarImagem(produto.imagem),
    selo: String(produto.selo ?? ""),
    descricao: String(produto.descricao ?? ""),
    especificacoes: Array.isArray(produto.especificacoes)
        ? produto.especificacoes.map(item => String(item))
        : [],
    estoque: validarInteiro(produto.estoque)
})).filter(produto =>
    produto.id > 0 &&
    produto.nome.trim() !== "" &&
    Number.isFinite(produto.preco)
);
    
}
