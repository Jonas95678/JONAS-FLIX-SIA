# SIA101 REST API Guide

This guide explains how to use the SIA101 REST API in Postman. It covers signing in, getting data, adding records, editing records, deleting records, and adding many records at once.

**Base URL:** `http://localhost:3000`  
**Database:** Firebase Cloud Firestore

---

## 1. Quick guide: which requests need a token?

A **token** is used to prove that you are signed in.

| What you want to do | HTTP method | Token needed? |
|---|---|---|
| View all records | GET | No |
| View one record | GET | No |
| Register an account | POST | No |
| Log in | POST | No |
| Get a new token | POST | No |
| Add a record | POST | Yes |
| Add many records | POST | Yes |
| Replace a record | PUT | Yes |
| Edit selected fields | PATCH | Yes |
| Delete a record | DELETE | Yes |

The six data sections are **Movies, Genres, Directors, Actors, MovieActors, and Reviews**.

### How to add your token in Postman

1. Open the request that you want to send.
2. Select **Authorization**.
3. Set **Auth Type** to **Bearer Token**.
4. Paste the value of `token` from your login or registration response.
5. Send the request.

Paste only the token value. Do not type the word `Bearer` in the Token field. Postman adds it for you.

---

## 2. Account requests

These requests do not need a token.

### Create an account

**POST** `/api/auth/register`

Body → raw → JSON:

```json
{
  "email": "newuser@example.com",
  "password": "your-password"
}
```

If successful, the response includes the user's `uid`, `email`, `token`, `idToken`, `refreshToken`, and `expiresIn`.

Use `token` (or `idToken`, which is the same ID token) for protected requests.

### Log in

**POST** `/api/auth/login`

Body → raw → JSON:

```json
{
  "email": "youraccount@example.com",
  "password": "your-password"
}
```

The response gives you a fresh `token` and a `refreshToken`. Use the `token` for protected requests.

### Get a new token when the old one expires

Firebase ID tokens normally expire after about **1 hour**.

**POST** `/api/auth/refresh`

Body → raw → JSON:

```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```

Copy the new `token` from the response and use it in Postman's Bearer Token field. Save the newly returned `refreshToken` too.

**Remember the difference:**
- `token` / `idToken` — use this as the Bearer token.
- `refreshToken` — send this only to `/api/auth/refresh` to get a new ID token.

If refreshing fails because the refresh token is invalid or revoked, log in again using `/api/auth/login`.

Keep both tokens private. Do not share them in screenshots or public messages.

---

## 3. The six data sections

Each section uses the same basic requests. Replace `{resource}` with the section name and `:id` with the record's ID.

| Action | Request |
|---|---|
| Get every record | `GET /api/{resource}` |
| Get one record | `GET /api/{resource}/:id` |
| Add one record | `POST /api/{resource}` |
| Add many records | `POST /api/{resource}/bulk` |
| Replace a record | `PUT /api/{resource}/:id` |
| Edit selected fields | `PATCH /api/{resource}/:id` |
| Delete a record | `DELETE /api/{resource}/:id` |

Use one of these resource names:

| Data section | Resource name | Example ID |
|---|---|---|
| Movies | `movies` | `MOV001` |
| Genres | `genres` | `GEN001` |
| Directors | `directors` | `DIR001` |
| Actors | `actors` | `ACT001` |
| MovieActors | `movieActors` | `MA001` |
| Reviews | `reviews` | `REV001` |

All GET requests are public. The other data-changing requests need a valid Bearer token.

---

## 4. Fields to send when adding a record

Send the fields shown for the section you are adding. The API creates the record ID automatically, so **do not add an ID field** to the request body.

### Movies — `/api/movies`

| Field | What it means |
|---|---|
| `title` | Movie title |
| `description` | Short description of the movie |
| `releaseYear` | Year the movie was released |
| `genreId` | ID of the movie's genre |
| `directorId` | ID of the movie's director |
| `duration` | Movie length |
| `rating` | Movie rating |
| `receivedOscar` | Oscar recognition value |
| `posterURL` | Link to the movie poster |
| `backdropURL` | Link to the movie backdrop |

Example:

```json
{
  "title": "Interstellar",
  "description": "A team travels through space to find a future for humanity.",
  "releaseYear": 2014,
  "genreId": "GEN001",
  "directorId": "DIR001",
  "duration": 169,
  "rating": 8.7,
  "receivedOscar": true,
  "posterURL": "https://example.com/poster.jpg",
  "backdropURL": "https://example.com/backdrop.jpg"
}
```

### Genres — `/api/genres`

```json
{
  "genreName": "Science Fiction",
  "description": "Stories about imagined science and technology."
}
```

### Directors — `/api/directors`

```json
{
  "firstName": "Christopher",
  "lastName": "Nolan",
  "nationality": "British-American",
  "birthyear": 1970
}
```

### Actors — `/api/actors`

```json
{
  "firstName": "Matthew",
  "lastName": "McConaughey",
  "nationality": "American",
  "birthyear": 1969
}
```

### MovieActors — `/api/movieActors`

This section connects an actor to a movie.

```json
{
  "movieId": "MOV001",
  "actorId": "ACT001",
  "characterName": "Cooper"
}
```

