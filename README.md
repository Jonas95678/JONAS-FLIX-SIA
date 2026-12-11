# SIA101 REST API – Movie Database

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technologies Used](#2-technologies-used)
3. [Project Structure](#3-project-structure)
   - [Main folders and files](#main-folders-and-files)
4. [Installation and Setup](#4-installation-and-setup)
   - [Requirements](#requirements)
   - [Step 1 – Install dependencies](#step-1--install-dependencies)
   - [Step 2 – Configure Firebase credentials](#step-2--configure-firebase-credentials)
   - [Step 3 – Start the server](#step-3--start-the-server)
5. [API Base URL and Authentication](#5-api-base-url-and-authentication)
   - [Authentication endpoints](#authentication-endpoints)
   - [Register – sample request](#register--sample-request)
   - [Login – sample request](#login--sample-request)
   - [Refresh token – sample request](#refresh-token--sample-request)
   - [Bearer-token authorization](#bearer-token-authorization)
6. [Resource Endpoints and HTTP Methods](#6-resource-endpoints-and-http-methods)
   - [Endpoint summary](#endpoint-summary)
   - [Full HTTP method map](#full-http-method-map)
7. [Sample Request Bodies](#7-sample-request-bodies)
   - [Movie](#movie--post-apimovies)
   - [Genre](#genre--post-apigenres)
   - [Director](#director--post-apidirectors)
   - [Actor](#actor--post-apiactors)
   - [MovieActor](#movieactor--post-apimovieactors)
   - [Review](#review--post-apireviews)
   - [Bulk creation](#bulk-creation)
8. [Sample Responses and HTTP Status Codes](#8-sample-responses-and-http-status-codes)
   - [Successful GET response](#successful-get-response)
   - [Successful create response](#successful-create-response)
   - [Successful update response](#successful-update-response)
   - [Successful delete response](#successful-delete-response)
   - [Common status codes to verify in Postman](#common-status-codes-to-verify-in-postman)
9. [Postman Testing Procedure](#9-postman-testing-procedure)
10. [GitHub Submission and Sensitive-File Safety](#10-github-submission-and-sensitive-file-safety)

---


## 1. Project Overview

The **SIA101 REST API** is a backend application built with Node.js and Express.js. It connects to **Firebase Cloud Firestore** through the Firebase Admin SDK and provides REST endpoints for managing a movie database.

The API supports CRUD operations—Create, Read, Update, and Delete—for six related resources:

1. **Movies** – movie title, description, release year, genre, director, duration, rating, Oscar status, poster URL, and backdrop URL.
2. **Genres** – genre name and description.
3. **Directors** – first name, last name, nationality, and birth year.
4. **Actors** – first name, last name, nationality, and birth year.
5. **MovieActors** – relationship between a movie and an actor, including the character name.
6. **Reviews** – movie reference, reviewer name, rating, comment, and review date.

The API also provides Firebase Authentication endpoints for account registration, login, and refreshing an ID token. `GET` requests for the six resource collections are public. Create, update, and delete operations are protected by Firebase Bearer ID-token authentication.

## 2. Technologies Used

| Technology | Use in this project |
|---|---|
| **Node.js** | JavaScript runtime for the backend. |
| **Express.js 5** | Creates the HTTP server, middleware pipeline, and REST routes. |
| **Firebase Admin SDK** | Connects the server to Firebase and verifies Firebase ID tokens. |
| **Cloud Firestore** | NoSQL database used to store the six resource collections. |
| **Firebase Authentication** | Registers users, authenticates login credentials, and refreshes ID tokens. |
| **CORS** | Enables cross-origin requests. |
| **Postman** | Sends and tests HTTP requests and verifies response codes and data. |
| **npm** | Installs and manages Node.js dependencies. |

## 3. Project Structure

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
├── .gitignore
├── AUTH_SETUP.md
├── package.json
├── package-lock.json
├── README.md
├── server.js
└── testFirestore.js
```

### Main folders and files

- **`configuration/`** – initializes Firebase and loads environment configuration.
- **`controllers/`** – contains the logic for handling authentication and resource requests.
- **`middleware/`** – verifies Firebase Bearer ID tokens for protected requests.
- **`routes/`** – defines the API endpoints and connects them to controller functions.
- **`services/`** – contains ID-generation services used when creating records.
- **`server.js`** – configures Express, JSON parsing, CORS, route mounting, and the server port.
- **`AUTH_SETUP.md`** – provides additional Firebase Authentication and Bearer-token setup instructions.
- **`testFirestore.js`** – utility for checking the Firestore connection.
- **`.gitignore`** – excludes dependencies and sensitive configuration files from Git.

The following private files must be created locally and must not be committed:

```text
.env
credentials/
└── serviceAccountKey.json
```

## 4. Installation and Setup

### Requirements

- Node.js and npm installed.
- A Firebase project.
- Cloud Firestore enabled in the Firebase project.
- Firebase Authentication enabled with the **Email/Password** sign-in provider.
- A Firebase Admin service-account key for the same Firebase project.

### Step 1 – Install dependencies

Open a terminal in the project directory:

```bash
npm install
```

The main dependencies declared in `package.json` are:

```bash
npm install express cors firebase-admin
```

### Step 2 – Configure Firebase credentials

Create a `.env` file in the same directory as `server.js`:

```env
FIREBASE_WEB_API_KEY=your_firebase_web_api_key
```

Create a `credentials` folder and place the Firebase Admin SDK service-account JSON file inside it using this exact filename:

```text
credentials/serviceAccountKey.json
```

The service-account key must belong to the Firebase project used by this API. Do not paste the key into this README or commit it to GitHub.

In the Firebase Console, enable **Authentication → Sign-in method → Email/Password**.

### Step 3 – Start the server

```bash
npm start
```

The application listens on:

```text
http://localhost:3000
```

Check the public health endpoint:

```http
GET http://localhost:3000/
```

A successful health-check response is JSON indicating that the SIA101 REST API server is running.

## 5. API Base URL and Authentication

**Base URL**

```text
http://localhost:3000
```

### Authentication endpoints

| HTTP method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Create a Firebase user account. | Public |
| POST | `/api/auth/login` | Sign in using email and password. | Public |
| POST | `/api/auth/refresh` | Exchange a refresh token for a new ID token. | Public |

### Register – sample request

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "email": "student@example.com",
  "password": "YourPassword123"
}
```

A successful response includes the user's `uid`, an ID token (`token` / `idToken`), a `refreshToken`, and token expiration information.

### Login – sample request

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "student@example.com",
  "password": "YourPassword123"
}
```

A successful response returns a new ID token and refresh token.

### Refresh token – sample request

```http
POST /api/auth/refresh
Content-Type: application/json
```

```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```

The response contains a refreshed ID token and a rotated refresh token. Save and use the latest returned refresh token.

### Bearer-token authorization

All `GET` requests for the six resource collections are public. The following methods require a valid Firebase ID token:

- `POST`
- `PUT`
- `PATCH`
- `DELETE`

In Postman, open **Authorization → Bearer Token** and paste the latest ID token returned by register, login, or refresh. Alternatively, add this header:

```http
Authorization: Bearer YOUR_FIREBASE_ID_TOKEN
```

Missing, invalid, expired, or revoked tokens should be tested as authentication-negative scenarios. The API's token-verification middleware determines the corresponding error response.

## 6. Resource Endpoints and HTTP Methods

Each resource supports:

- `GET /resource` – retrieve all records.
- `GET /resource/:id` – retrieve one record by ID.
- `POST /resource` – create one record.
- `POST /resource/bulk` – create multiple records in one request.
- `PUT /resource/:id` – replace/update a record.
- `PATCH /resource/:id` – update selected fields.
- `DELETE /resource/:id` – delete a record.

### Endpoint summary

| Resource | Collection endpoint | Individual record endpoint |
|---|---|---|
| Movies | `/api/movies` | `/api/movies/:id` |
| Genres | `/api/genres` | `/api/genres/:id` |
| Directors | `/api/directors` | `/api/directors/:id` |
| Actors | `/api/actors` | `/api/actors/:id` |
| MovieActors | `/api/movieActors` | `/api/movieActors/:id` |
| Reviews | `/api/reviews` | `/api/reviews/:id` |

### Full HTTP method map

| Resource | GET all | GET one | POST one | POST bulk | PUT | PATCH | DELETE |
|---|---|---|---|---|---|---|---|
| Movies | `/api/movies` | `/api/movies/:id` | `/api/movies` | `/api/movies/bulk` | `/api/movies/:id` | `/api/movies/:id` | `/api/movies/:id` |
| Genres | `/api/genres` | `/api/genres/:id` | `/api/genres` | `/api/genres/bulk` | `/api/genres/:id` | `/api/genres/:id` | `/api/genres/:id` |
| Directors | `/api/directors` | `/api/directors/:id` | `/api/directors` | `/api/directors/bulk` | `/api/directors/:id` | `/api/directors/:id` | `/api/directors/:id` |
| Actors | `/api/actors` | `/api/actors/:id` | `/api/actors` | `/api/actors/bulk` | `/api/actors/:id` | `/api/actors/:id` | `/api/actors/:id` |
| MovieActors | `/api/movieActors` | `/api/movieActors/:id` | `/api/movieActors` | `/api/movieActors/bulk` | `/api/movieActors/:id` | `/api/movieActors/:id` | `/api/movieActors/:id` |
| Reviews | `/api/reviews` | `/api/reviews/:id` | `/api/reviews` | `/api/reviews/bulk` | `/api/reviews/:id` | `/api/reviews/:id` | `/api/reviews/:id` |

For every resource above, `GET` is public and all other listed methods require a Bearer token.

## 7. Sample Request Bodies

The API generates record IDs. Do not include the generated ID field when creating a new record.

### Movie – POST `/api/movies`

```json
{
  "title": "Inception",
  "description": "A thief enters people's dreams to steal secrets and is assigned to plant an idea.",
  "releaseYear": 2010,
  "genreId": "GEN001",
  "directorId": "DIR001",
  "duration": 148,
  "rating": 8.8,
  "receivedOscar": true,
  "posterURL": "https://example.com/inception-poster.jpg",
  "backdropURL": "https://example.com/inception-backdrop.jpg"
}
```

Use existing `genreId` and `directorId` values from your database.

### Genre – POST `/api/genres`

```json
{
  "genreName": "Science Fiction",
  "description": "Stories based on science and imagined future concepts."
}
```

### Director – POST `/api/directors`

```json
{
  "firstName": "Christopher",
  "lastName": "Nolan",
  "nationality": "British-American",
  "birthyear": 1970
}
```

### Actor – POST `/api/actors`

```json
{
  "firstName": "Leonardo",
  "lastName": "DiCaprio",
  "nationality": "American",
  "birthyear": 1974
}
```

### MovieActor – POST `/api/movieActors`

```json
{
  "movieId": "MOV001",
  "actorId": "ACT001",
  "characterName": "Dom Cobb"
}
```

Use existing movie and actor IDs.

### Review – POST `/api/reviews`

```json
{
  "movieId": "MOV001",
  "reviewerName": "Alex",
  "rating": 9,
  "comment": "An imaginative and well-crafted movie.",
  "reviewDate": "2026-12-11"
}
```

Use an existing movie ID.

### Bulk creation

Bulk endpoints accept an array of records. For example, the genre, director, actor, movieActor, and review bulk controllers accept a `records` array:

```json
{
  "records": [
    {
      "genreName": "Drama",
      "description": "Stories focused on emotional and realistic characters."
    },
    {
      "genreName": "Comedy",
      "description": "Stories intended to entertain through humor."
    }
  ]
}
```

The movie bulk controller accepts a `movies` array or a `records` array:

```json
{
  "movies": [
    {
      "title": "Example Movie",
      "description": "Example description.",
      "releaseYear": 2024,
      "genreId": "GEN001",
      "directorId": "DIR001",
      "duration": 120,
      "rating": 8,
      "receivedOscar": false,
      "posterURL": "https://example.com/poster.jpg",
      "backdropURL": "https://example.com/backdrop.jpg"
    }
  ]
}
```

The API validates bulk records and limits a bulk request to 450 records.

## 8. Sample Responses and HTTP Status Codes

### Successful GET response

A successful collection GET returns the records as a JSON array. A successful single-record GET returns the requested record as JSON.

### Successful create response

Single-record creation returns HTTP `201 Created` with the created record and its generated ID. Bulk creation returns HTTP `201 Created` with a message, count, and created records.

Example bulk response shape:

```json
{
  "message": "2 genres created successfully",
  "count": 2,
  "genres": [
    {
      "genreId": "GEN001",
      "genreName": "Drama",
      "description": "Dramatic stories."
    },
    {
      "genreId": "GEN002",
      "genreName": "Comedy",
      "description": "Comedic stories."
    }
  ]
}
```

### Successful update response

`PUT` and `PATCH` return HTTP `200 OK` with a JSON response describing the updated record.

### Successful delete response

`DELETE` returns HTTP `200 OK` with a JSON confirmation response.

### Common status codes to verify in Postman

| Status | Meaning | Example test |
|---|---|---|
| `200 OK` | Request succeeded. | GET, PUT, PATCH, DELETE, successful login/refresh. |
| `201 Created` | New record/account created. | POST resource or successful registration. |
| `400 Bad Request` | Invalid or incomplete request data. | Missing required fields or invalid bulk payload. |
| `401 Unauthorized` | Authentication is missing or invalid. | Missing, invalid, expired, or revoked Bearer token; invalid login credentials. |
| `404 Not Found` | Requested resource/record does not exist. | GET, PUT, PATCH, or DELETE using an unknown record ID. |
| `500 Internal Server Error` | Unexpected server-side failure. | Server or database operation error. |

The exact status and response body should be confirmed by sending each test to the running API. Do not assume an error code without checking the implementation's response.

## 9. Postman Testing Procedure

1. Start the API using `npm start`.
2. Create a Postman request using the base URL `http://localhost:3000`.
3. Test public GET requests for each collection.
4. Register or log in using the authentication endpoints.
5. Copy the returned Firebase ID token.
6. Add the ID token as a Bearer token for POST, PUT, PATCH, and DELETE requests.
7. Test creation with POST, including the bulk endpoint.
8. Test updates with PUT and PATCH.
9. Test deletion with DELETE.
10. Send GET requests again to verify the database changes.
11. Test missing and invalid tokens, invalid request bodies, and nonexistent IDs.
12. Save screenshots or export the Postman collection/environment as evidence showing request methods, URLs, authorization headers, response status codes, response bodies, and test results.

For database verification, retrieve the affected record after a create/update operation and retrieve the collection or record again after deletion.

## 10. GitHub Submission and Sensitive-File Safety

Before pushing the project to GitHub:

- Confirm `.env` is excluded.
- Confirm `credentials/serviceAccountKey.json` is excluded.
- Confirm `node_modules/` is excluded.
- Never commit Firebase service-account private keys, passwords, or other secrets.
- Keep `.gitignore` in the repository.
- Include this `README.md` and the complete source code.

The repository URL configured in this project's `package.json` is:

[https://github.com/Jonas95678/JONAS-FLIX-SIA](https://github.com/Jonas95678/JONAS-FLIX-SIA)

Verify that the repository is accessible to your instructor and that the latest source code has actually been pushed before submitting the link.

---

**Project:** SIA101 REST API  
**Backend:** Node.js + Express.js  
**Database:** Firebase Cloud Firestore  
**Authentication:** Firebase Authentication and Bearer ID Tokens