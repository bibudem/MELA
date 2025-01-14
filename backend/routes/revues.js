const express = require('express');

const revuesController = require('../controllers/revues');

const authMiddleware = require('../auth/authMiddleware');

const router = express.Router();

router.post('/add', authMiddleware, revuesController.postRevues);

router.put('/save', authMiddleware, revuesController.putRevues);

router.delete('/delete/:id', authMiddleware, revuesController.deleteRevues);

router.get('/fiche/:id', authMiddleware, revuesController.consulterRevues);


module.exports = router;
