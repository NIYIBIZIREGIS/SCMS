const Supplier = require('../models/Supplier');

// Auto-generate next supplier code: SUP001, SUP002, ...
const generateSupplierCode = async () => {
  try {
    // Find the last supplier with a valid code format
    const last = await Supplier.findOne({ 
      supplierCode: { $regex: /^SUP\d+$/ } 
    }).sort({ createdAt: -1 });
    
    if (!last || !last.supplierCode) {
      return 'SUP001';
    }
    
    // Extract only numbers from the code
    const match = last.supplierCode.match(/\d+/);
    if (!match) {
      return 'SUP001';
    }
    
    const num = parseInt(match[0], 10);
    
    // Check if number is valid
    if (isNaN(num)) {
      return 'SUP001';
    }
    
    const nextNum = num + 1;
    return `SUP${String(nextNum).padStart(3, '0')}`;
  } catch (error) {
    console.error('Error generating supplier code:', error);
    return 'SUP001';
  }
};

// Get next supplier code (for frontend display)
exports.getNextSupplierCode = async (req, res) => {
  try {
    const nextCode = await generateSupplierCode();
    res.json({ code: nextCode });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new supplier
exports.createSupplier = async (req, res) => {
  try {
    const { supplierName, telephone, email, address } = req.body;
    
    // Validate required fields
    if (!supplierName || !telephone || !email || !address) {
      return res.status(400).json({ 
        message: 'All fields are required: supplierName, telephone, email, address' 
      });
    }
    
    // Check for existing email
    const existingEmail = await Supplier.findOne({ 
      email: email.toLowerCase() 
    });
    if (existingEmail) {
      return res.status(400).json({ 
        message: 'Supplier with this email already exists' 
      });
    }
    
    // Check for existing telephone
    const existingPhone = await Supplier.findOne({ telephone });
    if (existingPhone) {
      return res.status(400).json({ 
        message: 'Supplier with this telephone number already exists' 
      });
    }
    
    // Generate supplier code
    const supplierCode = await generateSupplierCode();
    
    // Create supplier
    const supplier = await Supplier.create({
      supplierCode,
      supplierName,
      telephone,
      email: email.toLowerCase(),
      address
    });
    
    res.status(201).json({
      success: true,
      data: supplier,
      message: 'Supplier created successfully'
    });
  } catch (error) {
    console.error('Create supplier error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        message: `Supplier with this ${field} already exists` 
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: messages.join(', ') 
      });
    }
    
    res.status(400).json({ 
      message: error.message || 'Failed to create supplier' 
    });
  }
};

// Get suppliers with pagination
exports.getSuppliers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const suppliers = await Supplier.find()
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });
    
    const total = await Supplier.countDocuments();
    
    res.json({ 
      suppliers, 
      total, 
      page: Number(page), 
      pages: Math.ceil(total / Number(limit)) 
    });
  } catch (error) {
    console.error('Get suppliers error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get supplier by code
exports.getSupplierByCode = async (req, res) => {
  try {
    const supplier = await Supplier.findOne({ 
      supplierCode: req.params.code 
    });
    
    if (!supplier) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    
    res.json(supplier);
  } catch (error) {
    console.error('Get supplier error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Update supplier
exports.updateSupplier = async (req, res) => {
  try {
    const { supplierName, telephone, email, address } = req.body;
    const { code } = req.params;
    
    // Check if supplier exists
    const existingSupplier = await Supplier.findOne({ supplierCode: code });
    if (!existingSupplier) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    
    // Check if email is taken by another supplier
    if (email && email !== existingSupplier.email) {
      const emailTaken = await Supplier.findOne({ 
        email: email.toLowerCase(),
        supplierCode: { $ne: code }
      });
      if (emailTaken) {
        return res.status(400).json({ 
          message: 'Email already in use by another supplier' 
        });
      }
    }
    
    // Check if telephone is taken by another supplier
    if (telephone && telephone !== existingSupplier.telephone) {
      const phoneTaken = await Supplier.findOne({ 
        telephone,
        supplierCode: { $ne: code }
      });
      if (phoneTaken) {
        return res.status(400).json({ 
          message: 'Telephone number already in use by another supplier' 
        });
      }
    }
    
    // Update supplier
    const supplier = await Supplier.findOneAndUpdate(
      { supplierCode: code },
      { 
        supplierName: supplierName || existingSupplier.supplierName,
        telephone: telephone || existingSupplier.telephone,
        email: email ? email.toLowerCase() : existingSupplier.email,
        address: address || existingSupplier.address
      },
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      data: supplier,
      message: 'Supplier updated successfully'
    });
  } catch (error) {
    console.error('Update supplier error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    
    res.status(400).json({ message: error.message });
  }
};

// Delete supplier
exports.deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findOneAndDelete({ 
      supplierCode: req.params.code 
    });
    
    if (!supplier) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    
    res.json({ 
      success: true,
      message: 'Supplier deleted successfully' 
    });
  } catch (error) {
    console.error('Delete supplier error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get all suppliers (without pagination)
exports.getAllSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find()
      .sort({ supplierName: 1 })
      .select('supplierCode supplierName'); // Only return needed fields
    
    res.json(suppliers);
  } catch (error) {
    console.error('Get all suppliers error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Clean up invalid supplier codes (Admin endpoint)
exports.cleanupInvalidCodes = async (req, res) => {
  try {
    // Find all suppliers with invalid codes
    const invalidSuppliers = await Supplier.find({
      $or: [
        { supplierCode: { $regex: /NaN/i } },
        { supplierCode: { $regex: /SJPNAN/i } },
        { supplierCode: { $not: /^SUP\d+$/ } },
        { supplierCode: { $exists: false } }
      ]
    });
    
    let maxNum = 0;
    
    // Get highest valid code number
    const validSuppliers = await Supplier.find({
      supplierCode: { $regex: /^SUP\d+$/ }
    });
    
    validSuppliers.forEach(supplier => {
      const match = supplier.supplierCode.match(/\d+/);
      if (match) {
        const num = parseInt(match[0], 10);
        if (!isNaN(num) && num > maxNum) maxNum = num;
      }
    });
    
    // Reassign valid codes to invalid ones
    const updatedSuppliers = [];
    for (const supplier of invalidSuppliers) {
      maxNum++;
      const newCode = `SUP${String(maxNum).padStart(3, '0')}`;
      supplier.supplierCode = newCode;
      await supplier.save();
      updatedSuppliers.push({ 
        oldCode: supplier.supplierCode || 'null', 
        newCode 
      });
    }
    
    res.json({
      success: true,
      message: `Cleaned up ${invalidSuppliers.length} suppliers`,
      cleaned: invalidSuppliers.length,
      updated: updatedSuppliers
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    res.status(500).json({ message: error.message });
  }
};