const mongoose = require("mongoose");

const AvariaSchema = new mongoose.Schema({
  produto: { type: mongoose.Schema.Types.ObjectId, ref: "Produto", required: true },
  descricao: { type: String, required: true },
  desconto: { type: Number, required: true },
  responsavel: { type: String, required: true },
  foto: { type: String, default: null },
  criadoEm: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Avaria", AvariaSchema);