### Reviews — `/api/reviews`

```json
{
  "movieId": "MOV001",
  "reviewerName": "Alex",
  "rating": 9,
  "comment": "A memorable science-fiction film.",
  "reviewDate": "2026-12-10"
}
```

Use IDs that already exist in your database when filling in `genreId`, `directorId`, `movieId`, or `actorId`.

---

## 5. Add many records at once (Bulk)

Bulk means sending several records in one request instead of adding them one by one.

Bulk requests need a Bearer token. The request body must contain a non-empty array with no more than **450 records**. Each record must include the required fields for its section.

### Bulk Movies

**POST** `/api/movies/bulk`

Movies accepts either a `movies` array or a `records` array. Example using `movies`:

```json
{
  "movies": [
    {
      "title": "Movie One",
      "description": "Description",
      "releaseYear": 2020,
      "genreId": "GEN001",
      "directorId": "DIR001",
      "duration": 120,
      "rating": 8.0,
      "receivedOscar": false,
      "posterURL": "https://example.com/one.jpg",
      "backdropURL": "https://example.com/one-bg.jpg"
    },
    {
      "title": "Movie Two",
      "description": "Description",
      "releaseYear": 2021,
      "genreId": "GEN002",
      "directorId": "DIR002",
      "duration": 110,
      "rating": 7.5,
      "receivedOscar": false,
      "posterURL": "https://example.com/two.jpg",
      "backdropURL": "https://example.com/two-bg.jpg"
    }
  ]
}
```

### Bulk Genres, Directors, Actors, MovieActors, and Reviews

Use the matching endpoint:

- `POST /api/genres/bulk`
- `POST /api/directors/bulk`
- `POST /api/actors/bulk`
- `POST /api/movieActors/bulk`
- `POST /api/reviews/bulk`

For these five sections, put the records inside a `records` array.

Example for Actors:

```json
{
  "records": [
    {
      "firstName": "Actor One",
      "lastName": "Surname",
      "nationality": "American",
      "birthyear": 1980
    },
    {
      "firstName": "Actor Two",
      "lastName": "Surname",
      "nationality": "British",
      "birthyear": 1985
    }
  ]
}
```

Change the fields to match the section you are uploading. The API checks the records before saving them. If validation fails, the request returns an error and the bulk records are not saved. A successful request returns the number of records created and the created records.

---

## 6. Edit and delete records

These examples use Movies or Genres. Use the same pattern for the other sections.

### Replace a record — PUT

PUT replaces the record's fields. Send all required fields for that section.

**PUT** `/api/genres/GEN001`

```json
{
  "genreName": "Science Fiction",
  "description": "Updated genre description."
}
```

### Edit only selected fields — PATCH

PATCH changes only the fields you include. You do not need to send every field.

**PATCH** `/api/movies/MOV001`

```json
{
  "rating": 9.1,
  "receivedOscar": true
}
```

### Delete a record — DELETE

**DELETE** `/api/movies/MOV001`

Replace `MOV001` with the ID of the record you want to delete. A successful delete returns a success response. If the record does not exist, the API returns `404`.

---

## 7. How record IDs work

You do not need to create IDs yourself. The API generates them when you add records.

| Data section | ID format | Example |
|---|---|---|
| Movies | `MOV` + number | `MOV001` |
| Genres | `GEN` + number | `GEN001` |
| Directors | `DIR` + number | `DIR001` |
| Actors | `ACT` + number | `ACT001` |
| MovieActors | `MA` + number | `MA001` |
| Reviews | `REV` + number | `REV001` |

When you delete a record through the API, its ID number becomes available to be used again in that section. Single-record and bulk requests use the same ID generator for each section.

---

## 8. Common response codes

| Code | Simple meaning |
|---|---|
| `200` | The request worked. |
| `201` | A record or account was created. |
| `400` | Something is missing or incorrect in the request. |
| `401` | The token is missing, invalid, or expired, or the login details are incorrect. |
| `404` | The record could not be found. |
| `409` | The email is already registered. |
| `500` | Something went wrong on the server. |

Error responses include a `message` explaining the problem.

---

## 9. Example workflow in Postman

Here is a normal order for using the API:

1. **Create an account:** Send `POST /api/auth/register` with an email and password. If you already have an account, skip this step.
2. **Log in:** Send `POST /api/auth/login` with your email and password.
3. **Copy the token:** Copy the `token` value from the response.
4. **View records:** Use GET requests. You do not need to add a token.
5. **Make changes:** For POST, PUT, PATCH, DELETE, or bulk requests, add the token under **Authorization → Bearer Token**.
6. **Refresh when needed:** If the token expires, send your saved `refreshToken` to `POST /api/auth/refresh`. Use the new `token` returned by that request.

---

## 10. Important reminders

- GET requests for all six data sections are public. Anyone who can reach the API can read those records.
- Keep your `token` and `refreshToken` private.
- Do not include generated ID fields in create requests.
- For PUT, send all required fields. For PATCH, send only the fields you want to change.
- Use existing IDs when linking movies, genres, directors, and actors.
- The API checks allowed field names and required fields, but it does not perform every possible check on data types, rating ranges, URLs, or whether linked IDs exist.
