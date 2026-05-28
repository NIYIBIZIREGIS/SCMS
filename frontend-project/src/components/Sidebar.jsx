import { Link, useLocation } from 'react-router-dom';
import {
  HiHome,
  HiTruck,
  HiCube,
  HiClipboardDocumentList,
  HiChartBar,
} from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';

const links = [
  { name: 'Dashboard',  path: '/dashboard',  icon: HiHome,                 desc: 'Overview & stats'   },
  { name: 'Suppliers',  path: '/suppliers',   icon: HiTruck,                desc: 'Manage suppliers'   },
  { name: 'Shipments',  path: '/shipments',   icon: HiCube,                 desc: 'Track shipments'    },
  { name: 'Deliveries', path: '/deliveries',  icon: HiClipboardDocumentList, desc: 'Manage deliveries' },
  { name: 'Reports',    path: '/reports',     icon: HiChartBar,             desc: 'Generate reports'   },
];

export default function Sidebar({ collapsed, mobileOpen, onMobileClose }) {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <>
      {/* ── DESKTOP SIDEBAR ─────────────────────────────────────────── */}
      <aside
        className={`
          hidden lg:flex flex-col fixed top-0 left-0 h-full z-40
          bg-gradient-to-b from-[#2a0050] via-[#1e0040] to-[#12002a]
          border-r border-purple-500/15 shadow-2xl shadow-black/50
          transition-all duration-300 ease-in-out overflow-hidden
          ${collapsed ? 'w-[72px]' : 'w-[260px]'}
        `}
      >
        <SidebarContent collapsed={collapsed} location={location} user={user} onClose={null} />
      </aside>

      {/* ── MOBILE DRAWER ───────────────────────────────────────────── */}
      <aside
        className={`
          flex lg:hidden flex-col fixed top-0 left-0 h-full z-40 w-[260px]
          bg-gradient-to-b from-[#2a0050] via-[#1e0040] to-[#12002a]
          border-r border-purple-500/15 shadow-2xl shadow-black/50
          transition-transform duration-300 ease-in-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <SidebarContent collapsed={false} location={location} user={user} onClose={onMobileClose} />
      </aside>
    </>
  );
}

function SidebarContent({ collapsed, location, user, onClose }) {
  return (
    <div className="flex flex-col h-full">

      {/* ── Logo ── */}
      <div className={`flex items-center border-b border-purple-500/10 flex-shrink-0
        ${collapsed ? 'justify-center px-0 py-5' : 'gap-3 px-5 py-5'}`}
      >
        <Link
          to="/dashboard"
          onClick={onClose}
          className="flex items-center gap-3 min-w-0"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-600/40 flex-shrink-0">
            <HiTruck className="text-white" size={20} />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[17px] font-extrabold text-white leading-none tracking-tight">
                <span className="text-purple-400">Supply</span>Net
              </p>
              <p className="text-purple-300/40 text-[10px] mt-0.5 truncate">Supply Chain Management</p>
            </div>
          )}
        </Link>
      </div>

      {/* ── User badge ── */}
      {/* {!collapsed && (
        <div className="mx-3 mt-4 px-3 py-3 rounded-xl bg-purple-600/10 border border-purple-500/15 flex items-center gap-3 flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 border border-purple-400/30 flex items-center justify-center flex-shrink-0 shadow-md">
            <span className="text-white text-sm font-bold">{user?.charAt(0)?.toUpperCase()}</span>
          </div>
          <div className="min-w-0">
            <p className="text-white text-[14px] font-semibold truncate">{user}</p>
            <p className="text-purple-300/50 text-[11px]">Administrator</p>
          </div>
        </div>
      )}

      {collapsed && (
        <div className="flex justify-center mt-4 flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 border border-purple-400/30 flex items-center justify-center shadow-md">
            <span className="text-white text-sm font-bold">{user?.charAt(0)?.toUpperCase()}</span>
          </div>
        </div>
      )} */}

      {/* ── Nav label ── */}
      {!collapsed && (
        <p className="text-purple-300/30 text-[10px] font-bold uppercase tracking-[0.15em] px-6 mt-5 mb-2 flex-shrink-0">
          Navigation
        </p>
      )}
      {collapsed && <div className="mt-4" />}

      {/* ── Nav links ── */}
      <nav className="flex-1 px-2 space-y-1 overflow-y-auto overflow-x-hidden">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;

          return (
            <Link
              key={link.path}
              to={link.path}
              onClick={onClose}
              title={collapsed ? link.name : undefined}
              className={`
                flex items-center rounded-xl transition-all duration-200 group relative
                ${collapsed ? 'justify-center px-0 py-3' : 'gap-3 px-3 py-3'}
                ${isActive
                  ? 'bg-purple-600/50 text-white shadow-lg shadow-purple-900/40 border border-purple-500/30'
                  : 'text-purple-200/60 hover:text-white hover:bg-purple-600/20 border border-transparent'
                }
              `}
            >
              {/* Icon box */}
              <div className={`
                flex items-center justify-center rounded-lg flex-shrink-0 transition-all
                ${collapsed ? 'w-9 h-9' : 'w-9 h-9'}
                ${isActive ? 'bg-purple-500/40' : 'bg-white/5 group-hover:bg-purple-500/20'}
              `}>
                <Icon size={19} />
              </div>

              {/* Label */}
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold leading-none">{link.name}</p>
                  <p className={`text-[11px] mt-0.5 truncate ${isActive ? 'text-purple-300/70' : 'text-purple-300/30'}`}>
                    {link.desc}
                  </p>
                </div>
              )}

              {/* Active dot */}
              {isActive && !collapsed && (
                <div className="w-2 h-2 rounded-full bg-purple-400 flex-shrink-0" />
              )}

              {/* Tooltip on collapsed */}
              {collapsed && (
                <div className="absolute left-full ml-3 px-3 py-1.5 rounded-lg bg-[#2a0050] border border-purple-500/30 text-white text-[13px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 shadow-xl z-50">
                  {link.name}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* ── Footer ── */}
      <div className={`border-t border-purple-500/10 flex-shrink-0 py-4 ${collapsed ? 'px-2' : 'px-4'}`}>
        {!collapsed && (
          <p className="text-purple-300/20 text-[10px] text-center">
            &copy; {new Date().getFullYear()} SupplyNet Ltd.
          </p>
        )}
        {collapsed && (
          <div className="flex justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-purple-500/30" />
          </div>
        )}
      </div>
    </div>
  );
}
