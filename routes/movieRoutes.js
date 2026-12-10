const express = require('express');
const router = express.Router();
const verifyFirebaseToken = require('../middleware/verifyFirebaseToken');

// Keep every GET endpoint public; require a valid Firebase ID token for mutations.
router.use((req, res, next) => req.method === 'GET' ? next() : verifyFirebaseToken(req, res, next));
const movieController = require('../controllers/movieController');

// GET - Retrieve all movies
router.get('/', movieController.getAllMovies);

// POST - Create multiple movies in one request (must be before /:id)
router.post('/bulk', movieController.createBulkMovies);

// GET - Retrieve a movie by ID
router.get('/:id', movieController.getMovieById);

// POST - Create a new movie (supports posterURL and backdropURL)
router.post('/', movieController.createMovie);

// PUT - Replace a movie (supports posterURL and backdropURL)
router.put('/:id', movieController.updateMovie);

// PATCH - Update selected fields, including posterURL and backdropURL
router.patch('/:id', movieController.patchMovie);

// DELETE - Delete a movie
router.delete('/:id', movieController.deleteMovie);

module.exports = router;
