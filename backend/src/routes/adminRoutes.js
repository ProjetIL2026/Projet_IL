const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middlewares/authMiddleware');

router.use(authMiddleware, authMiddleware.requireAdmin);

router.get('/users', adminController.getAllUsers);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

router.get('/salons', adminController.getAllSalons);
router.put('/salons/:id', adminController.updateSalon);
router.delete('/salons/:id', adminController.deleteSalon);

module.exports = router;