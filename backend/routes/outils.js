const express = require('express');

const outilsController = require('../controllers/outils');

const router = express.Router();

router.get('/all-fonds', outilsController.allFonds);

router.get('/fiche-fond/:id', outilsController.ficheFond);

router.delete('/delete-fond/:id', outilsController.deleteFond);

router.put('/save-fond', outilsController.putFond);

router.post('/add-fond', outilsController.addFond);

router.get('/all-mode', outilsController.allMode);

router.get('/fiche-mode/:id', outilsController.ficheMode);

router.delete('/delete-mode/:id', outilsController.deleteMode);

router.put('/save-mode', outilsController.putMode);

router.post('/add-mode', outilsController.addMode);


module.exports = router;
