const express = require('express');
const router = express.Router();
const {
  createDelivery,
  getDeliveries,
  getDeliveryByCode,
  updateDelivery,
  deleteDelivery,
  getAllDeliveries,
  getNextDeliveryCode
} = require('../controllers/deliveryController');
const auth = require('../middleware/auth');

router.post('/', auth, createDelivery);
router.get('/', auth, getDeliveries);
router.get('/all', auth, getAllDeliveries);
router.get('/:code', auth, getDeliveryByCode);
router.put('/:code', auth, updateDelivery);
router.delete('/:code', auth, deleteDelivery);
// Add this route to your deliveryRoutes.js
router.get('/next-code', auth,getNextDeliveryCode);

module.exports = router;
