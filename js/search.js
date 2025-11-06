// Explore page JavaScript
let searchTimeout;

document.addEventListener('DOMContentLoaded', function() {
    // Check for URL parameters (global search)
    const urlParams = new URLSearchParams(window.location.search);
    const queryParam = urlParams.get('q');
    if (queryParam) {
        searchAnime(queryParam);
    } else {
        // Load all anime categories
        loadTopAnime();
        loadPopularAnime();
        loadAiringAnime();
    }
    
    // Handle global search from navbar
    const globalSearch = document.getElementById('global-search');
    if (globalSearch) {
        globalSearch.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = this.value.trim();
                if (query) {
                    searchAnime(query);
                }
            }
        });
    }
});

async function loadTopAnime() {
    try {
        const response = await fetch('https://api.jikan.moe/v4/top/anime?limit=12');
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        if (data.data) {
            displayAnimeGrid(data.data, 'top-anime-grid');
        }
    } catch (error) {
        console.error('Error loading top anime:', error);
        showError('top-anime-grid', 'Failed to load top anime');
    }
}

async function loadPopularAnime() {
    try {
        const response = await fetch('https://api.jikan.moe/v4/anime?order_by=popularity&limit=12');
        const data = await response.json();
        displayAnimeGrid(data.data, 'popular-anime-grid');
    } catch (error) {
        console.error('Error loading popular anime:', error);
    }
}

async function loadAiringAnime() {
    try {
        const response = await fetch('https://api.jikan.moe/v4/anime?status=airing&limit=12');
        const data = await response.json();
        displayAnimeGrid(data.data, 'airing-anime-grid');
    } catch (error) {
        console.error('Error loading airing anime:', error);
    }
}



async function searchAnime(query) {
    // Hide category sections and show search results
    document.querySelectorAll('.anime-section').forEach(section => {
        if (section.id !== 'search-results-section') {
            section.style.display = 'none';
        }
    });
    
    const searchSection = document.getElementById('search-results-section');
    const resultsGrid = document.getElementById('search-results');
    
    if (!searchSection || !resultsGrid) return;
    
    searchSection.style.display = 'block';
    resultsGrid.innerHTML = '<div class="loading">Searching anime...</div>';
    
    try {
        const response = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=24`);
        if (!response.ok) throw new Error('Search failed');
        const data = await response.json();
        
        if (!data.data || data.data.length === 0) {
            resultsGrid.innerHTML = '<div class="empty-state"><p>No anime found. Try a different search term.</p></div>';
        } else {
            displayAnimeGrid(data.data, 'search-results');
        }
    } catch (error) {
        console.error('Search error:', error);
        resultsGrid.innerHTML = '<div class="empty-state"><p>Search failed. Please try again.</p></div>';
    }
}

function showError(gridId, message) {
    const grid = document.getElementById(gridId);
    if (grid) {
        grid.innerHTML = `<div class="empty-state"><p>${message}</p></div>`;
    }
}

// Make searchAnime globally available
window.searchAnime = searchAnime;

function displayAnimeGrid(animeList, gridId) {
    const grid = document.getElementById(gridId);
    grid.innerHTML = '';
    
    animeList.forEach(anime => {
        const card = createAnimeCard(anime);
        grid.appendChild(card);
    });
}

function createAnimeCard(anime) {
    const card = document.createElement('div');
    card.className = 'anime-card';
    card.onclick = () => window.location.href = `details.html?id=${anime.mal_id}`;
    
    const img = document.createElement('img');
    img.src = anime.images?.jpg?.image_url || '';
    img.alt = anime.title || 'Anime';
    img.className = 'anime-poster';
    
    const info = document.createElement('div');
    info.className = 'anime-info';
    
    const title = document.createElement('h3');
    title.className = 'anime-title';
    title.textContent = anime.title || 'Unknown Title';
    
    const meta = document.createElement('div');
    meta.className = 'anime-meta';
    
    const score = document.createElement('span');
    score.className = 'anime-score';
    score.textContent = `★ ${anime.score || 'N/A'}`;
    
    const episodes = document.createElement('span');
    episodes.className = 'anime-episodes';
    episodes.textContent = `${anime.episodes || '?'} eps`;
    
    meta.appendChild(score);
    meta.appendChild(episodes);
    info.appendChild(title);
    info.appendChild(meta);
    card.appendChild(img);
    card.appendChild(info);
    
    return card;
}