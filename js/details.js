// Details page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const animeId = urlParams.get('id');
    
    if (animeId) {
        fetchAnimeDetails(animeId);
    } else {
        showError('No anime ID provided');
    }
});

async function fetchAnimeDetails(id) {
    try {
        const response = await fetch(`https://api.jikan.moe/v4/anime/${id}`);
        const data = await response.json();
        displayAnimeDetails(data.data);
    } catch (error) {
        console.error('Error fetching anime details:', error);
        showError('Failed to load anime details');
    }
}

function displayAnimeDetails(anime) {
    document.title = `OtakuBoxd - ${anime.title}`;
    const isInList = checkIfInList(anime.mal_id);
    
    const detailsContainer = document.getElementById('anime-details');
    detailsContainer.innerHTML = '';
    
    const container = document.createElement('div');
    container.className = 'details-container';
    
    const img = document.createElement('img');
    img.src = anime.images?.jpg?.large_image_url || '';
    img.alt = anime.title || 'Anime';
    img.className = 'details-poster';
    
    const info = document.createElement('div');
    info.className = 'details-info';
    
    const title = document.createElement('h1');
    title.className = 'details-title';
    title.textContent = anime.title || 'Unknown Title';
    
    const meta = document.createElement('div');
    meta.className = 'details-meta';
    
    const score = document.createElement('span');
    score.className = 'details-score';
    score.textContent = `★ ${anime.score || 'N/A'}`;
    
    const episodes = document.createElement('span');
    episodes.className = 'details-episodes';
    episodes.textContent = `${anime.episodes || '?'} eps`;
    
    const status = document.createElement('span');
    status.className = 'details-status';
    status.textContent = anime.status || 'Unknown';
    
    const year = document.createElement('span');
    year.className = 'details-year';
    year.textContent = anime.year || 'N/A';
    
    meta.appendChild(score);
    meta.appendChild(episodes);
    meta.appendChild(status);
    meta.appendChild(year);
    
    const genres = document.createElement('div');
    genres.className = 'details-genres';
    if (anime.genres) {
        anime.genres.forEach(genre => {
            const tag = document.createElement('span');
            tag.className = 'genre-tag';
            tag.textContent = genre.name;
            genres.appendChild(tag);
        });
    }
    
    const synopsis = document.createElement('p');
    synopsis.className = 'details-synopsis';
    synopsis.textContent = anime.synopsis || 'No synopsis available.';
    
    const button = document.createElement('button');
    button.className = 'add-to-list-btn';
    button.id = 'add-to-list';
    button.textContent = isInList ? 'Edit Rating' : 'Add to My List';
    if (isInList) {
        button.style.backgroundColor = '#6b7280';
        button.onclick = () => editRating(anime.mal_id);
    } else {
        button.onclick = () => showRatingModal(anime.mal_id, anime.title, anime.images?.jpg?.image_url);
    }
    
    info.appendChild(title);
    info.appendChild(meta);
    info.appendChild(genres);
    info.appendChild(synopsis);
    info.appendChild(button);
    
    container.appendChild(img);
    container.appendChild(info);
    detailsContainer.appendChild(container);
    
    createRatingModal();
}

function createRatingModal() {
    const modal = document.createElement('div');
    modal.id = 'rating-modal';
    modal.className = 'modal';
    modal.style.display = 'none';
    
    const content = document.createElement('div');
    content.className = 'modal-content';
    
    const title = document.createElement('h3');
    title.textContent = 'Rate this Anime';
    
    const rating = document.createElement('div');
    rating.className = 'star-rating';
    rating.id = 'star-rating';
    
    for (let i = 1; i <= 5; i++) {
        const star = document.createElement('span');
        star.className = 'star';
        star.dataset.rating = i;
        star.textContent = '★';
        rating.appendChild(star);
    }
    
    const buttons = document.createElement('div');
    buttons.className = 'modal-buttons';
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'save-btn';
    saveBtn.textContent = 'Save';
    saveBtn.onclick = saveRating;
    
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'cancel-btn';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.onclick = closeModal;
    
    buttons.appendChild(saveBtn);
    buttons.appendChild(cancelBtn);
    
    content.appendChild(title);
    content.appendChild(rating);
    content.appendChild(buttons);
    modal.appendChild(content);
    
    document.body.appendChild(modal);
}

// Legacy function - now handled by rating modal

function checkIfInList(id) {
    const myList = JSON.parse(localStorage.getItem('animeList') || '[]');
    return myList.some(anime => anime.id === id);
}

let currentAnime = null;
let selectedRating = 0;

function showRatingModal(id, title, image) {
    // Check if user is authenticated
    if (!window.authService || !window.authService.currentUser) {
        if (window.showAuthModal) {
            showAuthModal();
        }
        return;
    }
    
    currentAnime = { id, title, image };
    selectedRating = 0;
    const modal = document.getElementById('rating-modal');
    if (modal) {
        modal.style.display = 'flex';
        updateStars();
    }
}

function editRating(id) {
    const myList = JSON.parse(localStorage.getItem('animeList') || '[]');
    const anime = myList.find(a => a.id === id);
    if (anime) {
        currentAnime = anime;
        selectedRating = anime.rating || 0;
        document.getElementById('rating-modal').style.display = 'flex';
        updateStars();
    }
}

function closeModal() {
    document.getElementById('rating-modal').style.display = 'none';
    currentAnime = null;
    selectedRating = 0;
}

async function saveRating() {
    if (currentAnime && selectedRating > 0 && window.firebaseAuth && window.firebaseAuth.currentUser && window.userService) {
        const animeData = {
            mal_id: currentAnime.id,
            title: currentAnime.title,
            image: currentAnime.image,
            userRating: selectedRating,
            status: 'completed',
            addedAt: new Date()
        };
        
        try {
            const result = await window.userService.addToAnimeList(window.firebaseAuth.currentUser.uid, animeData);
            
            if (result.success) {
                closeModal();
                
                const btn = document.getElementById('add-to-list');
                if (btn) {
                    btn.textContent = 'Added to List!';
                    btn.style.backgroundColor = '#10b981';
                    setTimeout(() => {
                        btn.textContent = 'Edit Rating';
                        btn.style.backgroundColor = '#6b7280';
                    }, 2000);
                }
            } else {
                alert('Failed to add to list: ' + result.error);
            }
        } catch (error) {
            alert('Error saving rating: ' + error.message);
        }
    }
}

// Star rating functionality
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('star')) {
        selectedRating = parseInt(e.target.dataset.rating);
        updateStars();
    }
});

function updateStars() {
    const stars = document.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < selectedRating) {
            star.style.color = '#fbbf24';
        } else {
            star.style.color = '#374151';
        }
    });
}

function showError(message) {
    const detailsContainer = document.getElementById('anime-details');
    detailsContainer.innerHTML = '';
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'empty-state';
    
    const errorMsg = document.createElement('p');
    errorMsg.textContent = message;
    
    const backLink = document.createElement('a');
    backLink.href = 'index.html';
    backLink.className = 'back-btn';
    backLink.textContent = '← Back to Home';
    
    errorDiv.appendChild(errorMsg);
    errorDiv.appendChild(backLink);
    detailsContainer.appendChild(errorDiv);
}