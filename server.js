require('./configuration/loadEnv');

// Import required packages
const express = require('express');
const cors = require('cors');

// Import routes
const movieRoutes = require('./routes/movieRoutes');
const genreRoutes = require('./routes/genreRoutes');
const directorRoutes = require('./routes/directorRoutes');
const actorRoutes = require('./routes/actorRoutes');
const movieActorRoutes = require('./routes/movieActorRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const authRoutes = require('./routes/authRoutes');

// Initialize Express application
const app = express();

// Define server port
const PORT = 3000;

// Configure middleware
app.use(express.json());
app.use(cors());

// Default route
app.get('/', (req, res) => {
    res.json({
        message: 'SIA101 REST API Server is running!',
        status: 'Up Test test test'
    });
});

// Public Firebase user registration route (returns an ID token).
app.use('/api/auth', authRoutes);

// Register resource routes. GET requests are public; all mutations require a Bearer token.
app.use('/api/movies', movieRoutes);
app.use('/api/genres', genreRoutes);
app.use('/api/directors', directorRoutes);
app.use('/api/actors', actorRoutes);
app.use('/api/movieActors', movieActorRoutes);
app.use('/api/reviews', reviewRoutes);

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
