// lógica principal - Rede Raízes do Nordeste
// Gabriel da Maia Leandro | RU: 4959776

let unidadeAtual = "recife";
let categoriaAtual = "Todos";
let modoAtual = "web";
let modoTravado = false;
let telaAtual = "login";
let bandeja = [];
let cupomAplicado = null;
let pedidoAtivo = false;
let statusAtual = 0;
let numeroPedido = 1042;
let slideAtual = 0;
let timerCarrossel = null;
let pagamentoTimer = null;
let processandoPagamento = false;
let resgatePendente = null;
let historicoResgates = [];
let fotoTempEdicao = null;

// dados da sessão (reseta ao recarregar a página)
let usuario = {
  logado: false,
  nome: "Visitante",
  email: "",
  senha: "",
  foto: "",
  pontos: 0
};

document.addEventListener("DOMContentLoaded", () => {
  carregarUnidades();
  aplicarTemaUnidade();
  montarCarrossel();
  renderizarCardapio();
  renderizarBandeja();
  renderizarRecompensas();
  renderizarHistoricoResgates();
  atualizarPerfil();
  atualizarAreaStatus();
  atualizarTravaModo();
  atualizarBarrasNavegacao();
  configurarAtalhosTeclado();
});

function configurarAtalhosTeclado() {
  document.getElementById("input-cupom").addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      aplicarCupom();
    }
  });

  document.getElementById("input-senha-gerencia").addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      confirmarTrocaGerencial();
    }
  });

  document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", e => {
      if (e.target === overlay) fecharModal(overlay.id);
    });
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay:not(.hidden)").forEach(m => fecharModal(m.id));
    }
  });
}

function atualizarBarrasNavegacao() {
  const noLogin = telaAtual === "login";
  document.getElementById("topbar").classList.toggle("hidden", noLogin);
  document.getElementById("mobile-bottom-bar").classList.toggle("hidden", noLogin);

  const mostrarTotemBar = !noLogin && modoAtual === "totem" && window.innerWidth >= 768;
  document.getElementById("totem-bar").classList.toggle("hidden", !mostrarTotemBar);
}

window.addEventListener("resize", atualizarBarrasNavegacao);

function navegarPara(tela) {
  telaAtual = tela;
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById(`view-${tela}`).classList.add("active");

  document.querySelectorAll(".nav-btn, .mobile-nav-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === tela);
  });

  atualizarBarrasNavegacao();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function limparFormularioLogin() {
  const form = document.getElementById("form-login");
  if (form) form.reset();
  document.getElementById("login-erro").textContent = "";
}

function voltarParaLogin() {
  limparFormularioLogin();
  atualizarTravaModo();
  navegarPara("login");
}

// modo Web / Totem e acesso gerencial
function nomeDoModo(modo) {
  return modo === "totem" ? "Totem de Autoatendimento" : "Site (Web)";
}

function definirModoInicial(modo) {
  if (modoTravado) return;
  aplicarModo(modo);
}

function atualizarTravaModo() {
  document.getElementById("terminal-desbloqueado").classList.toggle("hidden", modoTravado);
  document.getElementById("terminal-travado").classList.toggle("hidden", !modoTravado);
}

function aplicarModo(modo) {
  modoAtual = modo;
  const isTotem = modo === "totem";
  const nomeModo = nomeDoModo(modo);

  document.body.classList.toggle("modo-totem", isTotem);
  document.getElementById("btn-login-web").classList.toggle("active", !isTotem);
  document.getElementById("btn-login-totem").classList.toggle("active", isTotem);
  document.getElementById("subtitulo-canal").textContent = isTotem ? "Totem de Autoatendimento" : "Pedidos Online";
  document.getElementById("texto-modo-atual").textContent = nomeModo;
  document.getElementById("login-modo-travado").textContent = nomeModo;

  atualizarBarrasNavegacao();
  mostrarToast(`Modo alterado! Agora o sistema está em: ${nomeModo}`);
}

