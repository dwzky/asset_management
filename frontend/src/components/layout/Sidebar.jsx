import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import toast from "react-hot-toast";

const navItems = [
  { to: "/", icon: "📊", label: "Dashboard", exact: true },
  { to: "/laptops", icon: "💻", label: "Asset Laptop" },
  { to: "/history", icon: "🕐", label: "History Pemakaian" },
  { to: "/reports", icon: "📋", label: "Laporan" },
];

const adminItems = [
  { to: "/users", icon: "👥", label: "Manajemen User" },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logout berhasil!");
    navigate("/login");
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />}
      
      <aside className={`fixed left-0 top-0 h-full w-64 bg-slate-900 dark:bg-slate-950 flex flex-col z-30 transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        {/* Logo */}
        <div className="px-6 py-5 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">A</div>
            <div>
              <p className="font-bold text-white text-sm leading-tight">Asset Manager</p>
              <p className="text-slate-400 text-xs">Laptop Inventory</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Menu Utama</p>
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.exact}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive ? "bg-primary-600 text-white shadow-lg shadow-primary-500/20" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
              onClick={onClose}>
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
          
          {isAdmin && (
            <>
              <p className="px-3 py-2 mt-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Admin</p>
              {adminItems.map(item => (
                <NavLink key={item.to} to={item.to}
                  className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive ? "bg-primary-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
                  onClick={onClose}>
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* User profile */}
        <div className="px-3 py-4 border-t border-slate-700/50">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-slate-400 text-xs">{user?.role?.name}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full mt-2 flex items-center gap-3 px-3 py-2 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 text-sm font-medium transition-all">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>
    </>
  );
}