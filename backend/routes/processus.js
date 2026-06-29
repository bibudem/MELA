const express = require('express');

const processusController = require('../controllers/processus');

const authMiddleware = require('../auth/authMiddleware');

const router = express.Router();

router.get('/all', authMiddleware, processusController.getAllProcessus);

router.get('/liste-details/:id', authMiddleware, processusController.getAllDetailsProcessus);

router.get('/liste-details-paginees/:id', authMiddleware, processusController.getAllDetailsProcessusPagines);

router.get('/last-processus', authMiddleware, processusController.getLastIdProcessus);

router.put('/lot-monographies', authMiddleware, processusController.postLotMonographies);

router.put('/lot-films', authMiddleware, processusController.postLotFilms);

router.put('/lot-prets', authMiddleware, processusController.postLotPrets);

router.put('/add', authMiddleware, processusController.ajoutProcessus);

router.delete('/delete/:id', authMiddleware, processusController.deleteProcessus);


module.exports = router;
