let carrinho = [];
let produtoAtual = null;
let logado = false;
let notaSelecionada = 0;

function mostrarToast(msg, tempo=2200){
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"), tempo);
}

function scrollProdutos(dir){
  document.getElementById("listaProdutos").scrollLeft += dir*350;
}

function abrirModalProduto(nome, preco){
  produtoAtual = {nome, preco};
  document.getElementById("modalProduto").style.display="flex";
  document.getElementById("modalNomeProduto").textContent = nome;
  document.getElementById("modalPrecoProduto").textContent = `R$ ${preco.toFixed(2)}`;
}

function fecharModalProduto(){
  document.getElementById("modalProduto").style.display="none";
  produtoAtual = null;
}

function addCarrinho(tam){
  carrinho.push({...produtoAtual, tamanho:tam});
  renderCarrinho();
  fecharModalProduto();
  mostrarToast(`✅ ${produtoAtual.nome} (${tam}) adicionado`);
}

function renderCarrinho(){
  const ul = document.getElementById("listaCarrinho");
  ul.innerHTML="";
  let total=0;
  carrinho.forEach((item,i)=>{
    total+=item.preco;
    ul.innerHTML+=`<li>${item.nome} | ${item.tamanho} | R$ ${item.preco.toFixed(2)} 
    <button class="remover" onclick="removerDoCarrinho(${i})">Remover</button></li>`;
  });
  document.getElementById("total").textContent=`Total: R$ ${total.toFixed(2)}`;
  document.getElementById("cartCount").textContent=carrinho.length;
}

function removerDoCarrinho(i){
  mostrarToast(`❌ ${carrinho[i].nome} removido`);
  carrinho.splice(i,1);
  renderCarrinho();
}

function abrirPix(){
  if(!carrinho.length) return alert("Carrinho vazio");
  if(!logado) return abrirLogin();
  const total = carrinho.reduce((s,i)=>s+i.preco,0).toFixed(2);
  document.getElementById("qrPix").src=`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=RD MULTIMARCAS R$ ${total}`;
  document.getElementById("modalPix").style.display="flex";
}

function fecharPix(){ document.getElementById("modalPix").style.display="none"; }

function abrirLogin(){ document.getElementById("modalLogin").style.display="flex"; }
function fecharLogin(){ document.getElementById("modalLogin").style.display="none"; }

function fazerLogin(){
  const usuario = document.getElementById("loginUsuario").value.trim();
  const senha = document.getElementById("loginSenha").value.trim();
  if(!usuario||!senha){alert("Preencha usuário e senha!");return;}
  logado=true;
  fecharLogin();
  mostrarToast(`✅ Bem-vindo, ${usuario}!`);
  abrirPix();
}

// ================= ANIMAÇÃO DE ENTRADA DOS CARDS =================
window.addEventListener('DOMContentLoaded', () => {
  const cards = document.querySelectorAll('.card');
  cards.forEach((card, i) => {
    setTimeout(() => {
      card.style.opacity = 1;
      card.style.transform = 'translateY(0)';
    }, i*100);
  });

  // estrelas avaliação pós-compra
  const estrelas = document.querySelectorAll('.estrela');
  estrelas.forEach(star=>{
    star.addEventListener('click',()=>{
      notaSelecionada = parseInt(star.dataset.value);
      estrelas.forEach(s=>{
        s.classList.toggle('selected', parseInt(s.dataset.value)<=notaSelecionada);
      });
    });
  });
});

// ================= ENVIAR AVALIAÇÃO =================
function enviarAvaliacao(){
  const comentario = document.getElementById("comentario").value.trim();
  if(notaSelecionada===0){alert("Selecione a nota!");return;}
  mostrarToast(`⭐ Avaliação enviada! (${notaSelecionada} estrelas)`);
  document.getElementById("comentario").value="";
  notaSelecionada=0;
  document.querySelectorAll('.estrela').forEach(s=>s.classList.remove('selected'));
}

function enviarPedidoWhats() {
  const nome = document.getElementById("clienteNome").value.trim();
  const endereco = document.getElementById("clienteEndereco").value.trim();

  if (!nome || !endereco) {
    alert("Preencha nome completo e endereço!");
    return;
  }

  let mensagem = `🛍️ *NOVO PEDIDO - RD MULTIMARCAS*%0A%0A`;
  mensagem += `👤 Cliente: ${nome}%0A`;
  mensagem += `📍 Endereço: ${endereco}%0A%0A`;
  mensagem += `📦 Itens:%0A`;

  let total = 0;
  carrinho.forEach(item => {
    mensagem += `• ${item.nome} (Tam ${item.tamanho}) - R$ ${item.preco.toFixed(2)}%0A`;
    total += item.preco;
  });

  mensagem += `%0A💰 Total: R$ ${total.toFixed(2)}`;

  const telefone = "5511939449778";
  const url = `https://wa.me/${telefone}?text=${mensagem}`;

  // Marca que o pedido foi enviado
  sessionStorage.setItem("pedidoEnviado", "true");

  window.open(url, "_blank");
}

window.addEventListener("focus", () => {
  if (sessionStorage.getItem("pedidoEnviado") === "true") {
    sessionStorage.removeItem("pedidoEnviado");
    abrirPix();
  }
});

function abrirPix() {
  if (!carrinho || carrinho.length === 0) {
    alert("Adicione produtos ao carrinho antes de pagar.");
    return;
  }

  const total = carrinho.reduce((s, i) => s + i.preco, 0).toFixed(2);
  const chavePix = "518.933.148-20";

  const payload = `RD MULTIMARCAS | Total R$ ${total} | Pix ${chavePix}`;

  const qr = document.getElementById("qrPix");
  qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(payload)}`;

  document.getElementById("modalPix").style.display = "flex";

  // marca pagamento como pendente
  sessionStorage.setItem("pagamento", "pendente");
}
function confirmarPagamento() {
  sessionStorage.setItem("pagamento", "confirmado");

  document.getElementById("modalPix").style.display = "none";

  const toast = document.getElementById("toast");
  toast.textContent = "✅ Pagamento confirmado! Obrigado pela compra.";
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);

  // limpa carrinho (opcional, padrão loja grande)
  carrinho = [];
  renderCarrinho();
}