function abrirModalGerencia() {
  const destino = modoAtual === "web" ? "totem" : "web";
  document.getElementById("gerencia-modo-atual").textContent = nomeDoModo(modoAtual);
  document.getElementById("gerencia-modo-destino").textContent = nomeDoModo(destino);
  document.getElementById("btn-confirmar-gerencia").textContent =
    destino === "totem" ? "Mudar para Totem" : "Mudar para Site (Web)";
  document.getElementById("input-senha-gerencia").value = "";
  document.getElementById("erro-gerencia").textContent = "";
  document.getElementById("modal-gerencia").classList.remove("hidden");
  setTimeout(() => document.getElementById("input-senha-gerencia").focus(), 50);
}

function confirmarTrocaGerencial() {
  const senha = document.getElementById("input-senha-gerencia").value.trim();
  const erro = document.getElementById("erro-gerencia");

  if (senha !== SENHA_GERENCIAL) {
    erro.textContent = "Senha gerencial incorreta.";
    return;
  }

  const proximoModo = modoAtual === "web" ? "totem" : "web";
  fecharModal("modal-gerencia");
  aplicarModo(proximoModo);
}

function reiniciarAtendimentoTotem() {
  bandeja = [];
  cupomAplicado = null;
  pedidoAtivo = false;
  historicoResgates = [];
  usuario = { logado: false, nome: "Visitante", email: "", senha: "", foto: "", pontos: 0 };
  document.getElementById("input-cupom").value = "";
  document.getElementById("msg-cupom").textContent = "";
  document.getElementById("obs-pedido").value = "";
  document.getElementById("input-busca").value = "";
  renderizarBandeja();
  renderizarCardapio();
  renderizarHistoricoResgates();
  atualizarPerfil();
  atualizarAreaStatus();
  voltarParaLogin();
  mostrarToast("Atendimento reiniciado para o próximo cliente.");
}

// unidades e cores
function carregarUnidades() {
  const select = document.getElementById("select-unidade");
  select.innerHTML = UNIDADES.map(u => `<option value="${u.id}">${u.nome}</option>`).join("");
  select.value = unidadeAtual;
}

function trocarUnidade() {
  unidadeAtual = document.getElementById("select-unidade").value;
  aplicarTemaUnidade();
  renderizarCardapio();

  const removidos = [];
  bandeja = bandeja.filter(item => {
    const prod = CARDAPIO.find(p => p.id === item.id);
    const disponivel = prod && prod.unidades.includes(unidadeAtual) && !itemEstaEsgotado(prod);
    if (!disponivel) removidos.push(item.nome);
    return disponivel;
  });

  renderizarBandeja();

  const dados = UNIDADES.find(u => u.id === unidadeAtual);
  if (removidos.length > 0) {
    mostrarToast(`Unidade ${dados.nome}: removidos da bandeja (${removidos.join(", ")})`);
  } else {
    mostrarToast(`Unidade alterada para ${dados.nome}`);
  }
}

function aplicarTemaUnidade() {
  document.body.dataset.unidade = unidadeAtual;

  const dados = UNIDADES.find(u => u.id === unidadeAtual);
  document.getElementById("info-unidade-nome").textContent = dados.nome;
  document.getElementById("info-unidade-previsao").textContent = dados.previsao;
  document.getElementById("status-pedido-num").textContent = `Pedido #${numeroPedido} • Unidade ${dados.nome}`;
}

// carrossel
function montarCarrossel() {
  const slidesEl = document.getElementById("carousel-slides");
  const dotsEl = document.getElementById("carousel-dots");

  slidesEl.innerHTML = PROMOCOES.map((promo, i) => `
    <div class="carousel-slide ${i === 0 ? "active" : ""}">
      <div class="carousel-texto">
        <span class="promo-tag">${promo.tag}</span>
        <h2>${promo.titulo}</h2>
        <p>${promo.texto}</p>
        <button type="button" class="carousel-cta" onclick="acaoPromocao('${promo.acao}', '${promo.valor}')">
          ${promo.botaoTexto}
        </button>
      </div>
      <div class="carousel-foto">
        <img src="${promo.imagem}" alt="${promo.titulo}" onerror="this.parentElement.innerHTML='${promo.emoji}'">
      </div>
    </div>
  `).join("");

  dotsEl.innerHTML = PROMOCOES.map((_, i) => `
    <button type="button" class="carousel-dot ${i === 0 ? "active" : ""}" onclick="irParaSlide(${i})" aria-label="Slide ${i + 1}"></button>
  `).join("");

  iniciarTimerCarrossel();
}

