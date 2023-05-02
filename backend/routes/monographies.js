const express = require('express');

const monographiesController = require('../controllers/monographies');

const router = express.Router();

router.get('/all', monographiesController.getAll);

router.get('/all/fournisseurs', monographiesController.getAllFournisseurs);


module.exports = router;
