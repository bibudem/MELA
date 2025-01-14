const express = require('express');

const logController = require('../controllers/log');

const authMiddleware = require('../auth/authMiddleware');

const router = express.Router();

router.get('/all',authMiddleware, logController.allLog);

router.delete('/delete/:id',authMiddleware, logController.deleteLog);

router.post('/add',authMiddleware, logController.addLog);



module.exports = router;
