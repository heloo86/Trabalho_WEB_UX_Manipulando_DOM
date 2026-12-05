// Lista de tarefas - trabalho de Desenvolvimento Web

// endereço da API da turma
const API_URL = "https://api-production-7f711ce6.up.railway.app";

// nome do grupo (é ele que separa as nossas tarefas na API)
const NOME_DO_GRUPO = "Heloísa Almeida, Naira Simões e Maria Clara Medina";


// ===== Missões =====

// Missão 2: busca as tarefas e mostra na tela
async function carregarLista() {
  const tarefas = await buscarTarefas();
  desenharTarefas(tarefas);

  // desafio: contador
  mostrarContador(tarefas.length + " tarefas");
}

// Missão 3: adiciona uma tarefa nova
async function adicionarTarefa() {
  const titulo = lerTitulo();
  const prioridade = lerPrioridade();
  await criarTarefa(titulo, prioridade);
  limparFormulario();
  await carregarLista();
}

// Missão 4: marca a tarefa como concluída
async function concluirTarefa(id) {
  await mudarStatus(id, "concluida");
  await carregarLista();
}

// toggle: conclui ou desconclui a tarefa
async function alternarTarefa(tarefa) {
  if (tarefa.status === "concluida") {
    await mudarStatus(tarefa.id, "a_fazer");
    await carregarLista();
  } else {
    await concluirTarefa(tarefa.id);
  }
}

// Missão 5: apaga a tarefa
async function removerTarefa(id) {
  await apagarTarefa(id);
  await carregarLista();
}


// ===== Peças prontas =====

// --- API ---

async function buscarTarefas() {
  const tarefas = await chamarApi("GET", "/tarefas?responsavel=" + encodeURIComponent(NOME_DO_GRUPO));
  return tarefas || [];
}

async function criarTarefa(titulo, prioridade) {
  if (!titulo) {
    mostrarAviso("Escreva o título da tarefa antes de adicionar.");
    return null;
  }
  return chamarApi("POST", "/tarefas", {
    titulo: titulo,
    prioridade: prioridade,
    responsavel: NOME_DO_GRUPO,
  });
}

// status: "a_fazer", "em_andamento" ou "concluida"
async function mudarStatus(id, status) {
  return chamarApi("PATCH", "/tarefas/" + id, { status: status });
}

async function apagarTarefa(id) {
  return chamarApi("DELETE", "/tarefas/" + id);
}

// --- Tela ---

function lerTitulo() {
  return document.querySelector("#campo-titulo").value.trim();
}

function lerPrioridade() {
  return document.querySelector("#campo-prioridade").value;
}

function limparFormulario() {
  document.querySelector("#campo-titulo").value = "";
  document.querySelector("#campo-prioridade").value = "media";
  document.querySelector("#campo-titulo").focus();
}

function mostrarAviso(mensagem) {
  document.querySelector("#aviso").textContent = mensagem;
}

function mostrarContador(texto) {
  document.querySelector("#contador").textContent = texto;
}

// monta um <li> para cada tarefa (concluídas vão pro final)
function desenharTarefas(tarefas) {
  const lista = document.querySelector("#lista-tarefas");
  lista.innerHTML = "";

  if (!tarefas || tarefas.length === 0) {
    const vazio = document.createElement("li");
    vazio.className = "vazio";
    vazio.textContent = "Nenhuma tarefa por aqui. Adicionem a primeira!";
    lista.appendChild(vazio);
    return;
  }

  const pendentes = tarefas.filter((tarefa) => tarefa.status !== "concluida");
  const concluidas = tarefas.filter((tarefa) => tarefa.status === "concluida");

  for (const tarefa of pendentes.concat(concluidas)) {
    const item = document.createElement("li");
    item.className = "tarefa prioridade-" + tarefa.prioridade;

    const titulo = document.createElement("span");
    titulo.className = "titulo";
    titulo.textContent = tarefa.titulo;
    item.appendChild(titulo);

    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta";
    etiqueta.textContent = NOMES_DAS_PRIORIDADES[tarefa.prioridade] || tarefa.prioridade;
    item.appendChild(etiqueta);

    if (tarefa.status === "concluida") {
      item.classList.add("concluida");
    }

    const botaoConcluir = document.createElement("button");
    botaoConcluir.className = "botao-concluir";
    botaoConcluir.setAttribute("aria-label", "Concluir ou desconcluir tarefa");
    botaoConcluir.addEventListener("click", () => alternarTarefa(tarefa));
    item.appendChild(botaoConcluir);

    const botaoApagar = document.createElement("button");
    botaoApagar.className = "botao-apagar";
    botaoApagar.textContent = "Apagar";
    botaoApagar.addEventListener("click", () => removerTarefa(tarefa.id));
    item.appendChild(botaoApagar);

    lista.appendChild(item);
  }
}

// --- Motor ---

const NOMES_DAS_PRIORIDADES = { baixa: "Baixa", media: "Média", alta: "Alta" };

// faz o pedido pra API; se der erro mostra um aviso e devolve null
async function chamarApi(metodo, caminho, dados) {
  const opcoes = { method: metodo };

  if (dados) {
    opcoes.headers = { "Content-Type": "application/json" };
    opcoes.body = JSON.stringify(dados);
  }

  try {
    const resposta = await fetch(API_URL + caminho, opcoes);

    // 204 = apagou e não tem resposta
    if (resposta.status === 204) {
      mostrarAviso("");
      return true;
    }

    const corpo = await resposta.json();

    if (!resposta.ok) {
      const detalhes = corpo.detalhes ? " " + corpo.detalhes.join(" ") : "";
      mostrarAviso("A API respondeu com erro: " + corpo.erro + detalhes);
      return null;
    }

    if (metodo !== "GET") {
      mostrarAviso("");
    }
    return corpo;
  } catch (erro) {
    console.error(erro);
    mostrarAviso("Não consegui falar com a API. Confiram a internet e tentem de novo.");
    return null;
  }
}

// --- Início ---

document.querySelector("#form-tarefa").addEventListener("submit", (evento) => {
  evento.preventDefault();
  adicionarTarefa();
});

if (NOME_DO_GRUPO === "") {
  mostrarAviso("Coloquem o nome do grupo em NOME_DO_GRUPO.");
} else {
  document.querySelector("#dono").textContent = "Lista de: " + NOME_DO_GRUPO;
  carregarLista();
}