function iniciarTimerCarrossel() {
  clearInterval(timerCarrossel);
  timerCarrossel = setInterval(() => mudarSlide(1, false), 6000);
}

function mudarSlide(direcao, manual = true) {
  slideAtual = (slideAtual + direcao + PROMOCOES.length) % PROMOCOES.length;
  atualizarSlides();
  if (manual) iniciarTimerCarrossel();
}

function irParaSlide(indice) {
  slideAtual = indice;
  atualizarSlides();
  iniciarTimerCarrossel();
}

function atualizarSlides() {
  document.querySelectorAll(".carousel-slide").forEach((s, i) => {
    s.classList.toggle("active", i === slideAtual);
  });
  document.querySelectorAll(".carousel-dot").forEach((d, i) => {
    d.classList.toggle("active", i === slideAtual);
  });
}

function acaoPromocao(acao, valor) {
  if (acao === "cupom") {
    document.getElementById("input-cupom").value = valor;
    aplicarCupom();
    mostrarToast(`Cupom ${valor} pronto na Minha Bandeja!`);
  } else if (acao === "navegar") {
    navegarPara(valor);
  }
}

// cardápio e filtros
function filtrarCategoria(categoria, botao) {
  categoriaAtual = categoria;
  document.querySelectorAll(".filtro-btn").forEach(b => b.classList.remove("active"));
  botao.classList.add("active");
  renderizarCardapio();
}

function itemEstaEsgotado(item) {
  return item.esgotadoEm.includes(unidadeAtual);
}

function lidarErroImagem(img, emoji, nome) {
  img.parentElement.innerHTML = `
    <div class="produto-fallback">
      <span>${emoji}</span>
      <small>${nome}</small>
    </div>
  `;
}

function renderizarCardapio() {
  const container = document.getElementById("lista-produtos");
  const termo = (document.getElementById("input-busca")?.value || "").trim().toLowerCase();
  const ocultarEsgotados = document.getElementById("check-ocultar-esgotados")?.checked || false;

  const filtrados = CARDAPIO.filter(item => {
    if (!item.unidades.includes(unidadeAtual)) return false;
    if (categoriaAtual === "Mais Pedidos" && !item.destaque) return false;
    if (categoriaAtual !== "Todos" && categoriaAtual !== "Mais Pedidos" && item.categoria !== categoriaAtual) return false;
    if (ocultarEsgotados && itemEstaEsgotado(item)) return false;

    if (termo) {
      const textoItem = `${item.nome} ${item.descricao} ${item.categoria}`.toLowerCase();
      if (!textoItem.includes(termo)) return false;
    }
    return true;
  });

  if (filtrados.length === 0) {
    container.innerHTML = `<p class="text-muted">Nenhum prato encontrado com esses filtros nessa unidade.</p>`;
    return;
  }

  container.innerHTML = filtrados.map(item => {
    const esgotado = itemEstaEsgotado(item);
    return `
      <article class="produto-card ${esgotado ? "esgotado" : ""}">
        <div class="produto-midia">
          ${item.destaque && !esgotado ? `<span class="selo-destaque">⭐ Mais pedido</span>` : ""}
          <img src="${item.imagem}" alt="${item.nome}" onerror="lidarErroImagem(this, '${item.emoji}', '${item.nome}')">
        </div>
        <div class="produto-corpo">
          <div>
            <span class="produto-cat">${item.categoria}</span>
            <h3>${item.nome}</h3>
            <p>${item.descricao}</p>
          </div>
          <div class="produto-rodape">
            <span class="produto-preco">${formatarMoeda(item.preco)}</span>
            ${esgotado
              ? `<span class="status-esgotado">Esgotado</span>`
              : `<button type="button" class="btn-primary" onclick="adicionarBandeja(${item.id})">+ Adicionar</button>`
            }
          </div>
        </div>
      </article>
    `;
  }).join("");
}

