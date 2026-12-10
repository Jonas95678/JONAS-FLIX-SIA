const { createRecordWithGeneratedId, deleteRecordAndReleaseId } = require('./sharedIdGenerator');

const createMovieWithGeneratedId = (movieData) => createRecordWithGeneratedId({
    collection: 'movies', prefix: 'MOV', idField: 'movieId', record: movieData,
});

const deleteMovieAndReleaseId = (movieId) => deleteRecordAndReleaseId({
    collection: 'movies', prefix: 'MOV', idField: 'movieId', id: movieId,
});

module.exports = { createMovieWithGeneratedId, deleteMovieAndReleaseId };
