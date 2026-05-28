const express = require('express');
const router = express.Router();
const {
  createShipment,
  getShipments,
  getShipmentByNumber,
  updateShipment,
  deleteShipment,
  getAllShipments,
} = require('../controllers/shipmentController');
const auth = require('../middleware/auth');

router.post('/', auth, createShipment);
router.get('/', auth, getShipments);
router.get('/all', auth, getAllShipments);
router.get('/:number', auth, getShipmentByNumber);
router.put('/:number', auth, updateShipment);
router.delete('/:number', auth, deleteShipment);

module.exports = router;