// bandeja e cupom
function adicionarBandeja(id) {
  const produto = CARDAPIO.find(p => p.id === id);
  if (!produto || itemEstaEsgotado(produto)) return;

  const existente = bandeja.find(item => item.id === id);
  if (existente) {
    existente.qtd++;
  } else {
    bandeja.push({ ...produto, qtd: 1 });
  }

  renderizarBandeja();
  mostrarToast(`${produto.nome} adicionado à bandeja`);
}

function alterarQtd(id, delta) {
  const item = bandeja.find(i => i.id === id);
  if (!item) return;

  item.qtd += delta;
  if (item.qtd <= 0) {
    bandeja = bandeja.filter(i => i.id !== id);
  }
  renderizarBandeja();
}

function aplicarCupom() {
  const input = document.getElementById("input-cupom");
  const msg = document.getElementById("msg-cupom");
  const codigo = input.value.trim().toUpperCase();

  if (CUPONS[codigo]) {
    cupomAplicado = { codigo, percentual: CUPONS[codigo] };
    msg.style.color = "var(--cor-sucesso)";
    msg.textContent = `Cupom ${codigo} aplicado (${cupomAplicado.percentual * 100}% OFF)!`;
  } else {
    cupomAplicado = null;
    msg.style.color = "var(--cor-erro)";
    msg.textContent = "Cupom inválido. Tente RAIZ10 ou NORDESTE15.";
  }

  renderizarBandeja();
}

function renderizarBandeja() {
  const lista = document.getElementById("bandeja-itens");
  const totalItens = bandeja.reduce((acc, item) => acc + item.qtd, 0);

  document.getElementById("badge-bandeja").textContent = totalItens;
  document.getElementById("badge-bandeja-mobile").textContent = totalItens;

  if (bandeja.length === 0) {
    lista.innerHTML = `
      <div class="bandeja-vazia">
        <p class="text-muted">Sua bandeja está vazia. Que tal escolher um prato nordestino?</p>
        <button type="button" class="btn-secondary" onclick="navegarPara('cardapio')">Ver Cardápio</button>
      </div>
    `;
  } else {
    lista.innerHTML = bandeja.map(item => `
      <div class="bandeja-item">
        <div class="bandeja-item-info">
          <div class="bandeja-thumb">
            <img src="${item.imagem}" alt="${item.nome}" onerror="this.parentElement.textContent='${item.emoji}'">
          </div>
          <div>
            <strong>${item.nome}</strong>
            <div class="text-muted">${formatarMoeda(item.preco)}</div>
          </div>
        </div>
        <div class="qtd-controle">
          <button type="button" class="qtd-btn" onclick="alterarQtd(${item.id}, -1)">-</button>
          <span class="qtd-numero">${item.qtd}</span>
          <button type="button" class="qtd-btn" onclick="alterarQtd(${item.id}, 1)">+</button>
        </div>
      </div>
    `).join("");
  }

  const subtotal = bandeja.reduce((acc, item) => acc + (item.preco * item.qtd), 0);
  const desconto = cupomAplicado ? subtotal * cupomAplicado.percentual : 0;
  const total = Math.max(0, subtotal - desconto);
  const pontosGanhos = Math.floor(total);

  document.getElementById("valor-subtotal").textContent = formatarMoeda(subtotal);
  document.getElementById("valor-desconto").textContent = `- ${formatarMoeda(desconto)}`;
  document.getElementById("valor-total").textContent = formatarMoeda(total);
  document.getElementById("pontos-previstos").textContent = usuario.logado
    ? `🎁 Você ganhará ${pontosGanhos} Pontos Raiz neste pedido`
    : `🔒 Faça login para ganhar ${pontosGanhos} Pontos Raiz neste pedido`;

  document.getElementById("totem-qtd").textContent =
    totalItens === 1 ? "1 item na bandeja" : `${totalItens} itens na bandeja`;
  document.getElementById("totem-total").textContent = formatarMoeda(total);
}

