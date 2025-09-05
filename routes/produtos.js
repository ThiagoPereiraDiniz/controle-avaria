const express = require("express");
const router = express.Router();
const Produto = require("../models/Produto");
const multer = require("multer");

// Upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Criar ou atualizar produto
router.post("/", upload.single("foto"), async (req, res) => {
  try {
    const { codigo, nome, setor, preco } = req.body;
    let produto = await Produto.findOne({ codigo });

    if (produto) {
      produto.nome = nome;
      produto.setor = setor;
      produto.preco = preco;
      if (req.file) produto.foto = req.file.filename;
    } else {
      produto = new Produto({ codigo, nome, setor, preco, foto: req.file ? req.file.filename : null });
    }

    await produto.save();
    res.json(produto);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar todos
router.get("/", async (req, res) => {
  const produtos = await Produto.find();
  res.json(produtos);
});

// Editar produto
router.put("/:codigo", async (req, res) => {
  try {
    const produto = await Produto.findOneAndUpdate({ codigo: req.params.codigo }, req.body, { new: true });
    if (!produto) return res.status(404).json({ error: "Produto não encontrado" });
    res.json(produto);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Deletar produto
router.delete("/:codigo", async (req, res) => {
  try {
    await Produto.deleteOne({ codigo: req.params.codigo });
    res.json({ message: "Produto removido" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
