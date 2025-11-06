// Clean OtakuBoxd Web App
let cachedAnime = null;
let searchTimeout;
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    fetchFeaturedAnime();
    fetchTopAnime();
    fetchPopularAnime();
    fetchAiringAnime();
    setupScrollEffects();
}

function setupEventListeners() {
    // Global search
    const globalSearch = document.getElementById('global-search');
    if (globalSearch) {
        globalSearch.addEventListener('input', handleGlobalSearch);
        globalSearch.addEventListener('focus', showSearchSuggestions);
        globalSearch.addEventListener('blur', hideSearchSuggestions);
    }
    

    
    // Mobile menu
    const mobileToggle = document.getElementById('mobile-toggle');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', toggleMobileMenu);
    }
    
    // Scroll to top
    const scrollTop = document.getElementById('scroll-top');
    if (scrollTop) {
        scrollTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

function handleGlobalSearch() {
    const query = document.getElementById('global-search').value.trim();
    clearTimeout(searchTimeout);
    
    if (query.length > 2) {
        searchTimeout = setTimeout(() => {
            fetchSearchSuggestions(query);
        }, 300);
    } else {
        hideSearchSuggestions();
    }
}

async function fetchSearchSuggestions(query) {
    try {
        const response = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=5`);
        if (!response.ok) throw new Error('Search failed');
        const data = await response.json();
        if (data.data) {
            displaySearchSuggestions(data.data);
        }
    } catch (error) {
        console.error('Search suggestions error:', error);
        hideSearchSuggestions();
    }
}

function displaySearchSuggestions(suggestions) {
    const container = document.getElementById('search-suggestions');
    if (!container || !suggestions) return;
    
    container.innerHTML = '';
    
    suggestions.forEach(anime => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        const imageUrl = anime.images?.jpg?.small_image_url || '';
        const title = anime.title || 'Unknown';
        const score = anime.score || 'N/A';
        const episodes = anime.episodes || '?';
        
        item.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <img src="${imageUrl}" alt="${title}" style="width: 40px; height: 60px; object-fit: cover; border-radius: 5px;" onerror="this.src='https://via.placeholder.com/40x60'">
                <div>
                    <div style="font-weight: 500; color: var(--text-primary);">${title}</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">★ ${score} • ${episodes} eps</div>
                </div>
            </div>
        `;
        item.addEventListener('click', () => {
            window.location.href = `details.html?id=${anime.mal_id}`;
        });
        container.appendChild(item);
    });
    
    container.style.display = 'block';
}

function showSearchSuggestions() {
    const container = document.getElementById('search-suggestions');
    if (container && container.children.length > 0) {
        container.style.display = 'block';
    }
}

function hideSearchSuggestions() {
    setTimeout(() => {
        const container = document.getElementById('search-suggestions');
        if (container) {
            container.style.display = 'none';
        }
    }, 200);
}



async function fetchPopularAnime() {
    try {
        const response = await fetch('https://api.jikan.moe/v4/anime?order_by=popularity&limit=12');
        const data = await response.json();
        displayAnimeGrid(data.data, 'popular-grid');
    } catch (error) {
        console.error('Error fetching popular anime:', error);
    }
}

async function fetchAiringAnime() {
    try {
        const response = await fetch('https://api.jikan.moe/v4/anime?status=airing&limit=12');
        const data = await response.json();
        displayAnimeGrid(data.data, 'airing-grid');
    } catch (error) {
        console.error('Error fetching airing anime:', error);
    }
}

function displayAnimeGrid(animeList, gridId) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    
    grid.innerHTML = '';
    
    animeList.forEach(anime => {
        const card = createAnimeCard(anime);
        grid.appendChild(card);
    });
}

