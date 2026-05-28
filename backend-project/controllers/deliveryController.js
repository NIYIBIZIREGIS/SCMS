const Delivery = require('../models/Delivery');
const Shipment = require('../models/Shipment');

// Auto-generate next delivery code: DEL001, DEL002, ...
const generateDeliveryCode = async () => {
  try {
    const last = await Delivery.findOne({ 
      deliveryCode: { $regex: /^DEL\d+$/ } 
    }).sort({ createdAt: -1 });
    
    if (!last || !last.deliveryCode) return 'DEL001';
    
    const match = last.deliveryCode.match(/\d+/);
    if (!match) return 'DEL001';
    
    const num = parseInt(match[0], 10);
    if (isNaN(num)) return 'DEL001';
    
    return `DEL${String(num + 1).padStart(3, '0')}`;
  } catch (error) {
    console.error('Error generating delivery code:', error);
    return 'DEL001';
  }
};

// Get next delivery code (for frontend display)
exports.getNextDeliveryCode = async (req, res) => {
  try {
    const nextCode = await generateDeliveryCode();
    res.json({ code: nextCode });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new delivery
exports.createDelivery = async (req, res) => {
  try {
    const { deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber } = req.body;
    
    // Validate required fields
    if (!deliveryDate || !quantityDelivered || !shipmentNumber) {
      return res.status(400).json({ 
        message: 'Delivery date, quantity, and shipment number are required' 
      });
    }
    
    // Check if shipment exists
    const shipment = await Shipment.findOne({ shipmentNumber });
    if (!shipment) {
      return res.status(404).json({ 
        message: 'Shipment not found. Please enter a valid shipment number.' 
      });
    }
    
    // Generate delivery code
    const deliveryCode = await generateDeliveryCode();
    
    // Create delivery
    const delivery = await Delivery.create({
      deliveryCode,
      deliveryDate,
      quantityDelivered,
      deliveryStatus: deliveryStatus || 'Pending',
      shipmentNumber
    });
    
    res.status(201).json({
      success: true,
      data: delivery,
      message: 'Delivery created successfully'
    });
  } catch (error) {
    console.error('Create delivery error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Delivery with this code already exists' 
      });
    }
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    
    res.status(400).json({ message: error.message });
  }
};

// Get deliveries with pagination
exports.getDeliveries = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const deliveries = await Delivery.find()
      .populate('shipmentNumber', 'shipmentNumber origin destination') // Populate shipment details
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });
    
    const total = await Delivery.countDocuments();
    
    res.json({ 
      deliveries, 
      total, 
      page: Number(page), 
      pages: Math.ceil(total / Number(limit)) 
    });
  } catch (error) {
    console.error('Get deliveries error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get delivery by code
exports.getDeliveryByCode = async (req, res) => {
  try {
    const delivery = await Delivery.findOne({ 
      deliveryCode: req.params.code 
    }).populate('shipmentNumber', 'shipmentNumber origin destination status');
    
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }
    
    res.json(delivery);
  } catch (error) {
    console.error('Get delivery error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Update delivery
exports.updateDelivery = async (req, res) => {
  try {
    const { deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber } = req.body;
    const { code } = req.params;
    
    // Check if delivery exists
    const existingDelivery = await Delivery.findOne({ deliveryCode: code });
    if (!existingDelivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }
    
    // Check if new shipment exists
    if (shipmentNumber && shipmentNumber !== existingDelivery.shipmentNumber) {
      const shipment = await Shipment.findOne({ shipmentNumber });
      if (!shipment) {
        return res.status(404).json({ 
          message: 'Shipment not found. Please enter a valid shipment number.' 
        });
      }
    }
    
    // Update delivery
    const delivery = await Delivery.findOneAndUpdate(
      { deliveryCode: code },
      {
        deliveryDate: deliveryDate || existingDelivery.deliveryDate,
        quantityDelivered: quantityDelivered || existingDelivery.quantityDelivered,
        deliveryStatus: deliveryStatus || existingDelivery.deliveryStatus,
        shipmentNumber: shipmentNumber || existingDelivery.shipmentNumber
      },
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      data: delivery,
      message: 'Delivery updated successfully'
    });
  } catch (error) {
    console.error('Update delivery error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    
    res.status(400).json({ message: error.message });
  }
};

// Delete delivery
exports.deleteDelivery = async (req, res) => {
  try {
    const delivery = await Delivery.findOneAndDelete({ 
      deliveryCode: req.params.code 
    });
    
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }
    
    res.json({ 
      success: true,
      message: 'Delivery deleted successfully' 
    });
  } catch (error) {
    console.error('Delete delivery error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get all deliveries (without pagination)
exports.getAllDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find()
      .sort({ deliveryDate: -1 })
      .select('deliveryCode deliveryDate deliveryStatus');
    
    res.json(deliveries);
  } catch (error) {
    console.error('Get all deliveries error:', error);
    res.status(500).json({ message: error.message });
  }
};