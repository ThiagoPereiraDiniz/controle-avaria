const mongoose = require("mongoose");

const ProdutoSchema = new mongoose.Schema({
  codigo: { type: String, required: true, unique: true },
  nome: { type: String, required: true },
  setor: { type: String, required: true },
  preco: { type: Number, required: true },
  foto: { type: String, default: null },
  status: { type: String, default: "normal" },
  criadoEm: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Produto", ProdutoSchema);