// login, conta e edição de perfil
function realizarLogin(event) {
  event.preventDefault();
  const erro = document.getElementById("login-erro");
  const aceitouLgpd = document.getElementById("check-lgpd-obrigatorio").checked;

  if (!aceitouLgpd) {
    erro.textContent = "Você precisa concordar com a Política de Privacidade (LGPD) para continuar.";
    return;
  }

  erro.textContent = "";
  const nomeInput = document.getElementById("input-nome").value.trim();
  const emailInput = document.getElementById("input-email").value.trim();
  const senhaInput = document.getElementById("input-senha").value;

  usuario.logado = true;
  usuario.nome = nomeInput || emailInput.split("@")[0];
  usuario.email = emailInput;
  usuario.senha = senhaInput;
  if (usuario.pontos === 0) usuario.pontos = 120; // saldo inicial para cliente logado

  modoTravado = true;
  atualizarTravaModo();
  atualizarPerfil();
  navegarPara("cardapio");
  mostrarToast(`Bem-vindo(a), ${usuario.nome}!`);
}

function entrarComoVisitante() {
  usuario.logado = false;
  usuario.nome = modoAtual === "totem" ? "Visitante (Totem)" : "Visitante";
  usuario.email = "";
  usuario.senha = "";
  usuario.foto = "";
  usuario.pontos = 0;

  modoTravado = true;
  atualizarTravaModo();
  atualizarPerfil();
  navegarPara("cardapio");
  mostrarToast("Continuando como Visitante (sem acúmulo de pontos)");
}

function renderizarAvatarEm(elementoId, foto) {
  const el = document.getElementById(elementoId);
  if (!el) return;
  if (foto) {
    el.innerHTML = `<img src="${foto}" alt="Foto de perfil">`;
  } else {
    el.textContent = "👤";
  }
}

function atualizarPerfil() {
  document.getElementById("perfil-nome").textContent = usuario.nome;
  document.getElementById("perfil-email").textContent = usuario.logado ? usuario.email : "Modo visitante";
  document.getElementById("perfil-saldo").textContent = `${usuario.pontos} Pontos Raiz`;
  document.getElementById("badge-pontos").textContent = usuario.pontos;

  const primeiroNome = usuario.nome.split(" ")[0];
  document.getElementById("btn-nav-conta").textContent = usuario.logado ? `👤 ${primeiroNome}` : "👤 Visitante";

  renderizarAvatarEm("perfil-avatar", usuario.foto);
  document.getElementById("btn-editar-perfil").classList.toggle("hidden", !usuario.logado);
}

function abrirModalConta() {
  renderizarAvatarEm("conta-modal-avatar", usuario.foto);
  document.getElementById("conta-modal-nome").textContent = usuario.nome;
  document.getElementById("conta-modal-email").textContent = usuario.logado ? usuario.email : "Pedido sem cadastro";

  document.getElementById("conta-acoes-logado").classList.toggle("hidden", !usuario.logado);
  document.getElementById("conta-acoes-visitante").classList.toggle("hidden", usuario.logado);
  document.getElementById("modal-conta").classList.remove("hidden");
}

function irParaContaDeModal() {
  fecharModal("modal-conta");
  navegarPara("pontos");
}

function abrirEditarDeModalConta() {
  fecharModal("modal-conta");
  abrirModalEditarPerfil();
}

function sairDaConta() {
  fecharModal("modal-conta");
  voltarParaLogin();
  mostrarToast("Você voltou para a tela de acesso.");
}

function excluirConta() {
  if (!confirm("Tem certeza que deseja excluir sua conta e apagar seus dados desta sessão (LGPD)?")) {
    return;
  }
  fecharModal("modal-conta");
  limparDadosLocais(true);
}

function abrirModalEditarPerfil() {
  if (!usuario.logado) {
    mostrarToast("Faça login para editar seu perfil.");
    return;
  }

  fotoTempEdicao = usuario.foto;
  renderizarAvatarEm("preview-foto-perfil", fotoTempEdicao);
  document.getElementById("edit-nome").value = usuario.nome;
  document.getElementById("edit-email").value = usuario.email;
  document.getElementById("edit-senha-atual").value = "";
  document.getElementById("edit-senha-nova").value = "";
  document.getElementById("input-editar-foto").value = "";
  document.getElementById("erro-editar-perfil").textContent = "";

  document.getElementById("modal-editar-perfil").classList.remove("hidden");
}

