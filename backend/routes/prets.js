const express = require('express');

const pretsController = require('../controllers/prets');

const authMiddleware = require('../auth/authMiddleware');

const router = express.Router();

router.post('/add', authMiddleware, pretsController.postPrets);

router.put('/save', authMiddleware, pretsController.putPrets);

router.delete('/delete/:id', authMiddleware, pretsController.deletePrets);

router.get('/fiche/:id', authMiddleware, pretsController.consulterPrets);


module.exports = router;
