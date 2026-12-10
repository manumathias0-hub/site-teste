/* ===== DADOS DO NEGÓCIO: TROQUE AQUI ===== */
const NOME_HAMBURGUERIA = "[NOME DA HAMBURGUERIA]";
const NUMERO_WHATSAPP = "11999999999"; // só números, com DDD

/* ===== CARDÁPIO: para mudar preço ou texto, edite aqui ===== */
const cardapio = [
  { nome: "Smash Clássico", preco: 28, categoria: "Smash", descricao: "Pão brioche, smash 90g, queijo prato, alface, tomate e molho da casa" },
  { nome: "Smash Duplo", preco: 36, categoria: "Smash", descricao: "Dois smash 90g, queijo cheddar, bacon crocante e cebola caramelizada" },
  { nome: "Smash Bacon", preco: 34, categoria: "Smash", descricao: "Smash 90g, queijo cheddar, bacon, alface e maionese defumada" },
  { nome: "Veggie Burger", preco: 30, categoria: "Veggie", descricao: "Hambúrguer vegetal, queijo, alface, tomate e molho verde" },
  { nome: "Frango Crocante", preco: 32, categoria: "Frango", descricao: "Frango empanado crocante, queijo, alface e molho barbecue" },
  { nome: "Batata Rústica", preco: 18, categoria: "Acompanhamentos", descricao: "Batata com páprica e alecrim" },
  { nome: "Batata com Cheddar e Bacon", preco: 24, categoria: "Acompanhamentos", descricao: "" },
  { nome: "Onion Rings", preco: 16, categoria: "Acompanhamentos", descricao: "" },
  { nome: "Refrigerante Lata", preco: 6, categoria: "Bebidas", descricao: "" },
  { nome: "Suco Natural", preco: 10, categoria: "Bebidas", descricao: "" },
  { nome: "Milkshake de Ovomaltine", preco: 18, categoria: "Bebidas", descricao: "" },
  { nome: "Combo Casal", preco: 69, categoria: "Combos", descricao: "2 Smash Clássico + batata grande + 2 refrigerantes" },
  { nome: "Combo Família", preco: 119, categoria: "Combos", descricao: "4 Smash Duplo + 2 batatas grandes + refrigerante 1,5L" }
];
const categorias = ["Todos", "Smash", "Frango", "Veggie", "Acompanhamentos", "Bebidas", "Combos"];

let carrinho = [];            // lista de { nome, preco, quantidade }
let categoriaAtual = "Todos";

/* Formata número como dinheiro: 28 vira "R$ 28,00" */
function formatarPreco(valor) {
  return "R$ " + valor.toFixed(2).replace(".", ",");
}

/* Cria o HTML de um cartão de produto */
function criarCartao(produto) {
  return `<article class="cartao">
    <h3>${produto.nome}</h3>
    <p>${produto.descricao}</p>
    <p class="preco">${formatarPreco(produto.preco)}</p>
    <button class="botao botao-pequeno" onclick="adicionarAoCarrinho('${produto.nome}')">Adicionar</button>
  </article>`;
}

/* ===== CARDÁPIO: filtro por categoria + busca por nome ===== */
function mostrarCardapio() {
  const texto = document.getElementById("busca").value.toLowerCase();
  const filtrados = cardapio.filter(function (produto) {
    const categoriaOk = categoriaAtual === "Todos" || produto.categoria === categoriaAtual;
    return categoriaOk && produto.nome.toLowerCase().includes(texto);
  });
  document.getElementById("lista-cardapio").innerHTML =
    filtrados.length ? filtrados.map(criarCartao).join("") : "<p>Nenhum item encontrado.</p>";
}

function mostrarFiltros() {
  const caixa = document.getElementById("filtros");
  caixa.innerHTML = categorias.map(function (nome) {
    return `<button class="${nome === categoriaAtual ? "ativo" : ""}" onclick="escolherCategoria('${nome}')">${nome}</button>`;
  }).join("");
}

function escolherCategoria(nome) {
  categoriaAtual = nome;
  mostrarFiltros();
  mostrarCardapio();
}

/* ===== CARRINHO ===== */
function adicionarAoCarrinho(nome) {
  const existente = carrinho.find(function (item) { return item.nome === nome; });
  if (existente) {
    existente.quantidade++;
  } else {
    const produto = cardapio.find(function (p) { return p.nome === nome; });
    carrinho.push({ nome: produto.nome, preco: produto.preco, quantidade: 1 });
  }
  mostrarCarrinho();
}

function mudarQuantidade(nome, mudanca) {
  const item = carrinho.find(function (i) { return i.nome === nome; });
  item.quantidade += mudanca;
  if (item.quantidade <= 0) removerItem(nome); else mostrarCarrinho();
}