function carregarFotoPerfil(event) {
  const arquivo = event.target.files[0];
  if (!arquivo) return;

  const leitor = new FileReader();
  leitor.onload = e => {
    fotoTempEdicao = e.target.result;
    renderizarAvatarEm("preview-foto-perfil", fotoTempEdicao);
  };
  leitor.readAsDataURL(arquivo);
}

function removerFotoPerfil() {
  fotoTempEdicao = "";
  document.getElementById("input-editar-foto").value = "";
  renderizarAvatarEm("preview-foto-perfil", "");
}

function salvarEdicaoPerfil(event) {
  event.preventDefault();
  const erro = document.getElementById("erro-editar-perfil");
  const novoNome = document.getElementById("edit-nome").value.trim();
  const novoEmail = document.getElementById("edit-email").value.trim();
  const senhaAtualDigitada = document.getElementById("edit-senha-atual").value;
  const senhaNova = document.getElementById("edit-senha-nova").value;

  if (!novoNome || !novoEmail) {
    erro.textContent = "Preencha seu nome e e-mail.";
    return;
  }

  // se preencheu algum campo de senha, valida a senha anterior
  if (senhaAtualDigitada || senhaNova) {
    if (senhaAtualDigitada !== usuario.senha) {
      erro.textContent = "A senha atual informada está incorreta.";
      return;
    }
    if (senhaNova.length < 4) {
      erro.textContent = "A nova senha precisa ter pelo menos 4 caracteres.";
      return;
    }
    usuario.senha = senhaNova;
  }

  usuario.nome = novoNome;
  usuario.email = novoEmail;
  usuario.foto = fotoTempEdicao;

  atualizarPerfil();
  fecharModal("modal-editar-perfil");
  mostrarToast("Dados da conta atualizados com sucesso!");
}

// pagamento
function iniciarPagamento() {
  if (bandeja.length === 0) {
    mostrarToast("Adicione pelo menos um item antes de pagar!");
    return;
  }

  clearTimeout(pagamentoTimer);
  processandoPagamento = true;
  document.getElementById("btn-fechar-pagamento").classList.add("hidden");

  const forma = document.querySelector('input[name="pagamento"]:checked').value;
  const totalTexto = document.getElementById("valor-total").textContent;
  const conteudo = document.getElementById("pagamento-conteudo");

  conteudo.innerHTML = `
    <p>⏳ Conectando ao ambiente bancário seguro para pagamento via <strong>${forma}</strong>...</p>
    <p class="mt-16"><strong>Total a pagar:</strong> ${totalTexto}</p>
    <p class="text-muted mt-16">Aguarde um instante. Nenhum dado do seu cartão fica salvo na Rede Raízes do Nordeste.</p>
  `;
  document.getElementById("modal-pagamento").classList.remove("hidden");

  pagamentoTimer = setTimeout(() => {
    processandoPagamento = false;
    document.getElementById("btn-fechar-pagamento").classList.remove("hidden");

    conteudo.innerHTML = `
      <p>Tudo pronto para concluir o seu pagamento via <strong>${forma}</strong>.</p>
      <p class="mt-16"><strong>Total:</strong> ${totalTexto}</p>
      <div class="modal-footer" style="padding: 16px 0 0; border: none;">
        <button type="button" class="btn-secondary" onclick="finalizarPagamento(false)">Simular recusa</button>
        <button type="button" class="btn-primary" onclick="finalizarPagamento(true)">Confirmar pagamento</button>
      </div>
    `;
  }, 1100);
}

