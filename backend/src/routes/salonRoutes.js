const express = require('express');
const router = express.Router();
const salonController = require('../controllers/salonController');
const authMiddleware = require('../middlewares/authMiddleware');
const messageController = require('../controllers/messageController');

router.post('/', authMiddleware, salonController.creer);
router.get('/mes-salons', authMiddleware, salonController.mesSalons);
router.get('/:code', authMiddleware, salonController.getSalon);

// gestion du salon par son hôte
router.put('/:code', authMiddleware, salonController.renommer);
router.put('/:code/sauvegarder', authMiddleware, authMiddleware.requireRegistered, salonController.sauvegarder);
router.delete('/:code', authMiddleware, salonController.supprimer);

// historique du chat
router.get('/:code/messages', authMiddleware, messageController.historique);

module.exports = router;