// Profile page using CDN Firebase

let currentProfileUserId = null;
let isOwnProfile = false;

document.addEventListener('DOMContentLoaded', () => {
    const checkAuth = () => {
        if (window.firebaseAuth) {
            window.firebaseAuth.onAuthStateChanged((user) => {
                if (user) {
                    initProfile();
                } else {
                    showSignInRequired();
                }
            });
        } else {
            setTimeout(checkAuth, 100);
        }
    };
    checkAuth();
});

function showSignInRequired() {
    const container = document.querySelector('.profile-container');
    if (container) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Please sign in to view profiles.</p>
                <button class="btn-primary" onclick="showAuthModal()">Sign In</button>
            </div>
        `;
    }
}

async function initProfile() {
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('user');
    
    if (userId) {
        currentProfileUserId = userId;
        isOwnProfile = userId === window.firebaseAuth.currentUser.uid;
    } else {
        currentProfileUserId = window.firebaseAuth.currentUser.uid;
        isOwnProfile = true;
    }
    
    await loadProfile();
}

async function loadProfile() {
    if (!window.userService) {
        console.error('User service not available');
        return;
    }
    
    try {
        const result = await window.userService.getUserProfile(currentProfileUserId);
        
        if (result.success) {
            displayProfile(result.data);
            await loadAnimeList(result.data.animeList || []);
        } else {
            console.error('Failed to load profile:', result.error);
            showError('Failed to load profile');
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showError('Error loading profile');
    }
}

function showError(message) {
    const container = document.querySelector('.profile-container');
    if (container) {
        container.innerHTML = `
            <div class="empty-state">
                <p>${message}</p>
                <a href="index.html" class="btn-primary">Go Home</a>
            </div>
        `;
    }
}

function displayProfile(userData) {
    document.getElementById('profile-username').textContent = userData.username;
    document.getElementById('profile-avatar').src = 
        `https://ui-avatars.com/api/?name=${userData.username}&background=6366f1&color=fff&size=120`;
    
    document.getElementById('anime-count').textContent = (userData.animeList || []).length;
    document.getElementById('followers-count').textContent = (userData.followers || []).length;
    document.getElementById('following-count').textContent = (userData.following || []).length;
    
    if (!isOwnProfile) {
        const isFollowing = userData.followers && userData.followers.includes(window.firebaseAuth.currentUser.uid);
        const actionsContainer = document.getElementById('profile-actions');
        actionsContainer.innerHTML = `
            <button class="btn-primary ${isFollowing ? 'following' : ''}" 
                    onclick="${isFollowing ? 'unfollowUser' : 'followUser'}('${currentProfileUserId}')">
                ${isFollowing ? 'Unfollow' : 'Follow'}
            </button>
        `;
    }
}

async function loadAnimeList(animeList) {
    const allGrid = document.getElementById('profile-anime-grid');
    const watchingGrid = document.getElementById('watching-grid');
    const completedGrid = document.getElementById('completed-grid');
    const planToWatchGrid = document.getElementById('plan-to-watch-grid');
    
    [allGrid, watchingGrid, completedGrid, planToWatchGrid].forEach(grid => {
        grid.innerHTML = '';
    });
    
    animeList.forEach(anime => {
        const card = createAnimeCard(anime);
        allGrid.appendChild(card.cloneNode(true));
        
        switch(anime.status) {
            case 'watching':
                watchingGrid.appendChild(card.cloneNode(true));
                break;
            case 'completed':
                completedGrid.appendChild(card.cloneNode(true));
                break;
            case 'plan-to-watch':
                planToWatchGrid.appendChild(card.cloneNode(true));
                break;
        }
    });
}

function createAnimeCard(anime) {
    const card = document.createElement('div');
    card.className = 'anime-card';
    card.onclick = () => window.location.href = `details.html?id=${anime.mal_id}`;
    
    card.innerHTML = `
        <img src="${anime.image}" alt="${anime.title}" class="anime-poster">
        <div class="anime-info">
            <h3 class="anime-title">${anime.title}</h3>
            <div class="anime-meta">
                <span class="anime-score">★ ${anime.userRating || anime.score || 'N/A'}</span>
                <span class="anime-status">${anime.status || 'Unknown'}</span>
            </div>
        </div>
    `;
    
    return card;
}

window.showTab = (tabName) => {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
};

window.searchUsers = async () => {
    const query = document.getElementById('user-search').value.trim();
    if (!query || !window.userService) return;
    
    try {
        const result = await window.userService.searchUsers(query);
        if (result.success) {
            displayUserResults(result.data);
        } else {
            console.error('Search failed:', result.error);
        }
    } catch (error) {
        console.error('Search error:', error);
    }
};

function displayUserResults(users) {
    const container = document.getElementById('user-results');
    container.innerHTML = '';
    
    users.forEach(user => {
        const userCard = document.createElement('div');
        userCard.className = 'user-card';
        userCard.innerHTML = `
            <img src="https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff" 
                 alt="${user.username}" class="user-avatar">
            <div class="user-info">
                <h4>${user.username}</h4>
                <p>${(user.animeList || []).length} anime</p>
            </div>
            <button onclick="viewUserProfile('${user.id}')" class="btn-secondary">View Profile</button>
        `;
        container.appendChild(userCard);
    });
}

window.viewUserProfile = (userId) => {
    window.location.href = `profile.html?user=${userId}`;
};

window.followUser = async (userId) => {
    if (!window.userService || !window.firebaseAuth.currentUser) return;
    
    try {
        const result = await window.userService.followUser(window.firebaseAuth.currentUser.uid, userId);
        if (result.success) {
            location.reload();
        } else {
            alert('Failed to follow user: ' + result.error);
        }
    } catch (error) {
        alert('Error following user: ' + error.message);
    }
};

window.unfollowUser = async (userId) => {
    if (!window.userService || !window.firebaseAuth.currentUser) return;
    
    try {
        const result = await window.userService.unfollowUser(window.firebaseAuth.currentUser.uid, userId);
        if (result.success) {
            location.reload();
        } else {
            alert('Failed to unfollow user: ' + result.error);
        }
    } catch (error) {
        alert('Error unfollowing user: ' + error.message);
    }
};