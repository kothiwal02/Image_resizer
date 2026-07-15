import React, { useState } from 'react';
import { LayoutDashboard, History, Image, Sparkles, Menu, X } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navigationItems = [
    { id: 'workspace', name: 'Workspace', icon: LayoutDashboard },
    { id: 'history', name: 'History & Analytics', icon: History },
  ];

  const handleTabSelect = (tabId) => {
    setActiveTab(tabId);
    setIsOpen(false);
  };

  const SidebarContent = () => (
    <div className="h-full flex flex-col p-6">
      <div className="space-y-8">
        {/* Brand Logo Header */}
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent-blue to-accent-emerald flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Image className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-wide bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              ImageOptima
            </h1>
            <span className="text-[10px] text-accent-emerald font-semibold uppercase tracking-widest flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" /> v2.0.0
            </span>
          </div>
        </div>

        <div className="border-t border-glass-border/40" />

        {/* Navigation Tabs */}
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabSelect(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 relative ${
                  isActive
                    ? 'text-white bg-gradient-to-r from-accent-blue/15 to-transparent border-l-2 border-accent-blue'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border-l-2 border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-accent-blue' : 'text-slate-400'}`} />
                {item.name}
                {isActive && (
                  <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-accent-blue animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 glass-panel border-b border-glass-border px-6 flex items-center justify-between z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-accent-blue to-accent-emerald flex items-center justify-center">
            <Image className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-sm tracking-wide text-white">ImageOptima</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-10 h-10 rounded-xl bg-white/5 border border-glass-border flex items-center justify-center text-slate-300 hover:text-white"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Overlay Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40"
        />
      )}

      {/* Mobile Sliding Navigation Drawer */}
      <aside
        className={`md:hidden fixed top-16 bottom-0 left-0 w-64 glass-panel border-r border-glass-border z-40 transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 glass-panel border-r border-glass-border h-screen sticky top-0 flex-col z-40">
        <SidebarContent />
      </aside>
    </>
  );
};

export default Sidebar;
