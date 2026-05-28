const Shipment = require('../models/Shipment');

// Auto-generate next shipment number: SHIP001, SHIP002, ...
const generateShipmentNumber = async () => {
  const last = await Shipment.findOne().sort({ createdAt: -1 });
  if (!last || !last.shipmentNumber) return 'SHIP001';
  const num = parseInt(last.shipmentNumber.replace('SHIP', ''), 10);
  return `SHIP${String(num + 1).padStart(3, '0')}`;
};

exports.createShipment = async (req, res) => {
  try {
    const shipmentNumber = await generateShipmentNumber();
    const shipment = await Shipment.create({ ...req.body, shipmentNumber });
    res.status(201).json(shipment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getShipments = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const shipments = await Shipment.find()
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });
    const total = await Shipment.countDocuments();
    res.json({ shipments, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getShipmentByNumber = async (req, res) => {
  try {
    const shipment = await Shipment.findOne({ shipmentNumber: req.params.number });
    if (!shipment) return res.status(404).json({ message: 'Shipment not found' });
    res.json(shipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findOneAndUpdate(
      { shipmentNumber: req.params.number },
      req.body,
      { new: true, runValidators: true }
    );
    if (!shipment) return res.status(404).json({ message: 'Shipment not found' });
    res.json(shipment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findOneAndDelete({ shipmentNumber: req.params.number });
    if (!shipment) return res.status(404).json({ message: 'Shipment not found' });
    res.json({ message: 'Shipment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllShipments = async (req, res) => {
  try {
    const shipments = await Shipment.find().sort({ shipmentDate: -1 });
    res.json(shipments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
