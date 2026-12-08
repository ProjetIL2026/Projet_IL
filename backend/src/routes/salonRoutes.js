const express = require('express');
const router = express.Router();
const salonController = require('../controllers/salonController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, salonController.creer);
router.get('/mes-salons', authMiddleware, salonController.mesSalons);
router.get('/:code', authMiddleware, salonController.getSalon);

// gestion du salon par son hôte
router.put('/:code', authMiddleware, salonController.renommer);
router.put('/:code/sauvegarder', authMiddleware, authMiddleware.requireRegistered, salonController.sauvegarder);

module.exports = router;