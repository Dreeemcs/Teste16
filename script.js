const planos = {
  iniciante: [
    "Ofereça um serviço simples (artes, edição, revisão ou digitação)",
    "Publique 1 anúncio por dia em grupos locais e redes sociais",
    "Meta: 1 cliente por semana para validar sua oferta"
  ],
  intermediario: [
    "Crie um pacote mensal com entrega recorrente",
    "Monte um portfólio curto com 3 exemplos reais",
    "Meta: 4 a 8 clientes fixos por mês"
  ],
  avancado: [
    "Padronize o atendimento com formulário e proposta pronta",
    "Automatize captação com landing page e mensagens prontas",
    "Meta: escalar para R$10k+/mês com parcerias"
  ]
};

const perfil = document.getElementById("perfil");
const gerarPlano = document.getElementById("gerarPlano");
const planoLista = document.getElementById("planoLista");

gerarPlano.addEventListener("click", () => {
  planoLista.innerHTML = "";
  planos[perfil.value].forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    planoLista.appendChild(li);
  });
});

const calcular = document.getElementById("calcular");
const resultadoMeta = document.getElementById("resultadoMeta");

calcular.addEventListener("click", () => {
  const meta = Number(document.getElementById("meta").value);
  const preco = Number(document.getElementById("preco").value);

  if (!meta || !preco || meta <= 0 || preco <= 0) {
    resultadoMeta.textContent = "Preencha valores válidos para simular.";
    return;
  }

  const vendasNecessarias = Math.ceil(meta / preco);
  resultadoMeta.textContent = `Você precisa de aproximadamente ${vendasNecessarias} vendas por mês para bater a meta.`;
});

const chave = "rendaTurboTarefas";
const novaTarefa = document.getElementById("novaTarefa");
const adicionarTarefa = document.getElementById("adicionarTarefa");
const listaTarefas = document.getElementById("listaTarefas");

function carregarTarefas() {
  const tarefas = JSON.parse(localStorage.getItem(chave) || "[]");
  listaTarefas.innerHTML = "";
  tarefas.forEach((texto, indice) => {
    const li = document.createElement("li");
    li.textContent = texto;

    const remover = document.createElement("button");
    remover.textContent = "Remover";
    remover.style.marginLeft = "8px";
    remover.style.width = "auto";
    remover.addEventListener("click", () => {
      tarefas.splice(indice, 1);
      localStorage.setItem(chave, JSON.stringify(tarefas));
      carregarTarefas();
    });

    li.appendChild(remover);
    listaTarefas.appendChild(li);
  });
}

adicionarTarefa.addEventListener("click", () => {
  const texto = novaTarefa.value.trim();
  if (!texto) return;

  const tarefas = JSON.parse(localStorage.getItem(chave) || "[]");
  tarefas.push(texto);
  localStorage.setItem(chave, JSON.stringify(tarefas));

  novaTarefa.value = "";
  carregarTarefas();
});

carregarTarefas();
