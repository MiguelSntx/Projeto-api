const API_KEY = '13c20ec0dc694a12ea7ebe498ca51406'; // Insira sua chave V3 de 32 caracteres
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_URL = 'https://image.tmdb.org/t/p/w500';

const moviesContainer = document.getElementById('moviesContainer');
const searchInput = document.getElementById('searchInput');
const loadingElement = document.getElementById('loading');

let currentType = 'all', query = '', searchTimeout;

// 1. Requisição unificada com tratamento de loading
async function fetchTMDB(endpoint, params = '') {
    try {
        if (loadingElement) loadingElement.classList.remove('hidden');
        if (moviesContainer) moviesContainer.innerHTML = '';
        
        const res = await fetch(`${BASE_URL}${endpoint}?api_key=${API_KEY}&language=pt-BR${params}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        return data.results || [];
    } catch (err) { 
        console.error("Erro na busca:", err);
        return []; 
    } finally { 
        if (loadingElement) loadingElement.classList.add('hidden'); 
    }
}

// 2. Renderização corrigida e segura
function renderCards(items) {
    if (!moviesContainer) return;
    moviesContainer.innerHTML = '';

    if (!items || items.length === 0) {
        moviesContainer.innerHTML = `<div class="no-results"><i class="fa-regular fa-frown"></i><p>Nenhum resultado encontrado.</p></div>`;
        return;
    }

    items.forEach(item => {
        // Evita que a falta de uma propriedade quebre o loop
        const title = item.title || item.name || 'Título Desconhecido';
        const release = item.release_date || item.first_air_date || '';
        const year = release ? release.split('-')[0] : 'N/A';
        const vote = item.vote_average != null ? item.vote_average.toFixed(1) : '0.0';
        const poster = item.poster_path ? `${IMAGE_URL}${item.poster_path}` : 'https://placehold.co/500x750/1e293b/ffffff?text=Sem+Poster';

        const card = document.createElement('div');
        card.className = 'movie-card';
        card.innerHTML = `
            <img src="${poster}" class="movie-poster" alt="${title}" loading="lazy">
            <div class="movie-info">
                <h3 class="movie-title" title="${title}">${title}</h3>
                <div class="movie-meta">
                    <span>${year}</span>
                    <span class="rating"><i class="fa-solid fa-star"></i> ${vote}</span>
                </div>
            </div>`;
        moviesContainer.appendChild(card);
    });
}

// 3. Cérebro estratégico de rotas e filtros
async function loadContent() {
    const isSearch = query.trim() !== '';
    const endpoint = isSearch ? `/search/${currentType === 'all' ? 'multi' : currentType}` : `/${currentType}/popular`;
    const params = isSearch ? `&query=${encodeURIComponent(query)}` : '';

    let res = [];
    if (currentType === 'all' && !isSearch) {
        const movies = await fetchTMDB('/movie/popular');
        const series = await fetchTMDB('/tv/popular');
        res = [...movies.slice(0, 10), ...series.slice(0, 10)];
    } else {
        res = await fetchTMDB(endpoint, params);
    }

    if (isSearch && currentType === 'all') {
        res = res.filter(i => i.media_type === 'movie' || i.media_type === 'tv');
    }
    
    renderCards(res);
}

// 4. Ouvintes de Eventos (Filtros e Busca com Debounce)
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', e => {
        const activeBtn = document.querySelector('.filter-btn.active');
        if (activeBtn) activeBtn.classList.remove('active');
        
        e.target.classList.add('active');
        currentType = e.target.getAttribute('data-type');
        loadContent();
    });
});

if (searchInput) {
    searchInput.addEventListener('input', e => {
        query = e.target.value;
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(loadContent, 500);
    });
}

document.addEventListener('DOMContentLoaded', loadContent);