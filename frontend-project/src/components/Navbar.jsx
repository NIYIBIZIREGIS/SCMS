import { Link } from 'react-router-dom';
import { HiMenu, HiX } from 'react-icons/hi';
import { HiArrowRightOnRectangle, HiCalendarDays, HiTruck, HiChevronLeft, HiChevronRight } from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';

const formatShortDate = () => new Date().toLocaleDateString('en-US', {
  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
});

export default function Navbar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth();

  const IconButton = ({ onClick, icon: Icon, label, className = "" }) => (
    <button onClick={onClick} className={`p-2 rounded-xl transition-all ${className}`} aria-label={label} title={label}>
      <Icon size={Icon === HiChevronLeft || Icon === HiChevronRight ? 18 : 22} />
    </button>
  );

  const Logo = ({ showText = true, size = "small" }) => (
    <Link to="/dashboard" className="flex items-center gap-2">
      <div className={`rounded-lg bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-md ${size === "small" ? "w-8 h-8" : "w-7 h-7"}`}>
        <HiTruck className="text-white" size={size === "small" ? 16 : 15} />
      </div>
      {showText && (
        <span className={`font-extrabold text-white ${size === "small" ? "text-[17px]" : "text-[16px]"}`}>
          <span className="text-purple-400">Supply</span>Net
        </span>
      )}
    </Link>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-3 pt-3 pb-2">
      <div className={`transition-all duration-300 ease-in-out glass-dark rounded-2xl px-4 py-3 flex items-center justify-between border border-purple-500/20 shadow-xl shadow-black/30 ${collapsed ? 'lg:ml-[72px]' : 'lg:ml-[260px]'}`}>
        
        {/* Left Section */}
        <div className="flex items-center gap-3">
          <IconButton
            onClick={() => setMobileOpen(!mobileOpen)}
            icon={mobileOpen ? HiX : HiMenu}
            label="Toggle menu"
            className="lg:hidden text-white/70 hover:text-white hover:bg-white/10"
          />
          
          <IconButton
            onClick={() => setCollapsed(!collapsed)}
            icon={collapsed ? HiChevronRight : HiChevronLeft}
            label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex items-center justify-center w-9 h-9 text-purple-300/60 hover:text-white hover:bg-purple-600/30 border border-purple-500/20 hover:border-purple-500/40"
          />
          
          {collapsed && <Logo showText={true} size="small" className="hidden lg:flex" />}
          <Logo showText={true} size="default" className="lg:hidden" />
        </div>

        {/* Center: Date */}
        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600/15 border border-purple-500/20">
          <HiCalendarDays className="text-purple-400" size={16} />
          <span className="text-purple-200/80 text-[13px] font-medium">{formatShortDate()}</span>
        </div>

        {/* Right Section: User + Logout */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/5 border border-purple-500/15">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-sm">
              <span className="text-white text-[12px] font-bold">{user?.charAt(0)?.toUpperCase()}</span>
            </div>
            <span className="text-[14px] text-white/80 font-semibold">{user}</span>
          </div>

          <button onClick={logout} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] text-white/60 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all" title="Logout">
            <HiArrowRightOnRectangle size={18} />
            <span className="hidden sm:inline font-medium">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
}