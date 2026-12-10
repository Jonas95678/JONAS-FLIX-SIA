const express = require('express');
const router = express.Router();
const verifyFirebaseToken = require('../middleware/verifyFirebaseToken');

// Keep every GET endpoint public; require a valid Firebase ID token for mutations.
router.use((req, res, next) => req.method === 'GET' ? next() : verifyFirebaseToken(req, res, next));
const genreController = require('../controllers/genreController');

// POST - Create multiple genres in one atomic request
router.post('/bulk', genreController.createBulkGenres);

// GET - Retrieve all genres
router.get('/', genreController.getAllGenres);

// GET - Retrieve a genre by ID
router.get('/:id', genreController.getGenreById);

// POST - Create a new genre
router.post('/', genreController.createGenre);

// PUT - Update a genre
router.put('/:id', genreController.updateGenre);

// PATCH - Update selected fields
router.patch('/:id', genreController.patchGenre);

// DELETE - Delete a genre
router.delete('/:id', genreController.deleteGenre);

module.exports = router;
