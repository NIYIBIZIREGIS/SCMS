const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  deliveryCode: {
    type: String,
    // required: [true, 'Delivery code is required'],
    unique: true,
  },
  deliveryDate: {
    type: Date,
    required: [true, 'Delivery date is required'],
  },
  quantityDelivered: {
    type: Number,
    required: [true, 'Quantity delivered is required'],
    min: [1, 'Quantity must be at least 1'],
  },
  deliveryStatus: {
    type: String,
    required: [true, 'Delivery status is required'],
    enum: ['Pending', 'In Progress', 'Completed', 'Cancelled'],
  },
  shipmentNumber: {
    type: String,
    required: [true, 'Shipment number is required'],
  },
}, { timestamps: true });

module.exports = mongoose.model('Delivery', deliverySchema);
