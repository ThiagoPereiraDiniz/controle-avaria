const Produto = require("../models/Produto");
const Avaria = require("../models/Avaria");

exports.listarProdutos = async (req, res) => {
  const produtos = await Produto.find();
  res.json(produtos);
};

exports.criarProduto = async (req, res) => {
  const { codigo, nome, setor, preco } = req.body;
  const existente = await Produto.findOne({ codigo });
  if (existente) return res.status(400).json({ error: "Código já existe!" });

  const foto = req.file ? `/uploads/${req.file.filename}` : null;
  const novo = new Produto({ codigo, nome, setor, preco, foto });
  await novo.save();
  res.json(novo);
};

exports.editarProduto = async (req, res) => {
  const produto = await Produto.findOneAndUpdate({ codigo: req.params.codigo }, req.body, { new: true });
  if (!produto) return res.status(404).json({ error: "Produto não encontrado" });
  res.json(produto);
};

exports.excluirProduto = async (req, res) => {
  await Produto.deleteOne({ codigo: req.params.codigo });
  await Avaria.deleteMany({ produto: req.params.id });
  res.json({ message: "Produto removido" });
};
