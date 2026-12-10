# Firebase Authentication and Bearer Tokens — SIA101 REST API

## 1. Configure Firebase

Create a `.env` file beside `server.js`:

```env
FIREBASE_WEB_API_KEY=your_firebase_web_api_key
```

Enable **Authentication → Sign-in method → Email/Password** in Firebase Console. The API also needs the existing Firebase Admin service-account file at `credentials/serviceAccountKey.json` for Firestore and ID-token verification. Keep the service-account key and `.env` private; do not commit them.

## 2. Create a new account

Postman request:

- Method: `POST`
- URL: `http://localhost:3000/api/auth/register`
- Body → raw → JSON:

```json
{
  "email": "your-email@example.com",
  "password": "your-password"
}
```

A successful response returns `uid`, `token` / `idToken`, `refreshToken`, and `expiresIn`. Copy `token` to use as the Bearer token.

## 3. Sign in when you already have an account

Use:

- Method: `POST`
- URL: `http://localhost:3000/api/auth/login`
- Body → raw → JSON:

```json
{
  "email": "your-existing-email@example.com",
  "password": "your-password"
}
```

The response returns a fresh `token` / `idToken` and a `refreshToken`. Use the new `token` for protected requests.

## 4. Refresh an expired ID token

Firebase ID tokens normally expire after about one hour. If you saved the `refreshToken` from registration or login, request a new ID token without entering the password again:

- Method: `POST`
- URL: `http://localhost:3000/api/auth/refresh`
- Body → raw → JSON:

```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```

The response contains a new `token` / `idToken` and a rotated `refreshToken`. Save the returned refresh token and use the new ID token as the Bearer token. If the refresh token is invalid, expired, or revoked, sign in again through `/api/auth/login`.

## 5. Use the Bearer token in Postman

For POST, PUT, PATCH, and DELETE requests under `/api/movies`, `/api/genres`, `/api/directors`, `/api/actors`, `/api/movieActors`, and `/api/reviews`:

1. Open Postman's **Authorization** tab.
2. Select **Bearer Token**.
3. Paste the latest `token` returned by register, login, or refresh.

You can also send the header manually:

```http
Authorization: Bearer YOUR_ID_TOKEN
```

## 6. Public and protected routes

- All `GET` requests to the six resource collections remain public and do not require a token.
- `POST`, `PUT`, `PATCH`, and `DELETE` requests to those collections require a valid Firebase ID token.
- `POST /api/auth/register`, `POST /api/auth/login`, and `POST /api/auth/refresh` are public authentication endpoints.
- The default `/` health-check route remains public.

## 7. Start the API

Run `npm install` if needed, then `npm start`.
