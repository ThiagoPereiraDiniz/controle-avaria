const produtoForm = document.getElementById("produtoForm");
const avariaForm = document.getElementById("avariaForm");
const produtosTable = document.querySelector("#produtosTable tbody");
const addProdutoBtn = document.getElementById("addProdutoBtn");
const exportCsv = document.getElementById("exportCsv");
const exportPdf = document.getElementById("exportPdf");
const resetBase = document.getElementById("resetBase");

const modalProduto = new bootstrap.Modal(document.getElementById("modalProduto"));
const modalAvaria = new bootstrap.Modal(document.getElementById("modalAvaria"));

// Abrir modal de avaria passando o ID correto
window.abrirModalAvaria = (produtoId) => {
  if (!produtoId) {
    Swal.fire("Erro", "Produto inválido!", "error");
    return;
  }
  avariaForm.reset();
  avariaForm.querySelector('[name="produtoId"]').value = produtoId;
  modalAvaria.show();
};

// Carregar produtos
async function carregarProdutos() {
  const res = await fetch("/produtos");
  const produtos = await res.json();
  produtosTable.innerHTML = "";

  produtos.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.codigo}</td>
      <td>${p.nome}</td>
      <td>${p.setor}</td>
      <td>R$ ${Number(p.preco).toFixed(2)}</td>
      <td>${p.status || "normal"}</td>
      <td>${p.foto ? `<img src="${p.foto}" width="50">` : "-"}</td>
      <td>
        <button class="btn btn-warning btn-sm" onclick="abrirModalAvaria('${p._id}')">Registrar Avaria</button>
        <button class="btn btn-danger btn-sm" onclick="excluirProduto('${p.codigo}')">Excluir</button>
      </td>
    `;
    produtosTable.appendChild(tr);
  });
}

// Adicionar produto
produtoForm.addEventListener("submit", async e => {
  e.preventDefault();
  const formData = new FormData(produtoForm);

  try {
    const res = await fetch("/produtos", { method: "POST", body: formData });
    const data = await res.json();
    if (res.ok) {
      modalProduto.hide();
      Swal.fire("Sucesso!", "Produto adicionado.", "success");
      carregarProdutos();
    } else {
      Swal.fire("Erro", data.error || "Ocorreu um erro", "error");
    }
  } catch (err) {
    Swal.fire("Erro", err.message, "error");
  }
});

// Registrar avaria
avariaForm.addEventListener("submit", async e => {
  e.preventDefault();
  const formData = new FormData(avariaForm);
  const produtoId = formData.get("produtoId");

  if (!produtoId) {
    Swal.fire("Erro", "Produto inválido!", "error");
    return;
  }

  try {
    const res = await fetch(`/produtos/avaria/${produtoId}`, { method: "POST", body: formData });
    const data = await res.json();
    if (res.ok) {
      modalAvaria.hide();
      Swal.fire("Sucesso!", "Avaria registrada.", "success");
      carregarProdutos();
    } else {
      Swal.fire("Erro", data.error || "Ocorreu um erro", "error");
    }
  } catch (err) {
    Swal.fire("Erro", err.message, "error");
  }
});

// Excluir produto
async function excluirProduto(codigo) {
  const confirm = await Swal.fire({
    title: "Tem certeza?",
    text: "O produto será removido!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sim",
    cancelButtonText: "Não"
  });
  if (confirm.isConfirmed) {
    await fetch(`/produtos/${codigo}`, { method: "DELETE" });
    carregarProdutos();
  }
}

// Botões principais
addProdutoBtn.addEventListener("click", () => modalProduto.show());
exportCsv.addEventListener("click", () => window.location.href = "/export/csv");
exportPdf.addEventListener("click", () => window.location.href = "/export/pdf");
resetBase.addEventListener("click", async () => {
  await fetch("/reset", { method: "POST" });
  carregarProdutos();
});

// Inicializa
carregarProdutos();
