const express = require('express');

const logController = require('../controllers/log');

const router = express.Router();

router.get('/all', logController.allLog);

router.delete('/delete/:id', logController.deleteLog);

router.post('/add', logController.addLog);



module.exports = router;