function removerItem(nome) {
  carrinho = carrinho.filter(function (item) { return item.nome !== nome; });
  mostrarCarrinho();
}

function calcularTotal() {
  return carrinho.reduce(function (soma, item) { return soma + item.preco * item.quantidade; }, 0);
}

function mostrarCarrinho() {
  const caixa = document.getElementById("itens-carrinho");
  caixa.innerHTML = carrinho.length ? carrinho.map(function (item) {
    return `<div class="item-carrinho">
      <span>${item.nome}</span>
      <span>
        <button onclick="mudarQuantidade('${item.nome}', -1)">-</button>
        ${item.quantidade}
        <button onclick="mudarQuantidade('${item.nome}', 1)">+</button>
        <button onclick="removerItem('${item.nome}')">x</button>
      </span>
      <span>${formatarPreco(item.preco * item.quantidade)}</span>
    </div>`;
  }).join("") : "<p>Seu pedido está vazio.</p>";
  document.getElementById("total-carrinho").textContent = formatarPreco(calcularTotal());
}

/* ===== FINALIZAR NO WHATSAPP ===== */
function finalizarPedido() {
  const aviso = document.getElementById("aviso-carrinho");
  const nomeCliente = document.getElementById("nome-cliente").value.trim();
  const tipo = document.getElementById("tipo-entrega").value;
  const endereco = document.getElementById("endereco-cliente").value.trim();

  if (carrinho.length === 0) { aviso.textContent = "Adicione itens ao pedido."; return; }
  if (nomeCliente === "") { aviso.textContent = "Digite seu nome."; return; }
  if (tipo === "entrega" && endereco === "") { aviso.textContent = "Digite o endereço de entrega."; return; }
  aviso.textContent = "";

  let mensagem = `Olá! Quero fazer um pedido na ${NOME_HAMBURGUERIA}.\n\nCliente: ${nomeCliente}\n\n`;
  carrinho.forEach(function (item) {
    mensagem += `${item.quantidade}x ${item.nome} - ${formatarPreco(item.preco * item.quantidade)}\n`;
  });
  mensagem += `\nTotal: ${formatarPreco(calcularTotal())}\n`;
  mensagem += tipo === "entrega" ? `Entrega em: ${endereco}` : "Retirada no local";

  window.open(`https://wa.me/55${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensagem)}`, "_blank");
}

/* ===== ABERTO OU FECHADO: terça (2) a domingo (0), das 18h às 23h ===== */
function atualizarStatus() {
  const agora = new Date();
  const dia = agora.getDay();   // 0 = domingo, 1 = segunda
  const hora = agora.getHours();
  const aberto = dia !== 1 && hora >= 18 && hora < 23;
  const elemento = document.getElementById("status-aberto");
  elemento.textContent = aberto ? "Aberto agora" : "Fechado agora";
  elemento.className = "status " + (aberto ? "aberto" : "fechado");
}

/* ===== FORMULÁRIO DE CONTATO: valida nome e mensagem ===== */
function enviarContato(evento) {
  evento.preventDefault();
  const nome = document.getElementById("contato-nome").value.trim();
  const mensagem = document.getElementById("contato-mensagem").value.trim();
  const aviso = document.getElementById("aviso-contato");
  if (nome.length < 2) { aviso.textContent = "Digite seu nome."; return; }
  if (mensagem.length < 5) { aviso.textContent = "Escreva uma mensagem com pelo menos 5 letras."; return; }
  aviso.textContent = "Abrindo o WhatsApp para enviar sua mensagem...";
  const texto = `Olá! Meu nome é ${nome}. ${mensagem}`;
  window.open(`https://wa.me/55${NUMERO_WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank");
}

/* ===== INÍCIO: liga tudo quando a página carrega ===== */
document.getElementById("lista-combos").innerHTML =
  cardapio.filter(function (p) { return p.categoria === "Combos"; }).map(criarCartao).join("");
mostrarFiltros();
mostrarCardapio();
mostrarCarrinho();
atualizarStatus();
setInterval(atualizarStatus, 60000);

document.getElementById("busca").addEventListener("input", mostrarCardapio);
document.getElementById("botao-finalizar").addEventListener("click", finalizarPedido);
document.getElementById("formulario-contato").addEventListener("submit", enviarContato);
document.getElementById("botao-whatsapp").href = `https://wa.me/55${NUMERO_WHATSAPP}`;

// Menu mobile: abre e fecha (e fecha ao clicar em um link)
const menu = document.getElementById("menu");
document.getElementById("botao-menu").addEventListener("click", function () { menu.classList.toggle("aberto"); });
menu.addEventListener("click", function () { menu.classList.remove("aberto"); });

// Campo de endereço só aparece quando for entrega
document.getElementById("tipo-entrega").addEventListener("change", function (e) {
  document.getElementById("endereco-cliente").hidden = e.target.value !== "entrega";
});
