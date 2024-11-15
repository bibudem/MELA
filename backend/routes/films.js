const express = require('express');

const filmsController = require('../controllers/films');

const authMiddleware = require('../auth/authMiddleware');

const router = express.Router();

router.post('/add', authMiddleware, filmsController.postFilm);

router.put('/save', authMiddleware, filmsController.putFilm);

router.delete('/delete/:id', authMiddleware, filmsController.deleteFilm);

router.get('/fiche/:id', authMiddleware, filmsController.consulterFilm);


module.exports = router;
