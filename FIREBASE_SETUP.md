# Firebase Setup Instructions for OtakuBoxd

## Prerequisites
- Firebase project already created (otakuboxd.firebaseapp.com)
- Firebase CLI installed (optional, for deployment)

## Required Firebase Services
1. **Authentication** - For user sign up/sign in
2. **Firestore Database** - For storing user profiles and anime lists

## Setup Steps

### 1. Enable Authentication
1. Go to Firebase Console → Authentication
2. Click "Get Started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password" provider
5. Save changes

### 2. Create Firestore Database
1. Go to Firebase Console → Firestore Database
2. Click "Create database"
3. Choose "Start in test mode" (we'll add security rules later)
4. Select your preferred location
5. Click "Done"

### 3. Set Security Rules
1. Go to Firestore Database → Rules tab
2. Replace the default rules with the content from `firestore.rules`
3. Click "Publish"

### 4. Test the Application
1. Open `index.html` in a web browser
2. Try to rate an anime - it should prompt for login
3. Create a new account with email/password
4. Rate an anime and check if it appears in "My List"
5. Search for users and test the follow functionality

## Features Implemented

### Authentication
- ✅ Email/Password sign up and sign in
- ✅ Unique username validation
- ✅ User profile creation in Firestore
- ✅ Authentication state management
- ✅ Protected routes (rating, my list, profile)

### User Profiles
- ✅ Profile page with user info and stats
- ✅ User search functionality
- ✅ Follow/Unfollow system
- ✅ View other users' anime lists
- ✅ Profile avatar generation

### Anime Management
- ✅ Add anime to personal list with ratings
- ✅ Remove anime from list
- ✅ View personal anime list
- ✅ Categorize anime by status (watching, completed, plan to watch)

### Social Features
- ✅ Search users by username
- ✅ Follow/Unfollow users
- ✅ View followers/following counts
- ✅ Compare anime lists between users

## File Structure
```
OtakuBoxd/
├── js/
│   ├── firebase-config.js    # Firebase configuration
│   ├── auth.js              # Authentication service
│   ├── user-service.js      # User management service
│   ├── profile.js           # Profile page functionality
│   └── storage.js           # Updated to use Firebase
├── assets/
│   └── auth-styles.css      # Authentication and profile styles
├── profile.html             # User profile page
├── firestore.rules          # Firestore security rules
└── FIREBASE_SETUP.md        # This file
```

## Security Notes
- Users can only read/write their own data
- User profiles are readable by all authenticated users (for search/follow)
- No image storage implemented (using UI Avatars for profile pictures)
- All sensitive operations require authentication

## Troubleshooting
1. **CORS Issues**: Make sure to serve files through a web server, not file://
2. **Authentication Errors**: Check Firebase console for error details
3. **Firestore Errors**: Verify security rules are properly set
4. **Module Import Errors**: Ensure all script tags have `type="module"` for Firebase imports

## Next Steps
- Deploy to Firebase Hosting
- Add more social features (comments, reviews)
- Implement anime recommendations based on friends' lists
- Add email verification for new accounts