async function fetchTopAnime() {
    const container = document.getElementById('trending-container');
    const skeleton = document.getElementById('loading-skeleton');
    
    try {
        const response = await fetch('https://api.jikan.moe/v4/top/anime?limit=24');
        const data = await response.json();
        
        if (skeleton) skeleton.style.display = 'none';
        
        const shuffled = shuffleArray([...data.data]);
        displayTrendingAnime(shuffled.slice(0, 12));
        
        cachedAnime = data.data;
    } catch (error) {
        console.error('Error fetching anime:', error);
        if (container) {
            container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">Failed to load anime</p>';
        }
    }
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function displayTrendingAnime(animeList) {
    const container = document.getElementById('trending-container');
    if (!container) return;
    
    container.innerHTML = '';
    container.style.display = 'flex';
    
    animeList.forEach((anime, index) => {
        const card = createTrendingCard(anime, index + 1);
        container.appendChild(card);
    });
}

function createTrendingCard(anime, rank) {
    const card = document.createElement('div');
    card.className = 'trending-card';
    card.onclick = () => navigateToDetails(anime.mal_id);
    
    const img = document.createElement('img');
    img.src = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url || '';
    img.alt = anime.title || 'Anime';
    img.className = 'trending-poster';
    img.loading = 'lazy';
    
    const info = document.createElement('div');
    info.className = 'trending-info';
    
    const title = document.createElement('h3');
    title.className = 'trending-title';
    title.textContent = anime.title || 'Unknown Title';
    
    const rating = document.createElement('div');
    rating.className = 'trending-rating';
    
    const star = document.createElement('i');
    star.className = 'fas fa-star';
    
    rating.appendChild(star);
    rating.appendChild(document.createTextNode(anime.score || 'N/A'));
    
    info.appendChild(title);
    info.appendChild(rating);
    card.appendChild(img);
    card.appendChild(info);
    
    return card;
}

function createAnimeCard(anime) {
    const card = document.createElement('div');
    card.className = 'anime-card';
    card.onclick = () => navigateToDetails(anime.mal_id);
    
    const img = document.createElement('img');
    img.src = anime.images?.jpg?.large_image_url || '';
    img.alt = anime.title || 'Anime';
    img.className = 'anime-poster';
    img.loading = 'lazy';
    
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

function navigateToDetails(id) {
    document.body.style.opacity = '0.8';
    setTimeout(() => {
        window.location.href = `details.html?id=${id}`;
    }, 200);
}

function showRandomAnime() {
    if (cachedAnime && cachedAnime.length > 0) {
        const randomAnime = cachedAnime[Math.floor(Math.random() * cachedAnime.length)];
        navigateToDetails(randomAnime.mal_id);
    }
}

function setupScrollEffects() {
    const fab = document.getElementById('scroll-top');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            fab.classList.add('show');
        } else {
            fab.classList.remove('show');
        }
    });
}

function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
            }
        });
    });
    
    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element) {
    const target = element.textContent;
    const number = parseInt(target.replace(/[^0-9]/g, ''));
    const duration = 2000;
    const step = number / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
        current += step;
        if (current >= number) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString() + '+';
        }
    }, 16);
}

function toggleMobileMenu() {
    const menu = document.querySelector('.nav-menu');
    const toggle = document.getElementById('mobile-toggle');
    
    menu.classList.toggle('mobile-active');
    toggle.classList.toggle('active');
}



// Featured Anime
let featuredAnimeId = null;

async function fetchFeaturedAnime() {
    try {
        const response = await fetch('https://api.jikan.moe/v4/anime/38000'); // Demon Slayer
        const data = await response.json();
        displayFeaturedAnime(data.data);
    } catch (error) {
        console.error('Error fetching featured anime:', error);
    }
}

function displayFeaturedAnime(anime) {
    featuredAnimeId = anime.mal_id;
    
    document.getElementById('featured-img').src = anime.images.jpg.large_image_url;
    document.getElementById('featured-title').textContent = anime.title;
    document.getElementById('featured-score').textContent = `★ ${anime.score || 'N/A'}`;
}

function navigateToFeatured() {
    if (featuredAnimeId) {
        navigateToDetails(featuredAnimeId);
    }
}

// Global functions
window.showRandomAnime = showRandomAnime;
window.navigateToDetails = navigateToDetails;
window.navigateToFeatured = navigateToFeatured;