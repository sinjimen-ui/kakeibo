import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, History, Settings, ScanLine } from 'lucide-react';

export default function Layout({ children }) {
  const location = useLocation();

  const navItems = [
    { path: '/', label: '構成マップ', icon: <LayoutDashboard size={20} /> },
    { path: '/history', label: '加工実績台帳', icon: <History size={20} /> },
    { path: '/settings', label: '各種設定', icon: <Settings size={20} /> },
    { path: '/scan', label: 'QRスキャン', icon: <ScanLine size={20} /> },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar / Mobile Header */}
      <nav className="bg-slate-800 text-white p-4 md:w-64 md:min-h-screen flex-shrink-0">
        <h1 className="text-xl font-bold mb-6 flex items-center gap-2">
          🏭 金型管理 V7
        </h1>
        <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded transition-colors ${
                location.pathname === item.path
                  ? 'bg-blue-600 font-bold'
                  : 'hover:bg-slate-700'
              }`}
            >
              {item.icon}
              <span className="whitespace-nowrap">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
