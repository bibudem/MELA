const express = require('express');

const pretsController = require('../controllers/prets');

const router = express.Router();

router.post('/add', pretsController.postPrets);

router.put('/save', pretsController.putPrets);

router.delete('/delete/:id', pretsController.deletePrets);

router.get('/fiche/:id', pretsController.consulterPrets);


module.exports = router;
