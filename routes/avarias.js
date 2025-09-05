const express = require("express");
const router = express.Router();
const Avaria = require("../models/Avaria");
const Produto = require("../models/Produto");
const multer = require("multer");

// Upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Registrar avaria
router.post("/:produtoId", upload.single("foto"), async (req, res) => {
  try {
    const { produtoId } = req.params;
    const { descricao, desconto, responsavel } = req.body;

    const produto = await Produto.findById(produtoId);
    if (!produto) return res.status(404).json({ error: "Produto não encontrado" });

    const avaria = new Avaria({
      produto: produto._id,
      descricao,
      desconto,
      responsavel,
      foto: req.file ? req.file.filename : null
    });
    await avaria.save();

    produto.status = "avariado";
    await produto.save();

    res.json(avaria);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
