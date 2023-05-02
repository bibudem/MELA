const express = require('express');

const filmsController = require('../controllers/films');

const router = express.Router();

router.post('/add', filmsController.postFilm);

router.put('/save', filmsController.putFilm);

router.delete('/delete/:id', filmsController.deleteFilm);

router.get('/fiche/:id', filmsController.consulterFilm);


module.exports = router;
