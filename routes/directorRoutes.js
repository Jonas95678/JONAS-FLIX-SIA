const express = require('express');
const router = express.Router();
const verifyFirebaseToken = require('../middleware/verifyFirebaseToken');

// Keep every GET endpoint public; require a valid Firebase ID token for mutations.
router.use((req, res, next) => req.method === 'GET' ? next() : verifyFirebaseToken(req, res, next));
const directorController = require('../controllers/directorController');

// POST - Create multiple directors in one atomic request
router.post('/bulk', directorController.createBulkDirectors);

// GET - Retrieve all directors
router.get('/', directorController.getAllDirectors);

// GET - Retrieve a director by ID
router.get('/:id', directorController.getDirectorById);

// POST - Create a new director
router.post('/', directorController.createDirector);

// PUT - Update a director
router.put('/:id', directorController.updateDirector);

// PATCH - Update selected fields
router.patch('/:id', directorController.patchDirector);

// DELETE - Delete a director
router.delete('/:id', directorController.deleteDirector);

module.exports = router;
