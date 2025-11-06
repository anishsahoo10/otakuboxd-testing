// Auth service using Firebase CDN

class AuthService {
    constructor() {
        this.currentUser = null;
        this.initAuthListener();
    }

    initAuthListener() {
        window.firebaseAuth.onAuthStateChanged((user) => {
            this.currentUser = user;
            this.updateUI();
        });
    }

    async signUp(email, password, username) {
        try {
            // Check if username is unique
            const isUnique = await this.isUsernameUnique(username);
            if (!isUnique) {
                throw new Error('Username already exists');
            }

            const userCredential = await window.firebaseAuth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Update profile with username
            await user.updateProfile({ displayName: username });

            // Create user document in Firestore
            await window.firebaseDb.collection('users').doc(user.uid).set({
                username: username,
                email: email,
                createdAt: new Date(),
                followers: [],
                following: [],
                animeList: []
            });

            return { success: true, user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async signIn(email, password) {
        try {
            const userCredential = await window.firebaseAuth.signInWithEmailAndPassword(email, password);
            return { success: true, user: userCredential.user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async signOut() {
        try {
            await window.firebaseAuth.signOut();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async isUsernameUnique(username) {
        const querySnapshot = await window.firebaseDb.collection('users').where('username', '==', username).get();
        return querySnapshot.empty;
    }

    updateUI() {
        const profileBtn = document.querySelector('.nav-profile');
        if (!profileBtn) return;
        
        if (this.currentUser) {
            const username = this.currentUser.displayName || 'User';
            profileBtn.innerHTML = `
                <div class="user-menu">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=6366f1&color=fff" 
                         alt="Profile" class="profile-avatar">
                    <div class="user-dropdown">
                        <a href="profile.html">Profile</a>
                        <a href="#" onclick="window.authService.signOut()">Sign Out</a>
                    </div>
                </div>
            `;
        } else {
            profileBtn.innerHTML = `<i class="fas fa-user-circle" onclick="showAuthModal()"></i>`;
        }
    }

    requireAuth() {
        if (!this.currentUser) {
            showAuthModal();
            return false;
        }
        return true;
    }
}

// Global auth service instance
window.authService = new AuthService();

// Global functions
window.showAuthModal = () => {
    document.getElementById('auth-modal').style.display = 'flex';
};

window.hideAuthModal = () => {
    document.getElementById('auth-modal').style.display = 'none';
};

window.switchAuthMode = (mode) => {
    const signInForm = document.getElementById('signin-form');
    const signUpForm = document.getElementById('signup-form');
    
    if (mode === 'signup') {
        signInForm.style.display = 'none';
        signUpForm.style.display = 'block';
    } else {
        signInForm.style.display = 'block';
        signUpForm.style.display = 'none';
    }
};

// Form handlers
document.addEventListener('DOMContentLoaded', () => {
    const signInForm = document.getElementById('signin-form');
    const signUpForm = document.getElementById('signup-form');

    if (signInForm) {
        signInForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('signin-email').value;
            const password = document.getElementById('signin-password').value;
            
            const result = await authService.signIn(email, password);
            if (result.success) {
                hideAuthModal();
            } else {
                alert(result.error);
            }
        });
    }

    if (signUpForm) {
        signUpForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;
            const username = document.getElementById('signup-username').value;
            
            const result = await authService.signUp(email, password, username);
            if (result.success) {
                hideAuthModal();
            } else {
                alert(result.error);
            }
        });
    }
});