function finalizarPagamento(aprovado) {
  clearTimeout(pagamentoTimer);
  processandoPagamento = false;
  document.getElementById("btn-fechar-pagamento").classList.remove("hidden");

  const conteudo = document.getElementById("pagamento-conteudo");

  if (!aprovado) {
    conteudo.innerHTML = `
      <p style="color: var(--cor-erro); font-weight: 700;">❌ Pagamento não autorizado.</p>
      <p class="mt-16">Seus itens continuam salvos na Minha Bandeja para você tentar novamente ou escolher outra forma de pagamento.</p>
      <div class="modal-footer" style="padding: 16px 0 0; border: none;">
        <button type="button" class="btn-primary" onclick="fecharModal('modal-pagamento')">Voltar para a Bandeja</button>
      </div>
    `;
    return;
  }

  if (bandeja.length === 0) {
    fecharModal("modal-pagamento");
    return;
  }

  const subtotal = bandeja.reduce((acc, item) => acc + (item.preco * item.qtd), 0);
  const desconto = cupomAplicado ? subtotal * cupomAplicado.percentual : 0;
  const pontosGanhos = Math.floor(Math.max(0, subtotal - desconto));

  // só soma pontos se o cliente estiver logado
  if (usuario.logado) {
    usuario.pontos += pontosGanhos;
  }

  numeroPedido++;
  pedidoAtivo = true;
  statusAtual = 0;
  bandeja = [];
  cupomAplicado = null;
  document.getElementById("input-cupom").value = "";
  document.getElementById("msg-cupom").textContent = "";
  document.getElementById("obs-pedido").value = "";

  renderizarBandeja();
  atualizarPerfil();
  aplicarTemaUnidade();
  atualizarAreaStatus();
  fecharModal("modal-pagamento");
  navegarPara("pontos");

  const avisoPontos = usuario.logado
    ? `+${pontosGanhos} Pontos Raiz acumulados!`
    : "Faça login nos próximos pedidos para acumular pontos.";
  mostrarToast(`Pedido #${numeroPedido} aprovado! ${avisoPontos}`);
}

// recompensas
function renderizarRecompensas() {
  const container = document.getElementById("lista-recompensas");
  container.innerHTML = RECOMPENSAS.map(r => `
    <div class="recompensa-card">
      <div>
        <strong>${r.emoji} ${r.nome}</strong>
        <div class="text-muted">${r.pontos} Pontos Raiz</div>
      </div>
      <button type="button" class="btn-secondary" onclick="pedirConfirmacaoResgate('${r.id}')">
        Resgatar
      </button>
    </div>
  `).join("");
}

function pedirConfirmacaoResgate(id) {
  if (!usuario.logado) {
    mostrarToast("Faça login na sua conta para resgatar recompensas com Pontos Raiz.");
    return;
  }

  const premio = RECOMPENSAS.find(r => r.id === id);

  if (usuario.pontos < premio.pontos) {
    mostrarToast(`Saldo insuficiente! Faltam ${premio.pontos - usuario.pontos} pontos.`);
    return;
  }

  resgatePendente = premio;
  const saldoRestante = usuario.pontos - premio.pontos;

  document.getElementById("conteudo-confirmar-resgate").innerHTML = `
    <p>Deseja trocar seus pontos por <strong>${premio.emoji} ${premio.nome}</strong>?</p>
    <div class="gerencia-status-box mt-16">
      <p>Custo do resgate: <strong>${premio.pontos} Pontos Raiz</strong></p>
      <p>Saldo após a troca: <strong>${saldoRestante} Pontos Raiz</strong></p>
    </div>
  `;
  document.getElementById("modal-confirmar-resgate").classList.remove("hidden");
}

function confirmarResgate() {
  if (!resgatePendente) return;
  const premio = resgatePendente;

  if (usuario.pontos < premio.pontos) {
    fecharModal("modal-confirmar-resgate");
    mostrarToast("Saldo insuficiente.");
    return;
  }

  usuario.pontos -= premio.pontos;
  const codigo = `RAIZ-${Math.floor(1000 + Math.random() * 9000)}`;
  const agora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  historicoResgates.unshift({
    emoji: premio.emoji,
    nome: premio.nome,
    codigo,
    hora: agora
  });
  historicoResgates = historicoResgates.slice(0, 10);

  resgatePendente = null;
  atualizarPerfil();
  renderizarHistoricoResgates();
  fecharModal("modal-confirmar-resgate");
  mostrarToast(`Resgatado: ${premio.nome}! Código ${codigo}`);
}

