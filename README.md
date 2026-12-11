# SIA101 REST API

## Project Overview

The **SIA101 REST API** is a Node.js and Express-based REST API for managing a movie database stored in **Google Firebase Cloud Firestore**. It provides endpoints to create, retrieve, update, and delete movie-related records.

The API manages six main collections:

- **Movies** – movie details, release year, duration, rating, Oscar status, poster, and backdrop URLs.
- **Genres** – movie genre information.
- **Directors** – director information.
- **Actors** – actor information.
- **MovieActors** – connects actors to movies and stores each actor's character name.
- **Reviews** – movie reviews, ratings, reviewer names, and review dates.

The project also includes Firebase Authentication endpoints for account registration, login, and ID-token refreshing. Read operations (`GET`) for the six collections are public, while data-changing operations require a valid Firebase ID token sent as a Bearer token.

## Technologies Used

| Technology | Purpose |
|---|---|
| **Node.js** | JavaScript runtime for the backend application. |
| **Express.js 5** | Creates the REST API server and handles routes and HTTP requests. |
| **Firebase Admin SDK** | Connects the backend to Firebase services and verifies Firebase ID tokens. |
| **Cloud Firestore** | Stores movie, genre, director, actor, movie-actor, and review records. |
| **Firebase Authentication** | Handles user registration, login, and token refreshing. |
| **CORS** | Allows the API to accept requests from configured browser-based clients. |
| **Postman** | Used to send API requests and test endpoint responses. |

## Project Structure

```text
CASILANG_REST_API/
│
├── configuration/
│   ├── firebaseConfig.js
│   └── loadEnv.js
│
├── controllers/
│   ├── actorController.js
│   ├── authController.js
│   ├── directorController.js
│   ├── genreController.js
│   ├── movieActorController.js
│   ├── movieController.js
│   └── reviewController.js
│
├── credentials/
│   └── serviceAccountKey.json
│
├── middleware/
│   └── verifyFirebaseToken.js
│
├── routes/
│   ├── actorRoutes.js
│   ├── authRoutes.js
│   ├── directorRoutes.js
│   ├── genreRoutes.js
│   ├── movieActorRoutes.js
│   ├── movieRoutes.js
│   └── reviewRoutes.js
│
├── services/
│   ├── movieIdGenerator.js
│   └── sharedIdGenerator.js
│
├── .env
├── .gitignore
├── AUTH_SETUP.md
├── package.json
├── package-lock.json
├── server.js
└── testFirestore.js
```

### Folder and File Description

- **`configuration/`** – Loads environment settings and initializes the Firebase Admin SDK and Firestore connection.
- **`controllers/`** – Contains the request-handling logic for authentication and each database collection.
- **`credentials/`** – Holds the Firebase Admin service-account credential file. This file is private and must not be committed or shared.
- **`middleware/`** – Contains Firebase Bearer-token verification used to protect data-changing routes.
- **`routes/`** – Defines the API endpoints and connects them to their controllers.
- **`services/`** – Contains the ID-generation logic used when creating records.
- **`server.js`** – Main application entry point. Configures Express, middleware, routes, and the server port.
- **`AUTH_SETUP.md`** – Explains Firebase Authentication setup and how to use access tokens in Postman.
- **`testFirestore.js`** – Utility script for testing the Firestore connection.
- **`.env`** – Stores environment variables such as the Firebase Web API key. Do not publish this file.

> **Note:** `node_modules/` is created by npm when dependencies are installed. It is not included in the project structure above because it contains installed third-party packages.

## API Endpoints

The API runs locally at:

```text
http://localhost:3000
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Registers a Firebase user account. |
| POST | `/api/auth/login` | Signs in an existing user. |
| POST | `/api/auth/refresh` | Refreshes the Firebase ID token. |

### Movie Database Collections

The following endpoint groups support retrieving all records, retrieving a record by ID, creating a record, updating a record, partially updating a record, and deleting a record.

| Collection | Base endpoint | Bulk creation |
|---|---|---|
| Movies | `/api/movies` | `POST /api/movies/bulk` |
| Genres | `/api/genres` | `POST /api/genres/bulk` |
| Directors | `/api/directors` | `POST /api/directors/bulk` |
| Actors | `/api/actors` | `POST /api/actors/bulk` |
| MovieActors | `/api/movieActors` | `POST /api/movieActors/bulk` |
| Reviews | `/api/reviews` | `POST /api/reviews/bulk` |

For individual records, use the record ID in the URL, for example:

```text
GET    /api/movies
GET    /api/movies/MOV001
POST   /api/movies
PUT    /api/movies/MOV001
PATCH  /api/movies/MOV001
DELETE /api/movies/MOV001
```

### Access and Authentication Rules

- `GET` requests to the six collection endpoints are public and do not require a token.
- `POST`, `PUT`, `PATCH`, and `DELETE` requests to the six collections require a valid Firebase ID token.
- Authentication endpoints (`register`, `login`, and `refresh`) are public.
- The root endpoint (`GET /`) is a public server health check.

For protected requests, include this HTTP header:

```http
Authorization: Bearer YOUR_FIREBASE_ID_TOKEN
```

## Installation and Setup

### 1. Install dependencies

Open a terminal in the project directory and run:

```bash
npm install
```

### 2. Configure Firebase

1. Create or select the Firebase project.
2. Enable **Authentication → Sign-in method → Email/Password** in the Firebase Console.
3. Create a `.env` file in the same directory as `server.js`.
4. Add your Firebase Web API key:

```env
FIREBASE_WEB_API_KEY=your_firebase_web_api_key
```

5. Place your Firebase Admin service-account JSON file at:

```text
credentials/serviceAccountKey.json
```

Use the service account for the same Firebase project that contains your Firestore database and Authentication users.

### 3. Start the API server

```bash
npm start
```

The server listens at:

```text
http://localhost:3000
```

To check whether the server is running, open:

```text
GET http://localhost:3000/
```

## Testing with Postman

Use Postman to test the API endpoints.

1. Start the API server.
2. Send a `POST` request to `/api/auth/register` or `/api/auth/login` with an email and password in **Body → raw → JSON**.
3. Copy the returned Firebase ID token (`token` or `idToken`).
4. For protected collection requests, select **Authorization → Bearer Token** and paste the ID token.
5. Send requests to the collection endpoints and inspect the response status and body.

Example login body:

```json
{
  "email": "your-email@example.com",
  "password": "your-password"
}
```

See [`AUTH_SETUP.md`](AUTH_SETUP.md) for the detailed authentication instructions.

## Security Notes

- Never upload `.env` or `credentials/serviceAccountKey.json` to a public repository.
- Do not paste Firebase service-account credentials or API secrets into public chats, screenshots, or documentation.
- Keep `.env` and the `credentials/` directory excluded from version control.
- If a service-account key or other secret has been exposed, revoke or rotate it in the relevant Google/Firebase console.
- Use a valid Firebase ID token for all protected data-changing requests.
