import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSparkles } from 'react-icons/hi2';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';

const emptyForm = {
  shipmentDate: '',
  shipmentStatus: 'Pending',
  destination: '',
  supplierCode: '',
};

const statusColors = {
  Delivered: 'bg-green-500/20 text-green-400 border-green-500/20',
  'In Transit': 'bg-blue-500/20 text-blue-400 border-blue-500/20',
  Cancelled: 'bg-red-500/20 text-red-400 border-red-500/20',
  Pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20',
};

export default function Shipment() {
  const [shipments, setShipments] = useState({ shipments: [], total: 0, page: 1, pages: 1 });
  const [allSuppliers, setAllSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [page, setPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchShipments();
    fetchAllSuppliers();
  }, [page]);

  const fetchShipments = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/shipments?page=${page}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShipments(res.data);
    } catch {
      toast.error('Failed to load shipments');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllSuppliers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/suppliers/all', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAllSuppliers(res.data);
    } catch {
      // silently fail — dropdown will be empty
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.shipmentDate) errs.shipmentDate = 'Shipment date is required';
    if (!form.destination) errs.destination = 'Destination is required';
    if (!form.supplierCode) errs.supplierCode = 'Please select a supplier';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (shipment) => {
    setEditing(shipment);
    setForm({
      shipmentDate: shipment.shipmentDate.split('T')[0],
      shipmentStatus: shipment.shipmentStatus,
      destination: shipment.destination,
      supplierCode: shipment.supplierCode || '',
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
        await axios.put(`/api/shipments/${editing.shipmentNumber}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('Shipment updated');
      } else {
        await axios.post('/api/shipments', form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('Shipment added');
      }
      setShowModal(false);
      setPage(1);
      fetchShipments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/shipments/${deleteTarget.shipmentNumber}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Shipment deleted');
      setShowConfirm(false);
      setDeleteTarget(null);
      fetchShipments();
    } catch {
      toast.error('Failed to delete shipment');
    }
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Shipments</h1>
          <p className="text-purple-200/50 mt-1 text-sm">
            Track and manage shipments — numbers are auto-generated
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 text-white hover:bg-purple-500 active:scale-95 transition-all shadow-lg shadow-purple-600/30 text-sm font-semibold self-start sm:self-auto"
        >
          <HiPlus size={18} />
          Add Shipment
        </button>
      </div>

      {/* Table */}
      <div className="glass-dark rounded-xl overflow-hidden border border-purple-500/10">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-purple-500/10 bg-purple-900/20">
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Number</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider hidden sm:table-cell">Date</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider hidden md:table-cell">Destination</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider hidden lg:table-cell">Supplier</th>
                <th className="text-right px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shipments.shipments.map((s) => (
                <tr key={s._id} className="border-b border-purple-500/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-600/20 border border-purple-500/20 text-purple-300 text-xs font-mono font-semibold">
                      <HiSparkles size={10} />
                      {s.shipmentNumber}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-purple-200/70 text-sm hidden sm:table-cell">
                    {new Date(s.shipmentDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${statusColors[s.shipmentStatus] || statusColors.Pending}`}>
                      {s.shipmentStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-purple-200/70 text-sm hidden md:table-cell">{s.destination}</td>
                  <td className="px-5 py-4 text-purple-200/70 text-sm hidden lg:table-cell">{s.supplierCode}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openEdit(s)}
                        className="p-2 rounded-lg text-purple-300/60 hover:text-white hover:bg-purple-600/30 transition-all"
                        title="Edit"
                      >
                        <HiPencil size={15} />
                      </button>
                      <button
                        onClick={() => { setDeleteTarget(s); setShowConfirm(true); }}
                        className="p-2 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Delete"
                      >
                        <HiTrash size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {shipments.shipments.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center text-purple-200/30">
                    No shipments found. Add your first shipment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination page={shipments.page} pages={shipments.pages} onPageChange={setPage} />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? `Edit Shipment — ${editing.shipmentNumber}` : 'Add New Shipment'}
      >
        {!editing && (
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-purple-600/10 border border-purple-500/20 mb-4">
            <HiSparkles className="text-purple-400 flex-shrink-0" size={15} />
            <p className="text-purple-300/80 text-xs">Shipment number will be auto-generated (e.g. SHIP001)</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Shipment Date</label>
            <input
              type="date"
              value={form.shipmentDate}
              onChange={(e) => setForm({ ...form, shipmentDate: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-purple-500/20 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
            />
            {errors.shipmentDate && <p className="text-red-400 text-xs mt-1">{errors.shipmentDate}</p>}
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Status</label>
            <select
              value={form.shipmentStatus}
              onChange={(e) => setForm({ ...form, shipmentStatus: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#2D0A4E] border border-purple-500/20 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
            >
              <option value="Pending">Pending</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Destination</label>
            <input
              type="text"
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-purple-500/20 text-white placeholder-purple-300/30 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
              placeholder="e.g. Kigali, Rwanda"
            />
            {errors.destination && <p className="text-red-400 text-xs mt-1">{errors.destination}</p>}
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Supplier</label>
            <select
              value={form.supplierCode}
              onChange={(e) => setForm({ ...form, supplierCode: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#2D0A4E] border border-purple-500/20 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
            >
              <option value="">— Select a supplier —</option>
              {allSuppliers.map((sup) => (
                <option key={sup._id} value={sup.supplierCode}>
                  {sup.supplierCode} — {sup.supplierName}
                </option>
              ))}
            </select>
            {errors.supplierCode && <p className="text-red-400 text-xs mt-1">{errors.supplierCode}</p>}
            {allSuppliers.length === 0 && (
              <p className="text-amber-400/70 text-xs mt-1">No suppliers available. Add a supplier first.</p>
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
            ) : editing ? 'Update Shipment' : 'Add Shipment'}
          </button>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => { setShowConfirm(false); setDeleteTarget(null); }}
        onConfirm={handleDelete}
        message={`Delete shipment ${deleteTarget?.shipmentNumber}? This action cannot be undone.`}
      />
    </div>
  );
}
