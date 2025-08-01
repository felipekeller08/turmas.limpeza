import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getDatabase, ref, set, get, onValue, remove } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-database.js";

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

// Cadastrar nova turma
document.getElementById("cadastrar").addEventListener("click", async () => {
  const nomeTurma = document.getElementById("nomeTurma").value.trim();
  const listaAlunos = document.getElementById("alunos").value.trim().split("\n").map(a => a.trim()).filter(Boolean);
  if (!nomeTurma || listaAlunos.length === 0) return alert("Preencha todos os campos corretamente!");

  const turmaRef = ref(db, 'turmas/' + nomeTurma);
  const snap = await get(turmaRef);
  if (snap.exists()) return alert("Essa turma já existe!");

  await set(turmaRef, {
    alunos: listaAlunos,
    ultimoAluno: listaAlunos[listaAlunos.length - 1]
  });

  window.location.href = "index.html?turma=" + encodeURIComponent(nomeTurma);
});

// Carregar turmas e exibir na tabela
function carregarTurmas() {
  const turmasRef = ref(db, "turmas");
  const tabela = document.querySelector("#tabelaTurmas tbody");

  onValue(turmasRef, (snapshot) => {
    tabela.innerHTML = "";
    if (!snapshot.exists()) return;
    const turmas = snapshot.val();
    Object.keys(turmas).forEach(nome => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${nome}</td>
        <td>
          <button onclick="window.location.href='index.html?turma=${encodeURIComponent(nome)}'">Entrar</button>
          <button onclick="excluirTurma('${nome}')">Excluir</button>
        </td>
      `;
      tabela.appendChild(row);
    });
  });
}

window.excluirTurma = async function(nomeTurma) {
  const senha = prompt("Digite a senha para excluir a turma:");
  if (senha !== "123") {
    alert("Senha incorreta!");
    return;
  }

  const confirmacao = confirm(`Tem certeza que deseja excluir a turma "${nomeTurma}"? Essa ação não pode ser desfeita.`);
  if (!confirmacao) return;

  const turmaRef = ref(db, 'turmas/' + nomeTurma);
  await remove(turmaRef);
  alert(`Turma "${nomeTurma}" excluída com sucesso.`);
};

carregarTurmas();
