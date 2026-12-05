const SUPABASE_URL = "https://pttxjkwadyoxcazaggol.supabase.co";

const SUPABASE_KEY = "sb_publishable_w_lOblWf_2NOtsiwy4Zp1w_yKAecX1Z";
async function testarConexao() {
    try {
        const resposta = await fetch(
            `${SUPABASE_URL}/rest/v1/produtos?select=*`,
            {
                headers: {
                    apikey: SUPABASE_KEY
                }
            }
        );

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        const dados = await resposta.json();

        console.log("Conexão realizada com sucesso!");
        console.table(dados);

        alert("Conexão com Supabase realizada! " + dados.length + " produtos encontrados.");

    } catch (erro) {
        console.error("Erro na conexão:", erro);

        alert("Erro na conexão: " + erro.message);
    }
}

testarConexao();
