const queryInput = document.getElementById('query');
const searchButton = document.getElementById('search-btn');
const loading = document.getElementById('loading');
const resultCard = document.getElementById('result-card');
const questionText = document.getElementById('question-text');
const summaryText = document.getElementById('summary-text');
const sourcesList = document.getElementById('sources-list');

function clearOldResults() {
  questionText.textContent = '';
  summaryText.textContent = '';
  sourcesList.innerHTML = '';
  resultCard.classList.add('hidden');
}

function setLoading(isLoading) {
  loading.classList.toggle('hidden', !isLoading);
  searchButton.disabled = isLoading;
}

function highlightKeyword(text, keyword) {
  if (!keyword) return text;
  const safeKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${safeKeyword})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

async function executeSearch() {
  const query = queryInput.value.trim();
  clearOldResults();

  if (!query) {
    alert('Digite uma pergunta para pesquisar.');
    return;
  }

  setLoading(true);

  try {
    const response = await fetch('/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Erro ao buscar dados.');
    }

    questionText.textContent = data.query;
    summaryText.innerHTML = highlightKeyword(data.summary, data.query.split(' ')[0]);

    if (Array.isArray(data.results) && data.results.length > 0) {
      data.results.forEach((item) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = item.link;
        a.textContent = item.title || item.link;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        li.appendChild(a);
        sourcesList.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.textContent = 'Sem fontes disponíveis para esta pesquisa.';
      sourcesList.appendChild(li);
    }

    resultCard.classList.remove('hidden');
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    summaryText.textContent = error.message;
    resultCard.classList.remove('hidden');
  } finally {
    setLoading(false);
  }
}

searchButton.addEventListener('click', executeSearch);
queryInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    executeSearch();
  }
});
