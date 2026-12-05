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
        id: Number(produto.id),
        nome: produto.nome,
        categoria: produto.categoria,
        preco: Number(produto.preco),
        precoAntigo: Number(produto.preco_antigo),
        imagem: produto.imagem,
        selo: produto.selo,
        descricao: produto.descricao,
        especificacoes: produto.especificacoes || [],
        estoque: Number(produto.estoque)
    }));
}
