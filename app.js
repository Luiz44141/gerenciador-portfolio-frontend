// ATENÇÃO: Mudamos para a porta 3001 e a rota /api/projects
const API_URL = 'https://gerenciador-portfolio-backend.onrender.com/api/projects';

const form = document.getElementById('entry-form');
const entryId = document.getElementById('entry-id');
const title = document.getElementById('title');
const description = document.getElementById('description');
const mainLanguage = document.getElementById('mainLanguage');
const githubLink = document.getElementById('githubLink');
const startDate = document.getElementById('startDate');
const category = document.getElementById('category');

const entriesList = document.getElementById('entries-list');
const message = document.getElementById('message');
const cancelEdit = document.getElementById('cancel-edit');
const formTitle = document.getElementById('form-title');
const reloadBtn = document.getElementById('reload-btn');

function showMessage(text) {
  message.textContent = text;
  setTimeout(() => message.textContent = '', 3000);
}

function clearForm() {
  form.reset();
  entryId.value = '';
  formTitle.textContent = 'Novo Projeto';
  cancelEdit.classList.add('hidden');
  startDate.value = new Date().toISOString().slice(0, 10);
  category.value = 'Pessoal';
}

function formatDate(date) {

  const d = new Date(date);
  return new Date(d.getTime() + Math.abs(d.getTimezoneOffset()*60000)).toLocaleDateString('pt-BR');
}

async function loadEntries() {
  try {
    const response = await fetch(API_URL);
    const projects = await response.json();

    if (!projects.length) {
      entriesList.innerHTML = '<p class="text-muted">Nenhum projeto cadastrado ainda.</p>';
      return;
    }

    entriesList.innerHTML = projects.map(project => `
      <div class="card bg-light border-0">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start">
            <h5 class="card-title mb-1">${project.title}</h5>
            <span class="badge bg-secondary">${project.category}</span>
          </div>
          <p class="text-muted small mb-2">Iniciado em: ${formatDate(project.startDate)}</p>
          <p class="card-text">${project.description}</p>
          <div class="mb-3">
            <span class="badge bg-dark">💻 ${project.mainLanguage}</span>
            ${project.githubLink ? `<a href="${project.githubLink}" target="_blank" class="ms-2 text-decoration-none small">🔗 Ver Repositório</a>` : ''}
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-primary btn-sm" onclick="editEntry('${project._id}')">Editar</button>
            <button class="btn btn-outline-danger btn-sm" onclick="deleteEntry('${project._id}')">Excluir</button>
          </div>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Erro ao carregar projetos:', error);
    entriesList.innerHTML = '<p class="text-danger">Erro ao conectar com o servidor. O backend está rodando?</p>';
  }
}

async function saveEntry(data) {
  const id = entryId.value;
  const url = id ? `${API_URL}/${id}` : API_URL;
  const method = id ? 'PUT' : 'POST';

  await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

window.editEntry = async function (id) {
  const response = await fetch(`${API_URL}/${id}`);
  const project = await response.json();

  entryId.value = project._id;
  title.value = project.title;
  description.value = project.description;
  mainLanguage.value = project.mainLanguage;
  githubLink.value = project.githubLink || '';
  category.value = project.category;
  startDate.value = new Date(project.startDate).toISOString().slice(0, 10);

  formTitle.textContent = 'Editar Projeto';
  cancelEdit.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteEntry = async function (id) {
  if (!confirm('Tem certeza que deseja excluir este projeto do seu portfólio?')) return;

  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  showMessage('Projeto excluído com sucesso.');
  loadEntries();
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    title: title.value,
    description: description.value,
    mainLanguage: mainLanguage.value,
    githubLink: githubLink.value,
    startDate: startDate.value,
    category: category.value
  };

  await saveEntry(data);
  showMessage(entryId.value ? 'Projeto atualizado!' : 'Projeto cadastrado!');
  clearForm();
  loadEntries();
});

cancelEdit.addEventListener('click', () => {
  clearForm();
});

reloadBtn.addEventListener('click', loadEntries);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./service-worker.js');
    } catch (error) {
      console.log('Erro ao registrar Service Worker:', error);
    }
  });
}

clearForm();
loadEntries();