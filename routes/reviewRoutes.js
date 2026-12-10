const express = require('express');
const router = express.Router();
const verifyFirebaseToken = require('../middleware/verifyFirebaseToken');

// Keep every GET endpoint public; require a valid Firebase ID token for mutations.
router.use((req, res, next) => req.method === 'GET' ? next() : verifyFirebaseToken(req, res, next));
const reviewController = require('../controllers/reviewController');

// POST - Create multiple reviews in one atomic request
router.post('/bulk', reviewController.createBulkReviews);

// GET - Retrieve all reviews
router.get('/', reviewController.getAllReviews);

// GET - Retrieve a review by ID
router.get('/:id', reviewController.getReviewById);

// POST - Create a new review
router.post('/', reviewController.createReview);

// PUT - Update a review
router.put('/:id', reviewController.updateReview);

// PATCH - Update selected fields
router.patch('/:id', reviewController.patchReview);

// DELETE - Delete a review
router.delete('/:id', reviewController.deleteReview);

module.exports = router;
