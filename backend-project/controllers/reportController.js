const Supplier = require('../models/Supplier');
const Shipment = require('../models/Shipment');
const Delivery = require('../models/Delivery');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalSuppliers = await Supplier.countDocuments();
    const totalShipments = await Shipment.countDocuments();
    const totalDeliveries = await Delivery.countDocuments();
    const pendingDeliveries = await Delivery.countDocuments({ deliveryStatus: 'Pending' });
    const inTransitShipments = await Shipment.countDocuments({ shipmentStatus: 'In Transit' });
    const completedDeliveries = await Delivery.countDocuments({ deliveryStatus: 'Completed' });

    const shipmentsByStatus = await Shipment.aggregate([
      { $group: { _id: '$shipmentStatus', count: { $sum: 1 } } },
    ]);

    res.json({
      totalSuppliers,
      totalShipments,
      totalDeliveries,
      pendingDeliveries,
      inTransitShipments,
      completedDeliveries,
      chartData: shipmentsByStatus.map((s) => ({ name: s._id, value: s.count })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getReport = async (req, res) => {
  try {
    const { type, entity } = req.query;
    const now = new Date();
    let startDate;

    if (type === 'daily') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (type === 'weekly') {
      const dayOfWeek = now.getDay();
      startDate = new Date(now);
      startDate.setDate(now.getDate() - dayOfWeek);
      startDate.setHours(0, 0, 0, 0);
    } else if (type === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      return res.status(400).json({ message: 'Invalid report type. Use daily, weekly, or monthly.' });
    }

    let data;
    if (entity === 'supplier') {
      data = await Supplier.find({ createdAt: { $gte: startDate } }).sort({ createdAt: -1 });
    } else if (entity === 'shipment') {
      data = await Shipment.find({ createdAt: { $gte: startDate } }).sort({ createdAt: -1 });
    } else if (entity === 'delivery') {
      data = await Delivery.find({ createdAt: { $gte: startDate } }).sort({ createdAt: -1 });
    } else {
      return res.status(400).json({ message: 'Invalid entity. Use supplier, shipment, or delivery.' });
    }

    res.json({ data, type, entity, startDate });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
