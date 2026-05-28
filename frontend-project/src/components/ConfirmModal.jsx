import { HiExclamationTriangle } from 'react-icons/hi2';

export default function ConfirmModal({ isOpen, onClose, onConfirm, message }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md slide-up glass-dark rounded-xl p-6 z-10 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
            <HiExclamationTriangle className="text-red-400" size={32} />
          </div>
        </div>
        <p className="text-white text-lg mb-6">{message || 'Are you sure you want to delete this item?'}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg glass-dark text-white/70 hover:text-white transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-all"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
