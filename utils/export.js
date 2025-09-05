const PDFDocument = require("pdfkit");
const fs = require("fs");

function gerarCSV(produtos, avarias) {
  const header = ["codigo","nome","setor","status","preco","descricao_avaria","desconto","responsavel","data"];
  const linhas = produtos.map(p => {
    const av = avarias.filter(a => String(a.produto) === String(p._id)).pop();
    return [
      p.codigo,
      p.nome,
      p.setor,
      p.status,
      p.preco.toFixed(2),
      av ? av.descricao : "",
      av ? av.desconto : "",
      av ? av.responsavel : "",
      av ? av.criadoEm.toISOString() : ""
    ].join(";");
  });
  return [header.join(";"), ...linhas].join("\n");
}

function gerarPDF(produtos, avarias, filePath) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument();
      doc.pipe(fs.createWriteStream(filePath));

      doc.fontSize(18).text("Relatório de Produtos com Avaria", { align: "center" });
      doc.moveDown();

      produtos.forEach(p => {
        const av = avarias.filter(a => String(a.produto) === String(p._id)).pop();
        doc.fontSize(12).text(`Código: ${p.codigo} | Nome: ${p.nome} | Status: ${p.status}`);
        if (av) {
          doc.fontSize(10).text(`Avaria: ${av.descricao} | Desconto: ${av.desconto}% | Responsável: ${av.responsavel} | Data: ${av.criadoEm.toLocaleString()}`);
        }
        doc.moveDown();
      });

      doc.end();
      doc.on("finish", resolve);
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { gerarCSV, gerarPDF };
