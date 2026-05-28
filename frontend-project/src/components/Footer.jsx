import { HiTruck } from 'react-icons/hi2';

export default function Footer() {
  return (
    <footer className="w-full py-5 px-6 border-t border-purple-500/10 bg-black/10">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-purple-600/50 flex items-center justify-center">
            <HiTruck className="text-purple-300" size={13} />
          </div>
          <span className="text-sm font-semibold text-white/50">
            <span className="text-purple-400/70">Supply</span>Net
          </span>
        </div>
        <p className="text-xs text-purple-300/30 text-center">
          &copy; {new Date().getFullYear()} SupplyNet Ltd. All rights reserved.
        </p>
        <p className="text-xs text-purple-300/20">Supply Chain Management System</p>
      </div>
    </footer>
  );
}
