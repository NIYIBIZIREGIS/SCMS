// routes/supplierRoutes.js
const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const auth = require('../middleware/auth');

// Public routes (if any)
// router.get('/public', supplierController.getPublicSuppliers);

// Protected routes (require authentication)
router.use(auth); // Apply auth middleware to all routes below

// Get next code (should be before /:code routes)
router.get('/next-code', supplierController.getNextSupplierCode);

// Cleanup endpoint (admin only - optional)
router.post('/cleanup-codes', supplierController.cleanupInvalidCodes);

// CRUD operations
router.post('/', supplierController.createSupplier);
router.get('/', supplierController.getSuppliers);
router.get('/all', supplierController.getAllSuppliers);
router.get('/:code', supplierController.getSupplierByCode);
router.put('/:code', supplierController.updateSupplier);
router.delete('/:code', supplierController.deleteSupplier);

module.exports = router;