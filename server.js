require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const connectDB = require("./config/db");

const Produto = require("./models/Produto");
const Avaria = require("./models/Avaria");
const { gerarCSV, gerarPDF } = require("./utils/export");

const app = express();
connectDB(); // Conecta ao MongoDB

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "public")));

// ====== Upload Config ======
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// ====== Rotas ======

// Listar produtos
app.get("/produtos", async (req, res) => {
  const produtos = await Produto.find();
  res.json(produtos);
});

// Criar produto
app.post("/produtos", upload.single("foto"), async (req, res) => {
  try {
    const { codigo, nome, setor, preco } = req.body;
    const existente = await Produto.findOne({ codigo });
    if (existente) return res.status(400).json({ error: "Código já existe!" });

    const foto = req.file ? `/uploads/${req.file.filename}` : null;
    const novo = new Produto({ codigo, nome, setor, preco, foto });
    await novo.save();
    res.json(novo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Registrar avaria
app.post("/avarias", upload.single("foto"), async (req, res) => {
  try {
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
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Editar produto
app.put("/produtos/:id", async (req, res) => {
  try {
    const produto = await Produto.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!produto) return res.status(404).json({ error: "Produto não encontrado" });
    res.json(produto);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Excluir produto
app.delete("/produtos/:id", async (req, res) => {
  try {
    await Produto.findByIdAndDelete(req.params.id);
    await Avaria.deleteMany({ produto: req.params.id });
    res.json({ message: "Produto removido" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Exportar CSV
app.get("/export/csv", async (req, res) => {
  const produtos = await Produto.find();
  const avarias = await Avaria.find();
  const csv = gerarCSV(produtos, avarias);
  const filePath = path.join(__dirname, "relatorio.csv");
  fs.writeFileSync(filePath, csv);
  res.download(filePath, "relatorio.csv");
});

// Exportar PDF
app.get("/export/pdf", async (req, res) => {
  const produtos = await Produto.find();
  const avarias = await Avaria.find();
  const filePath = path.join(__dirname, "relatorio.pdf");
  gerarPDF(produtos, avarias, filePath)
    .then(() => res.download(filePath, "relatorio.pdf"))
    .catch(err => res.status(500).json({ error: err.message }));
});

// Resetar base
app.post("/reset", async (req, res) => {
  try {
    await Produto.deleteMany({});
    await Avaria.deleteMany({});
    res.json({ message: "Base resetada" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Servidor rodando em http://localhost:${PORT}`));
