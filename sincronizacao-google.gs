/*
  SINCRONIZAÇÃO DA BIBLIOTECA COM O GOOGLE
  1. Crie uma planilha nova no Google Planilhas (pode chamar "Minha biblioteca").
  2. Menu Extensões > Apps Script. Apague o que estiver lá e cole TODO este arquivo.
  3. Troque o valor de CHAVE abaixo por uma senha longa só sua (letras e números).
  4. Clique em Implantar > Nova implantação > tipo "App da Web".
     - Executar como: Eu
     - Quem tem acesso: Qualquer pessoa
     Autorize quando o Google pedir e copie a URL que termina em /exec.
  5. No programa: aba Painel > Sincronização. Cole a URL e a chave, marque
     "Sincronizar automaticamente" e toque em Salvar e depois em Sincronizar agora.
  Faça o mesmo no celular e no computador (mesma URL e mesma chave).
  A planilha mostra a lista de livros na aba "Livros" (somente leitura: edite no programa).
*/
const CHAVE = "TROQUE-ESTA-CHAVE-POR-UMA-SENHA-LONGA";

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.chave !== CHAVE) return saida({ ok: false, erro: "chave inválida" });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let dados = ss.getSheetByName("_dados") || ss.insertSheet("_dados");
    if (b.acao === "ler") {
      const txt = dados.getDataRange().getValues().map(r => r[0]).join("");
      return saida({ ok: true, dados: txt ? JSON.parse(txt) : null });
    }
    if (b.acao === "salvar") {
      const txt = JSON.stringify(b.dados), T = 40000, linhas = [];
      for (let i = 0; i < txt.length; i += T) linhas.push([txt.slice(i, i + T)]);
      dados.clearContents();
      dados.getRange(1, 1, linhas.length, 1).setValues(linhas);
      dados.hideSheet();
      escreverLivros(ss, b.dados);
      return saida({ ok: true });
    }
    return saida({ ok: false, erro: "ação desconhecida" });
  } catch (err) {
    return saida({ ok: false, erro: String(err) });
  }
}

function saida(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function escreverLivros(ss, d) {
  const sh = ss.getSheetByName("Livros") || ss.insertSheet("Livros", 0);
  const cols = ["titulo", "subtitulo", "autores", "editora", "data", "paginas", "idioma", "isbn13",
                "categorias", "status", "minha_nota", "local", "emprestado", "devolver_ate"];
  const est = {};
  (d.estantes || []).forEach(e => est[e.id] = e.nome);
  const linhas = (d.livros || []).map(l =>
    cols.map(c => (l[c] == null ? "" : String(l[c]))).concat([est[l.estante] || "", l.prateleira || ""]));
  sh.clearContents();
  sh.getRange(1, 1, Math.max(linhas.length + 1, 1), cols.length + 2).setNumberFormat("@");
  sh.getRange(1, 1, 1, cols.length + 2).setValues([cols.concat(["estante", "prateleira"])]);
  if (linhas.length) sh.getRange(2, 1, linhas.length, cols.length + 2).setValues(linhas);
}
