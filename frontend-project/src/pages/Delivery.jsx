import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSparkles } from 'react-icons/hi2';
import { HiClipboardCopy } from 'react-icons/hi'; // Fixed import
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';

export default function Delivery() {
  const [deliveries, setDeliveries] = useState({ deliveries: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ 
    deliveryCode: '', 
    deliveryDate: '', 
    quantityDelivered: '', 
    deliveryStatus: 'Pending', 
    shipmentNumber: '' 
  });
  const [errors, setErrors] = useState({});
  const [page, setPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [shipments, setShipments] = useState([]);
  const [loadingShipments, setLoadingShipments] = useState(false);
  const [nextCode, setNextCode] = useState('DEL001');

  useEffect(() => { 
    fetchDeliveries(); 
    fetchShipments();
  }, [page]);

  useEffect(() => {
    if (showModal && !editing) {
      fetchNextDeliveryCode();
    }
  }, [showModal, editing]);

  const fetchDeliveries = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/deliveries?page=${page}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDeliveries(res.data);
    } catch (err) {
      toast.error('Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  };

  const fetchShipments = async () => {
    try {
      setLoadingShipments(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/shipments/all', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShipments(res.data);
    } catch (err) {
      console.error('Failed to load shipments', err);
    } finally {
      setLoadingShipments(false);
    }
  };

  const fetchNextDeliveryCode = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/deliveries/next-code', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNextCode(res.data.code);
      setForm(prev => ({ ...prev, deliveryCode: res.data.code }));
    } catch (error) {
      // Calculate from existing deliveries
      if (deliveries.deliveries.length > 0) {
        const lastCode = deliveries.deliveries[0]?.deliveryCode;
        if (lastCode) {
          const num = parseInt(lastCode.replace('DEL', ''), 10);
          const next = `DEL${String(num + 1).padStart(3, '0')}`;
          setNextCode(next);
          setForm(prev => ({ ...prev, deliveryCode: next }));
        }
      }
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.deliveryDate) errs.deliveryDate = 'Delivery date is required';
    if (!form.quantityDelivered || Number(form.quantityDelivered) < 1) 
      errs.quantityDelivered = 'Quantity must be at least 1';
    if (!form.shipmentNumber) errs.shipmentNumber = 'Please select a shipment';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ 
      deliveryCode: nextCode,
      deliveryDate: '', 
      quantityDelivered: '', 
      deliveryStatus: 'Pending', 
      shipmentNumber: '' 
    });
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (delivery) => {
    setEditing(delivery);
    setForm({
      deliveryCode: delivery.deliveryCode,
      deliveryDate: delivery.deliveryDate.split('T')[0],
      quantityDelivered: delivery.quantityDelivered,
      deliveryStatus: delivery.deliveryStatus,
      shipmentNumber: delivery.shipmentNumber,
    });
    setErrors({});
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      if (editing) {
        // Don't send deliveryCode for updates
        const { deliveryCode, ...updateData } = form;
        await axios.put(`/api/deliveries/${editing.deliveryCode}`, updateData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('Delivery updated successfully');
      } else {
        // Don't send deliveryCode for creation
        const { deliveryCode, ...newDelivery } = form;
        await axios.post('/api/deliveries', newDelivery, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('Delivery added successfully');
      }
      setShowModal(false);
      setPage(1);
      fetchDeliveries();
      fetchNextDeliveryCode(); // Refresh next code
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/deliveries/${deleteTarget.deliveryCode}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Delivery deleted successfully');
      setShowConfirm(false);
      setDeleteTarget(null);
      fetchDeliveries();
    } catch (err) {
      toast.error('Failed to delete delivery');
    }
  };

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied to clipboard');
  };

  const resetForm = () => {
    setForm({ 
      deliveryCode: '', 
      deliveryDate: '', 
      quantityDelivered: '', 
      deliveryStatus: 'Pending', 
      shipmentNumber: '' 
    });
    setEditing(null);
    setErrors({});
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Deliveries</h1>
          <p className="text-purple-200/60 mt-1 text-sm">
            Manage your deliveries — codes are auto-generated
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 text-white hover:bg-purple-500 active:scale-95 transition-all shadow-lg shadow-purple-600/30 text-sm font-semibold self-start sm:self-auto"
        >
          <HiPlus size={18} />
          Add Delivery
        </button>
      </div>

      <div className="glass-dark rounded-xl overflow-hidden border border-purple-500/10">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-purple-500/10 bg-purple-900/20">
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Code</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Date</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Quantity</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Shipment</th>
                <th className="text-right px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {deliveries.deliveries.map((d) => (
                <tr key={d._id} className="border-b border-purple-500/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-600/20 border border-purple-500/20 text-purple-300 text-xs font-mono font-semibold">
                        <HiSparkles size={10} />
                        {d.deliveryCode}
                      </span>
                      <button
                        onClick={() => copyToClipboard(d.deliveryCode)}
                        className="p-1 rounded hover:bg-purple-600/20 transition-all text-purple-400/60 hover:text-purple-300"
                        title="Copy code"
                      >
                        <HiClipboardCopy size={12} />
                      </button>
                    </div>
                   </td>
                  <td className="px-5 py-4 text-purple-200/70 text-sm">
                    {new Date(d.deliveryDate).toLocaleDateString()}
                   </td>
                  <td className="px-5 py-4 text-purple-200/70 text-sm font-medium">
                    {d.quantityDelivered} units
                   </td>
                  <td className="px-5 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      d.deliveryStatus === 'Completed' ? 'bg-green-500/20 text-green-400' :
                      d.deliveryStatus === 'In Progress' ? 'bg-blue-500/20 text-blue-400' :
                      d.deliveryStatus === 'Cancelled' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {d.deliveryStatus}
                    </span>
                   </td>
                  <td className="px-5 py-4 text-purple-200/70 text-sm">
                    {d.shipmentNumber}
                   </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openEdit(d)}
                        className="p-2 rounded-lg text-purple-300/60 hover:text-white hover:bg-purple-600/30 transition-all"
                        title="Edit"
                      >
                        <HiPencil size={15} />
                      </button>
                      <button
                        onClick={() => { setDeleteTarget(d); setShowConfirm(true); }}
                        className="p-2 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Delete"
                      >
                        <HiTrash size={15} />
                      </button>
                    </div>
                   </td>
                </tr>
              ))}
              {deliveries.deliveries.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center text-purple-200/30">
                    No deliveries found. Add your first delivery.
                   </td>
                </tr>
              )}
            </tbody>
           </table>
        </div>
      </div>

      <Pagination page={deliveries.page} pages={deliveries.pages} onPageChange={setPage} />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        title={editing ? `Edit Delivery — ${editing.deliveryCode}` : 'Add New Delivery'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Auto-generated Code Field (Read-only) */}
          {!editing && (
            <div>
              <label className="block text-sm text-white/60 mb-1.5 font-medium">
                Delivery Code <span className="text-purple-400 text-xs">(Auto-generated)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={form.deliveryCode}
                  readOnly
                  className="w-full px-4 py-2.5 rounded-xl bg-purple-600/10 border border-purple-500/30 text-purple-300 font-mono font-semibold cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(form.deliveryCode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-purple-600/20 transition-all text-purple-400 hover:text-purple-300"
                  title="Copy code"
                >
                  <HiClipboardCopy size={16} />
                </button>
              </div>
              <p className="text-purple-300/50 text-xs mt-1">
                This code will be automatically assigned to the delivery
              </p>
            </div>
          )}

          {/* Edit mode - display code but disable editing */}
          {editing && (
            <div>
              <label className="block text-sm text-white/60 mb-1.5 font-medium">Delivery Code</label>
              <div className="relative">
                <input
                  type="text"
                  value={form.deliveryCode}
                  readOnly
                  className="w-full px-4 py-2.5 rounded-xl bg-purple-600/10 border border-purple-500/30 text-purple-300 font-mono font-semibold cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(form.deliveryCode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-purple-600/20 transition-all text-purple-400 hover:text-purple-300"
                  title="Copy code"
                >
                  <HiClipboardCopy size={16} />
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Delivery Date *</label>
            <input
              type="date"
              value={form.deliveryDate}
              onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-purple-500/20 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
            />
            {errors.deliveryDate && <p className="text-red-400 text-xs mt-1">{errors.deliveryDate}</p>}
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Quantity Delivered *</label>
            <input
              type="number"
              value={form.quantityDelivered}
              onChange={(e) => setForm({ ...form, quantityDelivered: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-purple-500/20 text-white placeholder-purple-300/40 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
              placeholder="Enter quantity"
              min="1"
            />
            {errors.quantityDelivered && <p className="text-red-400 text-xs mt-1">{errors.quantityDelivered}</p>}
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Status</label>
            <select
              value={form.deliveryStatus}
              onChange={(e) => setForm({ ...form, deliveryStatus: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-purple-500/20 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
            >
              <option value="Pending" className="bg-purple-900">Pending</option>
              <option value="In Progress" className="bg-purple-900">In Progress</option>
              <option value="Completed" className="bg-purple-900">Completed</option>
              <option value="Cancelled" className="bg-purple-900">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Shipment Number *</label>
            <select
              value={form.shipmentNumber}
              onChange={(e) => setForm({ ...form, shipmentNumber: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-purple-500/20 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
              disabled={loadingShipments}
            >
              <option value="">Select a shipment</option>
              {shipments.map((shipment) => (
                <option key={shipment._id} value={shipment.shipmentNumber} className="bg-purple-900">
                  {shipment.shipmentNumber} - {shipment.origin} → {shipment.destination}
                </option>
              ))}
            </select>
            {errors.shipmentNumber && <p className="text-red-400 text-xs mt-1">{errors.shipmentNumber}</p>}
            {shipments.length === 0 && !loadingShipments && (
              <p className="text-yellow-400/60 text-xs mt-1">
                No shipments available. Please create a shipment first.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-500 transition-all disabled:opacity-50 shadow-lg shadow-purple-600/20 mt-2"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </span>
            ) : editing ? 'Update Delivery' : 'Add Delivery'}
          </button>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => { setShowConfirm(false); setDeleteTarget(null); }}
        onConfirm={handleDelete}
        message={`Delete delivery ${deleteTarget?.deliveryCode}? This action cannot be undone.`}
      />
    </div>
  );
}