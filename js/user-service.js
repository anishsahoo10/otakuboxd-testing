// User service using Firebase CDN

class UserService {
    async getUserProfile(userId) {
        try {
            const userDoc = await window.firebaseDb.collection('users').doc(userId).get();
            if (userDoc.exists) {
                return { success: true, data: userDoc.data() };
            }
            return { success: false, error: 'User not found' };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async searchUsers(username) {
        try {
            const querySnapshot = await window.firebaseDb.collection('users')
                .where('username', '>=', username)
                .where('username', '<=', username + '\uf8ff')
                .get();
            const users = [];
            querySnapshot.forEach((doc) => {
                users.push({ id: doc.id, ...doc.data() });
            });
            return { success: true, data: users };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async followUser(currentUserId, targetUserId) {
        try {
            await window.firebaseDb.collection('users').doc(currentUserId).update({
                following: firebase.firestore.FieldValue.arrayUnion(targetUserId)
            });
            
            await window.firebaseDb.collection('users').doc(targetUserId).update({
                followers: firebase.firestore.FieldValue.arrayUnion(currentUserId)
            });
            
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async unfollowUser(currentUserId, targetUserId) {
        try {
            await window.firebaseDb.collection('users').doc(currentUserId).update({
                following: firebase.firestore.FieldValue.arrayRemove(targetUserId)
            });
            
            await window.firebaseDb.collection('users').doc(targetUserId).update({
                followers: firebase.firestore.FieldValue.arrayRemove(currentUserId)
            });
            
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async addToAnimeList(userId, animeData) {
        try {
            const userDoc = await window.firebaseDb.collection('users').doc(userId).get();
            const userData = userDoc.data();
            const animeList = userData.animeList || [];
            
            const existingIndex = animeList.findIndex(anime => anime.mal_id === animeData.mal_id);
            
            if (existingIndex >= 0) {
                animeList[existingIndex] = { ...animeList[existingIndex], ...animeData };
            } else {
                animeList.push(animeData);
            }
            
            await window.firebaseDb.collection('users').doc(userId).update({
                animeList: animeList
            });
            
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async removeFromAnimeList(userId, animeId) {
        try {
            const userDoc = await window.firebaseDb.collection('users').doc(userId).get();
            const userData = userDoc.data();
            const animeList = userData.animeList || [];
            
            const updatedList = animeList.filter(anime => anime.mal_id !== animeId);
            
            await window.firebaseDb.collection('users').doc(userId).update({
                animeList: updatedList
            });
            
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

window.userService = new UserService();