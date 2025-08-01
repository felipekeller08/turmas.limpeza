// Script atualizado com lógica completa de substituição
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyC4tfMznakzotcqWqnl-aJvNFBiWg_IO-U",
  authDomain: "limpezasalas.firebaseapp.com",
  databaseURL: "https://limpezasalas-default-rtdb.firebaseio.com",
  projectId: "limpezasalas",
  storageBucket: "limpezasalas.appspot.com",
  messagingSenderId: "563932133911",
  appId: "1:563932133911:web:750f20b467757bba5c3a52"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const urlParams = new URLSearchParams(window.location.search);
const turmaSelecionada = urlParams.get("turma");
if (!turmaSelecionada) {
  alert("Nenhuma turma selecionada!");
  window.location.href = "turma.html";
}

const dataBase = new Date("2025-08-01");

function diasUteisDesde(dataInicial, dataFinal) {
  let diasUteis = 0;
  const data = new Date(dataInicial);
  while (data <= dataFinal) {
    const dia = data.getDay();
    if (dia !== 0 && dia !== 6) diasUteis++;
    data.setDate(data.getDate() + 1);
  }
  return diasUteis;
}

function formatarData(data) {
  const diasSemana = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();
  return `${diasSemana[data.getDay()]}, ${dia}/${mes}/${ano}`;
}

function avancarDiasUteis(dataInicial, dias) {
  const data = new Date(dataInicial);
  let cont = 0;
  while (cont < dias) {
    data.setDate(data.getDate() + 1);
    const diaSemana = data.getDay();
    if (diaSemana !== 0 && diaSemana !== 6) cont++;
  }
  return data;
}

async function carregarEscala() {
  const turmaRef = ref(db, "turmas/" + turmaSelecionada);
  const snap = await get(turmaRef);
  if (!snap.exists()) return alert("Turma não encontrada");

  const turma = snap.val();
  const alunos = turma.alunos;
  const indexBase = alunos.indexOf(turma.ultimoAluno) + 1;

  const hoje = new Date();
  const diasPassados = diasUteisDesde(dataBase, hoje) - 1;
  const indexAtual = (indexBase + (diasPassados * 3)) % alunos.length;
  const indexAmanha = (indexBase + ((diasPassados + 1) * 3)) % alunos.length;

  let escalaHoje = [];
  for (let i = 0; i < 3; i++) {
    escalaHoje.push(alunos[(indexAtual + i) % alunos.length]);
  }

  const ul = document.getElementById("alunos");
  document.getElementById("data").textContent = formatarData(hoje);
  document.getElementById("contador").textContent = diasPassados;

  let faltaram = [];
  const usadosHoje = [];

  function renderLista() {
    ul.innerHTML = "";
    escalaHoje.forEach((nome, i) => {
      const li = document.createElement("li");
      li.innerHTML = `
        ${nome}
        <button class="faltou-btn" data-index="${i}">❌ Faltou?</button>
      `;
      ul.appendChild(li);
    });

    document.querySelectorAll(".faltou-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const senha = prompt("Digite a senha de administrador:");
        if (senha !== "senai123") {
          alert("Senha incorreta!");
          return;
        }
        const i = parseInt(btn.dataset.index);
        if (faltaram.includes(i)) return;

        // Pega substituto do dia seguinte (sem repetir)
        let offset = 0;
        let substituto;
        do {
          substituto = alunos[(indexAmanha + offset) % alunos.length];
          offset++;
        } while (escalaHoje.includes(substituto) || usadosHoje.includes(substituto));

        usadosHoje.push(substituto);
        escalaHoje[i] = substituto;
        faltaram.push(i);
        renderLista();
      });
    });
  }

  renderLista();

  // Ver Amanhã
  const container = document.getElementById("amanha");
  let aberto = false;
  document.getElementById("btn-amanha").addEventListener("click", () => {
    if (aberto) {
      container.innerHTML = "";
      aberto = false;
      return;
    }
    const dataAmanha = avancarDiasUteis(hoje, 1);
    const diasUteisAmanha = diasUteisDesde(dataBase, dataAmanha) - 1;
    const indexAmanha2 = (indexBase + (diasUteisAmanha * 3)) % alunos.length;
    const nomesAmanha = [];
    for (let i = 0; i < 3; i++) {
      nomesAmanha.push(alunos[(indexAmanha2 + i) % alunos.length]);
    }
    container.innerHTML = `
      <strong style="color: #f37021;"> Amanhã (${formatarData(dataAmanha)})</strong>
      <ul>${nomesAmanha.map(n => `<li>${n}</li>`).join('')}</ul>
    `;
    aberto = true;
  });

  // Histórico
  const historico = document.getElementById("historico");
  let htmlHistorico = `<h3>Histórico de quem já varreu:</h3>`;
  for (let dia = 0; dia < diasPassados; dia++) {
    const dataDia = avancarDiasUteis(dataBase, dia);
    const index = (indexBase + (dia * 3)) % alunos.length;
    const trio = [];
    for (let j = 0; j < 3; j++) {
      trio.push(alunos[(index + j) % alunos.length]);
    }
    htmlHistorico += `
      <div class="dia-historico">
        <strong>${formatarData(dataDia)}</strong>
        <ul>${trio.map(n => `<li>${n}</li>`).join('')}</ul>
      </div>`;
  }
  historico.innerHTML = htmlHistorico;
}

carregarEscala();
