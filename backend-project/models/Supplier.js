const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  supplierCode: {
    type: String,
    unique: true
  },
  supplierName: {
    type: String,
    required: [true, 'Supplier name is required'],
    minlength: [3, 'Name must be at least 3 characters'],
  },
  telephone: {
    type: String,
    required: [true, 'Telephone is required'],
    match: [/^(079|078|072|073)\d{7}$/, 'Phone must be a valid Rwandan number starting with 079, 078, 072, or 073'],
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
}, { timestamps: true });

module.exports = mongoose.model('Supplier', supplierSchema);
