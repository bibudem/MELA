const express = require('express');

const revuesController = require('../controllers/revues');

const router = express.Router();

router.post('/add', revuesController.postRevues);

router.put('/save', revuesController.putRevues);

router.delete('/delete/:id', revuesController.deleteRevues);

router.get('/fiche/:id', revuesController.consulterRevues);


module.exports = router;
