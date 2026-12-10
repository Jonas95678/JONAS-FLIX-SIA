// Firestore database connection (initialized once in firebaseConfig.js)
const db = require('../configuration/firebaseConfig');
const { createMovieWithGeneratedId, deleteMovieAndReleaseId } = require('../services/movieIdGenerator');
const { createManyRecordsWithGeneratedIds } = require('../services/sharedIdGenerator');

const COLLECTION = 'movies';
const toMovieResponse = (data, documentId) => ({
    ...data,
    movieId: documentId,
    id: documentId
});

const ALLOWED_FIELDS = [
    "title",
    "description",
    "releaseYear",
    "genreId",
    "directorId",
    "duration",
    "rating",
    "receivedOscar",
    "posterURL",
    "backdropURL"
];

// Validate request bodies and prevent document IDs or unknown properties
// from being written as collection data.
const validateBody = (body, requireAllFields = false) => {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return 'Request body must be a JSON object';
    }

    const keys = Object.keys(body);
    if (keys.length === 0) {
        return 'Request body cannot be empty';
    }

    const unknownFields = keys.filter((key) => !ALLOWED_FIELDS.includes(key));
    if (unknownFields.length > 0) {
        return `Unknown field(s): ${unknownFields.join(', ')}`;
    }

    if (requireAllFields) {
        const missingFields = ALLOWED_FIELDS.filter((field) => body[field] === undefined);
        if (missingFields.length > 0) {
            return `Please provide all required movie information. Missing: ${missingFields.join(', ')}`;
        }
    }

    return null;
};

// POST - CREATE MULTIPLE MOVIES
// Each movie is created through the same transaction-safe ID generator used
// by the single-record endpoint. Validate the entire payload before writing.
const createBulkMovies = async (req, res) => {
    try {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({ message: 'Request body must be a JSON object containing a movies array' });
        }

        const movieItems = Array.isArray(req.body.movies) ? req.body.movies : req.body.records;
        if (!Array.isArray(movieItems) || movieItems.length === 0) {
            return res.status(400).json({ message: 'Please provide a non-empty movies array (or records array)' });
        }

        if (movieItems.length > 450) {
            return res.status(400).json({ message: 'A maximum of 450 movies can be uploaded per request' });
        }

        const validationErrors = [];
        movieItems.forEach((movie, index) => {
            const error = validateBody(movie, true);
            if (error) validationErrors.push({ index, message: error });
        });

        if (validationErrors.length) {
            return res.status(400).json({
                message: 'One or more movies have invalid data. No movies were created.',
                errors: validationErrors
            });
        }

        const movieData = movieItems.map((movie) => Object.fromEntries(
            ALLOWED_FIELDS.map((field) => [field, movie[field]])
        ));
        const created = await createManyRecordsWithGeneratedIds({
            collection: COLLECTION, prefix: 'MOV', idField: 'movieId', records: movieData
        });
        const createdMovies = created.map((item) => toMovieResponse(item.record, item.id));

        return res.status(201).json({
            message: `${createdMovies.length} movies created successfully`,
            count: createdMovies.length,
            movies: createdMovies
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Bulk movie upload failed. The batch transaction did not commit.',
            error: error.message
        });
    }
};

// GET ALL MOVIES
const getAllMovies = async (req, res) => {
    try {
        const snapshot = await db.collection(COLLECTION).get();
        const records = snapshot.docs.map((doc) => toMovieResponse(doc.data(), doc.id));

        return res.status(200).json(records);
    } catch (error) {
        return res.status(500).json({
            message: 'Error retrieving movies',
            error: error.message
        });
    }
};

// GET A SPECIFIC MOVIE
const getMovieById = async (req, res) => {
    try {
        const record = await db.collection(COLLECTION).doc(req.params.id).get();

        if (!record.exists) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        return res.status(200).json(toMovieResponse(record.data(), record.id));
    } catch (error) {
        return res.status(500).json({
            message: 'Error retrieving movie',
            error: error.message
        });
    }
};

// POST - CREATE A NEW MOVIE
const createMovie = async (req, res) => {
    try {
        const validationError = validateBody(req.body, true);
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const newRecord = Object.fromEntries(
            ALLOWED_FIELDS.map((field) => [field, req.body[field]])
        );
        const created = await createMovieWithGeneratedId(newRecord);

        return res.status(201).json({
            message: 'Movie created successfully',
            movie: toMovieResponse(created.record, created.id)
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error creating movie',
            error: error.message
        });
    }
};

// PUT - REPLACE THE COMPLETE MOVIE RECORD
const updateMovie = async (req, res) => {
    try {
        const validationError = validateBody(req.body, true);
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const docRef = db.collection(COLLECTION).doc(req.params.id);
        const existingRecord = await docRef.get();

        if (!existingRecord.exists) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        const replacement = Object.fromEntries(
            ALLOWED_FIELDS.map((field) => [field, req.body[field]])
        );
        // Keep the generated ID field in sync with the Firestore document ID.
        replacement.movieId = docRef.id;
        await docRef.set(replacement);

        return res.status(200).json({
            message: 'Movie replaced successfully',
            movie: toMovieResponse(replacement, docRef.id)
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error replacing movie',
            error: error.message
        });
    }
};

// PATCH - UPDATE ONLY THE FIELDS PROVIDED
const patchMovie = async (req, res) => {
    try {
        const validationError = validateBody(req.body, false);
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const updates = Object.fromEntries(
            Object.entries(req.body).filter(([field]) => ALLOWED_FIELDS.includes(field))
        );
        const docRef = db.collection(COLLECTION).doc(req.params.id);
        const existingRecord = await docRef.get();

        if (!existingRecord.exists) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        // The document ID is authoritative; repair the generated field if an
        // older record does not yet contain it.
        await docRef.update({ ...updates, movieId: docRef.id });
        const updatedRecord = await docRef.get();

        return res.status(200).json({
            message: 'Movie updated successfully',
            movie: toMovieResponse(updatedRecord.data(), updatedRecord.id)
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error updating movie',
            error: error.message
        });
    }
};

// DELETE - REMOVE A MOVIE
const deleteMovie = async (req, res) => {
    try {
        const deletedRecord = await deleteMovieAndReleaseId(req.params.id);

        if (!deletedRecord) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        return res.status(200).json({
            message: 'Movie deleted successfully',
            movie: deletedRecord
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error deleting movie',
            error: error.message
        });
    }
};

module.exports = {
    getAllMovies,
    getMovieById,
    createMovie,
    createBulkMovies,
    updateMovie,
    patchMovie,
    deleteMovie
};
