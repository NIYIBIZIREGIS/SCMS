import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSparkles, HiTruck } from 'react-icons/hi2';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';

const emptyForm = { supplierName: '', telephone: '', address: '', email: '' };

export default function Supplier() {
  const [suppliers, setSuppliers] = useState({ suppliers: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [page, setPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchSuppliers(); }, [page]);

  const fetchSuppliers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/suppliers?page=${page}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuppliers(res.data);
    } catch {
      toast.error('Failed to load suppliers');
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.supplierName || form.supplierName.length < 3)
      errs.supplierName = 'Name must be at least 3 characters';
    if (!form.telephone || !/^(079|078|072|073)\d{7}$/.test(form.telephone))
      errs.telephone = 'Enter a valid Rwandan phone (079/078/072/073 + 7 digits)';
    if (!form.address) errs.address = 'Address is required';
    if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email))
      errs.email = 'Enter a valid email address';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (supplier) => {
    setEditing(supplier);
    setForm({
      supplierName: supplier.supplierName,
      telephone: supplier.telephone,
      address: supplier.address,
      email: supplier.email,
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
        await axios.put(`/api/suppliers/${editing.supplierCode}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('Supplier updated');
      } else {
        await axios.post('/api/suppliers', form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('Supplier added');
      }
      setShowModal(false);
      setPage(1);
      fetchSuppliers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/suppliers/${deleteTarget.supplierCode}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Supplier deleted');
      setShowConfirm(false);
      setDeleteTarget(null);
      fetchSuppliers();
    } catch {
      toast.error('Failed to delete supplier');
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
          <h1 className="text-2xl md:text-3xl font-bold text-white">Suppliers</h1>
          <p className="text-purple-200/50 mt-1 text-sm">
            Manage your suppliers — codes are auto-generated
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 text-white hover:bg-purple-500 active:scale-95 transition-all shadow-lg shadow-purple-600/30 text-sm font-semibold self-start sm:self-auto"
        >
          <HiPlus size={18} />
          Add Supplier
        </button>
      </div>

      {/* Table */}
      <div className="glass-dark rounded-xl overflow-hidden border border-purple-500/10">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-purple-500/10 bg-purple-900/20">
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Code</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Name</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider hidden md:table-cell">Telephone</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider hidden lg:table-cell">Email</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider hidden xl:table-cell">Address</th>
                <th className="text-right px-5 py-4 text-xs font-semibold text-purple-300/60 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.suppliers.map((s) => (
                <tr key={s._id} className="border-b border-purple-500/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-600/20 border border-purple-500/20 text-purple-300 text-xs font-mono font-semibold">
                      <HiSparkles size={10} />
                      {s.supplierCode}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-white text-sm font-medium">{s.supplierName}</td>
                  <td className="px-5 py-4 text-purple-200/70 text-sm hidden md:table-cell">{s.telephone}</td>
                  <td className="px-5 py-4 text-purple-200/70 text-sm hidden lg:table-cell">{s.email}</td>
                  <td className="px-5 py-4 text-purple-200/70 text-sm hidden xl:table-cell">{s.address}</td>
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
              {suppliers.suppliers.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center text-purple-200/30">
                    <HiTruck size={40} className="mx-auto mb-3 opacity-20" />
                    No suppliers found. Add your first supplier.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination page={suppliers.page} pages={suppliers.pages} onPageChange={setPage} />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? `Edit Supplier — ${editing.supplierCode}` : 'Add New Supplier'}
      >
        {!editing && (
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-purple-600/10 border border-purple-500/20 mb-4">
            <HiSparkles className="text-purple-400 flex-shrink-0" size={15} />
            <p className="text-purple-300/80 text-xs">Supplier code will be auto-generated (e.g. SUP001)</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Supplier Name</label>
            <input
              type="text"
              value={form.supplierName}
              onChange={(e) => setForm({ ...form, supplierName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-purple-500/20 text-white placeholder-purple-300/30 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
              placeholder="e.g. Kigali Supplies Ltd"
            />
            {errors.supplierName && <p className="text-red-400 text-xs mt-1">{errors.supplierName}</p>}
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Telephone</label>
            <input
              type="text"
              value={form.telephone}
              onChange={(e) => setForm({ ...form, telephone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-purple-500/20 text-white placeholder-purple-300/30 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
              placeholder="0781234567"
            />
            {errors.telephone && <p className="text-red-400 text-xs mt-1">{errors.telephone}</p>}
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-purple-500/20 text-white placeholder-purple-300/30 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
              placeholder="supplier@example.com"
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1.5 font-medium">Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-purple-500/20 text-white placeholder-purple-300/30 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all"
              placeholder="Kigali, Rwanda"
            />
            {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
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
            ) : editing ? 'Update Supplier' : 'Add Supplier'}
          </button>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => { setShowConfirm(false); setDeleteTarget(null); }}
        onConfirm={handleDelete}
        message={`Delete supplier "${deleteTarget?.supplierName}" (${deleteTarget?.supplierCode})? This cannot be undone.`}
      />
    </div>
  );
}
