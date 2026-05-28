import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';

export default function Layout() {
  // Desktop: collapsed = icon-only (72px wide), expanded = full (260px)
  const [collapsed, setCollapsed] = useState(false);
  // Mobile: drawer open/close
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#12002a] via-[#1e0040] to-[#0a0018]">
      {/* Sidebar — fixed, always visible on desktop */}
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Content wrapper */}
      <div
        className={`flex flex-col min-h-screen transition-all duration-300 ease-in-out ${
          collapsed ? 'lg:ml-[72px]' : 'lg:ml-[260px]'
        }`}
      >
        <Navbar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />

        {/* Main content with scroll-margin for anchor links */}
        <main className="flex-1 p-5 md:p-8 scroll-mt-24">
          <div className="pt-16 md:pt-20">
            <Outlet />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}