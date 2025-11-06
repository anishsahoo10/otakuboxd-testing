// Firebase-based My List functions

document.addEventListener('DOMContentLoaded', function() {
    const checkAuth = () => {
        if (window.firebaseAuth) {
            window.firebaseAuth.onAuthStateChanged((user) => {
                if (user) {
                    loadMyList();
                } else {
                    showAuthRequired();
                }
            });
        } else {
            setTimeout(checkAuth, 100);
        }
    };
    checkAuth();
});

async function loadMyList() {
    if (!window.firebaseAuth.currentUser || !window.userService) return;
    
    try {
        const result = await window.userService.getUserProfile(window.firebaseAuth.currentUser.uid);
        const grid = document.getElementById('mylist-grid');
        if (!grid) return;
        
        if (result.success) {
            const animeList = result.data.animeList || [];
            
            if (animeList.length === 0) {
                grid.innerHTML = '';
                const emptyState = document.createElement('div');
                emptyState.className = 'empty-state';
                
                const message = document.createElement('p');
                message.textContent = 'Your list is empty. Start adding anime!';
                
                const link = document.createElement('a');
                link.href = 'index.html';
                link.className = 'back-btn';
                link.textContent = 'Browse Anime';
                
                emptyState.appendChild(message);
                emptyState.appendChild(link);
                grid.appendChild(emptyState);
            } else {
                displayMyList(animeList);
            }
        } else {
            showError('Failed to load your list');
        }
    } catch (error) {
        console.error('Error loading list:', error);
        showError('Error loading your list');
    }
}

function showAuthRequired() {
    const grid = document.getElementById('mylist-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    
    const message = document.createElement('p');
    message.textContent = 'Please sign in to view your anime list.';
    
    const signInBtn = document.createElement('button');
    signInBtn.className = 'btn-primary';
    signInBtn.textContent = 'Sign In';
    signInBtn.onclick = () => showAuthModal();
    
    emptyState.appendChild(message);
    emptyState.appendChild(signInBtn);
    grid.appendChild(emptyState);
}

function showError(message) {
    const grid = document.getElementById('mylist-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    
    const messageEl = document.createElement('p');
    messageEl.textContent = message;
    
    const link = document.createElement('a');
    link.href = 'index.html';
    link.className = 'back-btn';
    link.textContent = 'Go Home';
    
    emptyState.appendChild(messageEl);
    emptyState.appendChild(link);
    grid.appendChild(emptyState);
}

function displayMyList(animeList) {
    const grid = document.getElementById('mylist-grid');
    grid.innerHTML = '';
    
    animeList.forEach(anime => {
        const card = createMyListCard(anime);
        grid.appendChild(card);
    });
}

function createMyListCard(anime) {
    const card = document.createElement('div');
    card.className = 'anime-card mylist-card';
    
    const img = document.createElement('img');
    img.src = anime.image || '';
    img.alt = anime.title || 'Anime';
    img.className = 'anime-poster';
    img.onclick = () => window.location.href = `details.html?id=${anime.mal_id}`;
    
    const info = document.createElement('div');
    info.className = 'anime-info';
    
    const title = document.createElement('h3');
    title.className = 'anime-title';
    title.textContent = anime.title || 'Unknown Title';
    title.onclick = () => window.location.href = `details.html?id=${anime.mal_id}`;
    
    const rating = document.createElement('div');
    rating.className = 'user-rating';
    rating.textContent = 'Your Rating: ';
    
    const stars = document.createElement('span');
    stars.className = 'rating-stars';
    const userRating = anime.userRating ? '★'.repeat(anime.userRating) + '☆'.repeat(5 - anime.userRating) : 'Not rated';
    stars.textContent = userRating;
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = 'Remove';
    removeBtn.onclick = () => removeFromList(anime.mal_id);
    
    rating.appendChild(stars);
    info.appendChild(title);
    info.appendChild(rating);
    info.appendChild(removeBtn);
    
    card.appendChild(img);
    card.appendChild(info);
    
    return card;
}

async function removeFromList(animeId) {
    if (!window.firebaseAuth.currentUser || !window.userService) return;
    
    try {
        const result = await window.userService.removeFromAnimeList(window.firebaseAuth.currentUser.uid, animeId);
        if (result.success) {
            loadMyList();
        } else {
            alert('Failed to remove from list: ' + result.error);
        }
    } catch (error) {
        alert('Error removing from list: ' + error.message);
    }
}

window.loadMyList = loadMyList;
window.showAuthRequired = showAuthRequired;