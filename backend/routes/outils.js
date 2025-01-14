const express = require('express');

const outilsController = require('../controllers/outils');

const authMiddleware = require('../auth/authMiddleware');

const router = express.Router();

router.get('/all-fonds', authMiddleware, outilsController.allFonds);

router.get('/fiche-fond/:id', authMiddleware, outilsController.ficheFond);

router.delete('/delete-fond/:id', authMiddleware, outilsController.deleteFond);

router.put('/save-fond', authMiddleware, outilsController.putFond);

router.post('/add-fond', authMiddleware, outilsController.addFond);

router.get('/all-mode', authMiddleware, outilsController.allMode);

router.get('/fiche-mode/:id', authMiddleware, outilsController.ficheMode);

router.delete('/delete-mode/:id', authMiddleware, outilsController.deleteMode);

router.put('/save-mode', authMiddleware, outilsController.putMode);

router.post('/add-mode', authMiddleware, outilsController.addMode);


module.exports = router;
