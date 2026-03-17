# CookMate Backend — Auth & Favourites

Node.js + Express + TypeScript backend using **Firebase Authentication** and **Firestore** for user management and favourite recipes.

---

## 📁 Project Structure

```
src/
├── config/
│   └── firebase.ts          # Firebase Admin SDK init (Auth + Firestore)
├── controllers/
│   ├── authController.ts    # Sign up, profile, allergies, delete account
│   └── favoritesController.ts # Add / remove / list favourite recipes
├── middleware/
│   └── verifyToken.ts       # Firebase ID token verification
├── routes/
│   ├── authRoutes.ts        # /api/auth/*
│   └── recipeRoutes.ts      # /api/recipes/favorites/*
├── types/
│   └── index.ts             # TypeScript interfaces
└── index.ts                 # Express app entry point
```

---

## ⚙️ Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create/open your **CookMate** project
3. Enable **Email/Password** sign-in: _Authentication → Sign-in method_
4. Create **Firestore Database**: _Firestore Database → Create database_
5. Get service account key: _Project Settings → Service Accounts → Generate new private key_
6. Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

```env
FIREBASE_PROJECT_ID=cookmate-xxxxx
FIREBASE_PRIVATE_KEY_ID=abc123
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@cookmate-xxxxx.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=123456789
PORT=5000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8081
```

### 3. Firestore Security Rules (paste in Firebase Console)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /recipes/{recipeId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

### 4. Run in development

```bash
npm run dev
```

---

## 🔌 API Reference

All protected routes require:

```
Authorization: Bearer <Firebase_ID_Token>
```

The React Native client gets the ID token by calling `getIdToken()` on the Firebase Auth user object after `signInWithEmailAndPassword()`.

---

### Auth Routes — `/api/auth`

| Method   | Endpoint           | Auth | Description                                |
| -------- | ------------------ | ---- | ------------------------------------------ |
| `POST`   | `/signup`          | ❌   | Create account (Firebase Auth + Firestore) |
| `POST`   | `/forgot-password` | ❌   | Send password reset email                  |
| `GET`    | `/me`              | ✅   | Get current user profile                   |
| `PUT`    | `/profile`         | ✅   | Update name / password                     |
| `PUT`    | `/allergies`       | ✅   | Update allergy list                        |
| `PUT`    | `/fcm-token`       | ✅   | Update push notification token             |
| `DELETE` | `/account`         | ✅   | Delete account permanently                 |

#### POST `/api/auth/signup`

```json
// Request body
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123"
}

// Response 201
{
  "success": true,
  "message": "Account created successfully.",
  "data": { "uid": "...", "email": "john@example.com", "displayName": "John Doe" }
}
```

#### POST `/api/auth/forgot-password`

```json
// Request body
{ "email": "john@example.com" }

// Response 200
{ "success": true, "message": "If an account exists..." }
```

#### PUT `/api/auth/profile`

```json
// Request body (all fields optional)
{
  "firstName": "Jane",
  "lastName": "Doe",
  "newPassword": "newpassword123"
}
```

> ⚠️ **Important:** For password changes, the React Native app must call `reauthenticateWithCredential()` BEFORE calling this endpoint. The backend trusts the verified token.

#### PUT `/api/auth/allergies`

```json
{ "allergies": ["milk", "nuts", "seafood"] }
```

#### DELETE `/api/auth/account`

> ⚠️ The React Native app must call `reauthenticateWithCredential()` first.

---

### Favourites Routes — `/api/recipes`

All routes require `Authorization: Bearer <token>`.

| Method   | Endpoint                     | Description                               |
| -------- | ---------------------------- | ----------------------------------------- |
| `GET`    | `/favorites`                 | List all favourite recipes (full objects) |
| `POST`   | `/favorites`                 | Add a recipe to favourites                |
| `GET`    | `/favorites/check/:recipeId` | Check if a recipe is favourited           |
| `DELETE` | `/favorites/:recipeId`       | Remove a recipe from favourites           |
| `DELETE` | `/favorites`                 | Clear all favourites                      |

#### POST `/api/recipes/favorites`

```json
{ "recipeId": "recipe_001" }
```

#### GET `/api/recipes/favorites`

```json
// Response 200
{
  "success": true,
  "message": "Favourites retrieved.",
  "data": {
    "favorites": [
      {
        "id": "recipe_001",
        "title": "Honey Pancakes",
        "cook_time_minutes": 20,
        "calories": 350,
        "image_url": "..."
      }
    ]
  }
}
```

#### GET `/api/recipes/favorites/check/recipe_001`

```json
{ "success": true, "data": { "isFavorite": true } }
```

---

## 📱 React Native Integration Guide

### 1. Sign Up

```typescript
// Client-side: call this endpoint, then sign in with Firebase
const res = await axios.post("/api/auth/signup", {
  firstName,
  lastName,
  email,
  password,
});

// Then sign in to get ID token
const userCred = await signInWithEmailAndPassword(auth, email, password);
const idToken = await userCred.user.getIdToken();
// Store idToken for subsequent requests
```

### 2. Sign In (handled entirely client-side)

```typescript
import { signInWithEmailAndPassword } from "firebase/auth";

const userCred = await signInWithEmailAndPassword(
  firebaseAuth,
  email,
  password,
);
const idToken = await userCred.user.getIdToken();
// Pass as: Authorization: Bearer <idToken>
```

### 3. Google Sign-In

```typescript
// After Google sign-in, create the Firestore document if it doesn't exist
const userCred = await signInWithCredential(firebaseAuth, googleCredential);
const idToken = await userCred.user.getIdToken();
// Check if /api/auth/me returns 404 → if so, create profile manually
```

### 4. Toggle Favourite (heart button)

```typescript
const toggleFavorite = async (recipeId: string, isFavorited: boolean) => {
  const token = await currentUser.getIdToken();
  const headers = { Authorization: `Bearer ${token}` };

  if (isFavorited) {
    await axios.delete(`/api/recipes/favorites/${recipeId}`, { headers });
  } else {
    await axios.post("/api/recipes/favorites", { recipeId }, { headers });
  }
};
```

### 5. Delete Account

```typescript
import { reauthenticateWithCredential, EmailAuthProvider } from "firebase/auth";

// Step 1: Reauthenticate
const credential = EmailAuthProvider.credential(user.email, password);
await reauthenticateWithCredential(user, credential);

// Step 2: Call backend to delete Firestore data + Firebase Auth user
const token = await user.getIdToken();
await axios.delete("/api/auth/account", {
  headers: { Authorization: `Bearer ${token}` },
});
```

---

## 🗄️ Firestore Collections

### `users/{uid}`

```json
{
  "firebase_uid": "abc123",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "allergies": ["milk", "nuts"],
  "favorites": ["recipe_001", "recipe_002"],
  "fcm_token": "fcm_token_xyz",
  "device": {
    "device_id": "ESP32_01",
    "device_key": "secret",
    "last_seen": 1731370500
  },
  "created_at": 1731360000,
  "updated_at": 1731370000
}
```

### `recipes/{recipeId}`

```json
{
  "_id": "recipe_001",
  "title": "Honey Pancakes",
  "cook_time_minutes": 20,
  "calories": 350,
  "ingredients": [{ "name": "flour", "quantity": "200g" }],
  "allergens": ["gluten", "dairy"],
  "steps": [
    {
      "step_number": 1,
      "instruction": "Mix dry ingredients.",
      "duration_sec": 60
    }
  ],
  "cuisine_type": "International",
  "meal_type": "Breakfast",
  "created_at": 1731360000
}
```