function renderizarHistoricoResgates() {
  const container = document.getElementById("lista-resgates");

  if (historicoResgates.length === 0) {
    container.innerHTML = `<p class="text-muted">Nenhum resgate feito ainda nesta sessão.</p>`;
    return;
  }

  container.innerHTML = `
    <div class="resgate-historico-lista">
      ${historicoResgates.map(item => `
        <div class="resgate-item">
          <div>
            <strong>${item.emoji} ${item.nome}</strong>
            <div class="text-muted">Resgatado às ${item.hora}</div>
          </div>
          <span class="resgate-codigo">${item.codigo}</span>
        </div>
      `).join("")}
    </div>
  `;
}

// status do pedido
function atualizarAreaStatus() {
  document.getElementById("status-vazio").classList.toggle("hidden", pedidoAtivo);
  document.getElementById("status-ativo").classList.toggle("hidden", !pedidoAtivo);
  if (pedidoAtivo) atualizarTimeline();
}

function avancarStatus() {
  if (!pedidoAtivo) return;

  if (statusAtual === 2) {
    statusAtual = 4;
    atualizarTimeline();
    document.getElementById("texto-entregue-num").textContent =
      `O pedido #${numeroPedido} foi entregue com sucesso. Bom apetite e volte sempre!`;
    setTimeout(() => {
      document.getElementById("modal-entregue").classList.remove("hidden");
    }, 350);
    return;
  }

  if (statusAtual < 2) {
    statusAtual++;
    atualizarTimeline();
  }
}

function fazerNovoPedido() {
  fecharModal("modal-entregue");
  pedidoAtivo = false;
  statusAtual = 0;
  atualizarAreaStatus();
  navegarPara("cardapio");
}

function voltarLoginAposEntrega() {
  fecharModal("modal-entregue");
  pedidoAtivo = false;
  statusAtual = 0;
  atualizarAreaStatus();
  voltarParaLogin();
}

function atualizarTimeline() {
  const steps = document.querySelectorAll("#timeline-status .timeline-step");
  steps.forEach((step, idx) => {
    const dot = step.querySelector(".step-dot");
    step.classList.remove("done", "active");

    if (idx < statusAtual) {
      step.classList.add("done");
      dot.textContent = "✓";
    } else if (idx === statusAtual) {
      step.classList.add("active");
      dot.textContent = "!";
    } else {
      dot.textContent = "";
    }
  });
}

// cookies, modais e LGPD
function aceitarCookies() {
  document.getElementById("cookie-banner").classList.add("hidden");
  mostrarToast("Preferências de cookies salvas.");
}

function abrirModalLgpd() {
  document.getElementById("modal-lgpd").classList.remove("hidden");
}

function fecharModal(id) {
  if (id === "modal-pagamento") {
    if (processandoPagamento) {
      mostrarToast("Aguarde enquanto conectamos ao pagamento...");
      return;
    }
    clearTimeout(pagamentoTimer);
  }
  document.getElementById(id).classList.add("hidden");
}

function salvarPreferenciasLgpd() {
  aceitarCookies();
  fecharModal("modal-lgpd");
}

function limparDadosLocais(irParaLogin = false) {
  usuario = { logado: false, nome: "Visitante", email: "", senha: "", foto: "", pontos: 0 };
  bandeja = [];
  cupomAplicado = null;
  pedidoAtivo = false;
  historicoResgates = [];
  limparFormularioLogin();
  document.getElementById("input-cupom").value = "";
  document.getElementById("msg-cupom").textContent = "";
  document.getElementById("obs-pedido").value = "";
  renderizarBandeja();
  renderizarHistoricoResgates();
  atualizarPerfil();
  atualizarAreaStatus();
  fecharModal("modal-lgpd");
  document.getElementById("cookie-banner").classList.remove("hidden");

  if (irParaLogin) {
    voltarParaLogin();
    mostrarToast("Conta excluída e dados apagados conforme a LGPD.");
  } else {
    mostrarToast("Seus dados da sessão foram apagados.");
  }
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

let toastTimer;
function mostrarToast(texto) {
  const toast = document.getElementById("toast");
  toast.textContent = texto;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
}