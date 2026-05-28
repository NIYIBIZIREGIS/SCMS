const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  shipmentNumber: {
    type: String,
    // required: [true, 'Shipment number is required'],
    unique: true,
  },
  shipmentDate: {
    type: Date,
    required: [true, 'Shipment date is required'],
  },
  shipmentStatus: {
    type: String,
    required: [true, 'Shipment status is required'],
    enum: ['Pending', 'In Transit', 'Delivered', 'Cancelled'],
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
  },
  supplierCode: {
    type: String,
    required: [true, 'Supplier code is required'],
  },
}, { timestamps: true });

module.exports = mongoose.model('Shipment', shipmentSchema);
