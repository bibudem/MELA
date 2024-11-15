const express = require('express');

const monographiesController = require('../controllers/monographies');

const authMiddleware = require('../auth/authMiddleware');

const router = express.Router();

router.get('/all', authMiddleware, monographiesController.getAll);

router.get('/all/fournisseurs', authMiddleware, monographiesController.getAllFournisseurs);


module.exports = router;
