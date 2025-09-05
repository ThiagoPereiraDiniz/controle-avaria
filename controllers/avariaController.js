const Avaria = require("../models/Avaria");
const Produto = require("../models/Produto");

exports.registrarAvaria = async (req, res) => {
  const { produtoId, descricao, desconto, responsavel } = req.body;
  const produto = await Produto.findById(produtoId);
  if (!produto) return res.status(404).json({ error: "Produto não encontrado" });

  const avaria = new Avaria({
    produto: produto._id,
    descricao,
    desconto,
    responsavel,
    foto: req.file ? `/uploads/${req.file.filename}` : null,
  });
  await avaria.save();

  produto.status = "avariado";
  await produto.save();

  res.json(avaria);
};
