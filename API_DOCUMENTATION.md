# SIA101 REST API Guide

This guide explains how to use the SIA101 REST API in Postman. It covers account registration and login, reading records, adding records, editing and deleting records, bulk uploads, query parameters, authentication, and common responses.

**Base URL:** `http://localhost:3000`  
**Database:** Firebase Cloud Firestore

## Table of Contents

1. [Quick guide: which requests need a token?](#1-quick-guide-which-requests-need-a-token)
   - [How to add your token in Postman](#how-to-add-your-token-in-postman)
2. [Account requests](#2-account-requests)
   - [Create an account](#create-an-account)
   - [Log in](#log-in)
   - [Refresh an expired token](#refresh-an-expired-token)
3. [The six data sections](#3-the-six-data-sections)
4. [GET query parameters](#4-get-query-parameters)
   - [Supported query parameters](#supported-query-parameters)
   - [Collection query examples](#collection-query-examples)
   - [Example requests](#example-requests)
   - [Movie-specific query examples](#movie-specific-query-examples)
   - [Combine query parameters](#combine-query-parameters)
   - [Query parameter rules](#query-parameter-rules)
5. [Fields to send when adding a record](#5-fields-to-send-when-adding-a-record)
   - [Movies](#movies--apimovies)
   - [Genres](#genres--apigenres)
   - [Directors](#directors--apidirectors)
   - [Actors](#actors--apiactors)
   - [MovieActors](#movieactors--apimovieactors)
   - [Reviews](#reviews--apireviews)
6. [Add many records at once (Bulk)](#6-add-many-records-at-once-bulk)
   - [Bulk Movies](#bulk-movies)
   - [Bulk Genres, Directors, Actors, MovieActors, and Reviews](#bulk-genres-directors-actors-movieactors-and-reviews)
7. [Edit and delete records](#7-edit-and-delete-records)
   - [Replace a record — PUT](#replace-a-record--put)
   - [Edit selected fields — PATCH](#edit-selected-fields--patch)
   - [Delete a record — DELETE](#delete-a-record--delete)
8. [How record IDs work](#8-how-record-ids-work)
9. [Common response codes](#9-common-response-codes)
10. [Example workflow in Postman](#10-example-workflow-in-postman)
11. [Important reminders](#11-important-reminders)

---

## 1. Quick guide: which requests need a token?

A token proves that you are signed in.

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

1. Open the request.
2. Select **Authorization**.
3. Set **Auth Type** to **Bearer Token**.
4. Paste the `token` value from your login or registration response.
5. Send the request.

Paste only the token value. Do not type `Bearer` in the Token field; Postman adds it automatically.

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

The response includes account information and authentication tokens. Use the returned `token` (or `idToken`) for protected requests.

### Log in

**POST** `/api/auth/login`

```json
{
  "email": "youraccount@example.com",
  "password": "your-password"
}
```

Copy the returned `token` for protected requests.

### Refresh an expired token

**POST** `/api/auth/refresh`

```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```

Copy the new `token` from the response. Save the newly returned `refreshToken` as well. If refreshing fails because the refresh token is invalid or revoked, log in again.

**Remember:**
- `token` / `idToken` — use as the Bearer token.
- `refreshToken` — send only to `/api/auth/refresh`.

Keep both tokens private.

---

## 3. The six data sections

Replace `{resource}` with the resource name and `:id` with an actual record ID.

| Action | Request |
|---|---|
| Get every record | `GET /api/{resource}` |
| Get one record | `GET /api/{resource}/:id` |
| Add one record | `POST /api/{resource}` |
| Add many records | `POST /api/{resource}/bulk` |
| Replace a record | `PUT /api/{resource}/:id` |
| Edit selected fields | `PATCH /api/{resource}/:id` |
| Delete a record | `DELETE /api/{resource}/:id` |

| Data section | Resource name | Example ID |
|---|---|---|
| Movies | `movies` | `MOV001` |
| Genres | `genres` | `GEN001` |
| Directors | `directors` | `DIR001` |
| Actors | `actors` | `ACT001` |
| MovieActors | `movieActors` | `MA001` |
| Reviews | `reviews` | `REV001` |

All GET requests are public. Data-changing requests need a valid Bearer token.

---

## 4. GET query parameters

Query parameters let you filter, search, sort, and paginate records. Add them after `?` in the URL. Combine multiple parameters with `&`.

The SIA101 REST API supports query parameters for all six collections: **Movies, Genres, Directors, Actors, MovieActors, and Reviews**. These options help retrieve specific records without displaying an entire collection.

### Supported query parameters

| Parameter | Description | Example |
|---|---|---|
| `field=value` | Retrieves records with an exact field value. | `?genreName=Action` |
| `fieldContains=value` | Finds records where a text field contains the specified value. | `?titleContains=spider` |
| `search=value` | Searches the configured searchable fields of a collection. | `?search=tom` |
| `minField=value` | Retrieves records with a numeric or date value greater than or equal to the specified value. | `?minRating=7` |
| `maxField=value` | Retrieves records with a numeric or date value less than or equal to the specified value. | `?maxRating=10` |
| `sortBy=field` | Sorts the retrieved records using the specified field. | `?sortBy=rating&order=desc` |
| `order=asc/desc` | Sets the sorting direction. Must be used with `sortBy`. | `?sortBy=title&order=asc` |
| `page=value` | Specifies which page of results to retrieve. | `?page=2` |
| `limit=value` | Specifies the maximum number of records per page. | `?limit=10` |

### Collection query examples

The following examples illustrate the kinds of fields that can be queried in each collection. Use the field names supported by the corresponding collection.

| Collection | Example filters and searches |
|---|---|
| **Movies** | Filter by title, genre, director, release year, or Oscar status. Search title or description. Filter by minimum and maximum rating, duration, or release year. |
| **Genres** | Filter by genre name or description. Search for genre information and sort genres alphabetically. |
| **Directors** | Filter by first name, last name, nationality, or birth year. Search director information and filter by birth-year range. |
| **Actors** | Filter by first name, last name, nationality, or birth year. Search actor information and filter by birth-year range. |
| **MovieActors** | Filter by movie ID, actor ID, or character name. Search character and relationship information and sort by character name. |
| **Reviews** | Filter by movie ID, reviewer name, rating, comment, or review date. Search review information, filter by rating or review-date range, and sort by date or rating. |

### Example requests

```http
GET /api/movies?titleContains=spider
GET /api/movies?minRating=7&maxRating=10
GET /api/genres?genreName=Action
GET /api/directors?lastNameContains=nolan
GET /api/actors?nationality=American
GET /api/movieActors?movieId=MOV001
GET /api/reviews?minRating=8
GET /api/movies?sortBy=releaseYear&order=desc
GET /api/movies?page=1&limit=10
```

### Movie-specific query examples

**GET** `/api/movies`

| Feature | Example | Meaning |
|---|---|---|
| Oscar movies | `?receivedOscar=true` | Movies with `receivedOscar` set to true |
| Non-Oscar movies | `?receivedOscar=false` | Movies with `receivedOscar` set to false |
| Exact title | `?title=Inception` | Exact title match (case-insensitive) |
| Release year | `?releaseYear=2025` | Movies released in 2025 |
| Genre | `?genreId=GEN001` | Movies with this genre ID |
| Director | `?directorId=DIR001` | Movies with this director ID |
| Minimum rating | `?minRating=8` | Rating is at least 8 |
| Maximum rating | `?maxRating=10` | Rating is at most 10 |
| Rating range | `?minRating=7&maxRating=10` | Rating is between 7 and 10 |
| Partial title | `?titleContains=spider` | Title contains “spider” |
| Partial description | `?descriptionContains=dream` | Description contains “dream” |
| Search | `?search=adventure` | Searches title and description |
| Sort | `?sortBy=rating&order=desc` | Highest rating first |
| Pagination | `?limit=5&page=1` | First page, five results |

Other supported numeric range fields for movies are `releaseYear` and `duration`, for example:

- `?minReleaseYear=2020&maxReleaseYear=2026`
- `?minDuration=90&maxDuration=150`

Other exact movie fields supported by the updated controller include `description`, `duration`, `rating`, `posterURL`, `backdropURL`, `id`, and `movieId`.

### Combine query parameters

```http
GET {{BASE_URL}}/api/movies?receivedOscar=true&minRating=8&sortBy=rating&order=desc&limit=10&page=1
```

This filters for Oscar movies rated at least 8, sorts them from highest rating to lowest, and returns up to ten results on page one.

### Query parameter rules

1. Query parameters are used with GET-all collection endpoints.
2. Multiple query parameters can be combined in one request using `&`.
3. Text matching is case-insensitive.
4. Sorting supports `asc` (ascending) and `desc` (descending).
5. `order` must be `asc` or `desc` and must be used with `sortBy`.
6. Pagination starts at page `1`.
7. `limit` must be between `1` and `500`.
8. If pagination is requested without a page number, the default page is `1`; if no limit is supplied, the default limit is `20`.
9. Without pagination parameters, all matching records are returned.
10. Unsupported fields and invalid query values return HTTP `400 Bad Request`.
11. Boolean values must be `true` or `false`, and numeric values must be valid numbers.

Filtering, sorting, and pagination are processed by the API after retrieving records from Firestore. This implementation is intended for the current coursework-sized dataset. For a large database, Firestore-side filtering and pagination would be more efficient.

---

## 5. Fields to send when adding a record

The API generates IDs automatically. Do not include generated ID fields in create request bodies.

### Movies — `/api/movies`

| Field | Meaning |
|---|---|
| `title` | Movie title |
| `description` | Movie description |
| `releaseYear` | Release year |
| `genreId` | Existing genre ID |
| `directorId` | Existing director ID |
| `duration` | Movie length |
| `rating` | Movie rating |
| `receivedOscar` | Boolean value: `true` or `false` |
| `posterURL` | Direct image URL for the poster |
| `backdropURL` | Direct image URL for the backdrop |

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

This connects an actor to a movie.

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

Use IDs that already exist when linking movies, genres, directors, and actors.

---

## 6. Add many records at once (Bulk)

Bulk requests add several records in one request. They need a Bearer token. The request body must contain a non-empty array with no more than **450 records**. Each record must contain all required fields for its section.

### Bulk Movies

**POST** `/api/movies/bulk`

Movies accepts either a `movies` array or a `records` array. Example:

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

For these five sections, place records inside a `records` array. Example for Actors:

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

Change the fields to match the section. The API validates the records before saving. A successful response reports the number of records created and the created records.

---

## 7. Edit and delete records

These examples use Movies and Genres. The same URL pattern applies to the other sections.

### Replace a record — PUT

PUT replaces the record's fields. Send all required fields for that section.

**PUT** `/api/genres/GEN001`

```json
{
  "genreName": "Science Fiction",
  "description": "Updated genre description."
}
```

### Edit selected fields — PATCH

PATCH changes only the fields included in the body.

**PATCH** `/api/movies/MOV001`

```json
{
  "rating": 9.1,
  "receivedOscar": true
}
```

### Delete a record — DELETE

**DELETE** `/api/movies/MOV001`

Replace `MOV001` with the actual record ID. A successful delete returns a success response. If the record does not exist, the API returns `404`.

---

## 8. How record IDs work

The API generates IDs when records are created.

| Data section | ID prefix | Example |
|---|---|---|
| Movies | `MOV` | `MOV001` |
| Genres | `GEN` | `GEN001` |
| Directors | `DIR` | `DIR001` |
| Actors | `ACT` | `ACT001` |
| MovieActors | `MA` | `MA001` |
| Reviews | `REV` | `REV001` |

The ID number is generated by the API. When a record is deleted through the API, its ID number may become available for reuse, according to the ID generator's behavior. Single and bulk creation use the shared ID-generation logic.

---

## 9. Common response codes

| Code | Meaning |
|---|---|
| `200` | Request successful |
| `201` | Record or account created |
| `400` | Missing, invalid, or unsupported request data |
| `401` | Token missing, invalid, or expired; or login credentials incorrect |
| `404` | Record not found |
| `409` | Email already registered (if returned by the registration handler) |
| `500` | Server error |

Error responses include a message describing the problem.

---

## 10. Example workflow in Postman

1. Register using `POST /api/auth/register`, or skip this if you already have an account.
2. Log in using `POST /api/auth/login`.
3. Copy the `token` value from the response.
4. Use GET requests to view records. No token is needed.
5. For POST, PUT, PATCH, DELETE, or bulk requests, select **Authorization → Bearer Token** and paste the token.
6. If the token expires, send the saved `refreshToken` to `POST /api/auth/refresh`, then use the new `token`.

---

## 11. Important reminders

- GET requests for all six data sections are public. Anyone who can reach the API can read those records.
- Keep your `token` and `refreshToken` private.
- Do not include generated ID fields in create requests.
- PUT requires all fields required by the resource. PATCH requires only the fields being changed.
- Use existing IDs when linking related records.
- The API validates allowed field names and required fields. It may not validate every possible data type, rating range, URL, or whether linked IDs exist.
- Keep `.env` and Firebase service-account credentials out of GitHub.