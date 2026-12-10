const express = require('express');
const router = express.Router();
const verifyFirebaseToken = require('../middleware/verifyFirebaseToken');

// Keep every GET endpoint public; require a valid Firebase ID token for mutations.
router.use((req, res, next) => req.method === 'GET' ? next() : verifyFirebaseToken(req, res, next));
const actorController = require('../controllers/actorController');

// POST - Create multiple actors in one atomic request
router.post('/bulk', actorController.createBulkActors);

// GET - Retrieve all actors
router.get('/', actorController.getAllActors);

// GET - Retrieve a actor by ID
router.get('/:id', actorController.getActorById);

// POST - Create a new actor
router.post('/', actorController.createActor);

// PUT - Update a actor
router.put('/:id', actorController.updateActor);

// PATCH - Update selected fields
router.patch('/:id', actorController.patchActor);

// DELETE - Delete a actor
router.delete('/:id', actorController.deleteActor);

module.exports = router;
