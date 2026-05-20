import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, Camera, UtensilsCrossed, ShoppingBag, Image, Settings, HelpCircle,
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'ホーム', icon: Home },
  { path: '/poop', label: 'うんち', icon: '💩' },
  { path: '/feed', label: 'えさ', icon: UtensilsCrossed },
  { path: '/supplies', label: '用品', icon: ShoppingBag },
  { path: '/photos', label: '写真', icon: Camera },
  { path: '/album', label: 'アルバム', icon: Image },
  { path: '/settings', label: '設定', icon: Settings },
];

const Layout: React.FC<{ children: React.ReactNode; title?: string }> = ({ children, title }) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100svh' }}>
      {/* Header */}
      <header style={{
        background: 'rgb(var(--color-surface))',
        borderBottom: '1px solid rgb(var(--color-border))',
        padding: '0.75rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.25rem' }}>🐰</span>
          <span style={{ fontWeight: 700, color: 'rgb(var(--color-primary))', fontSize: '1rem' }}>
            {title || 'うさぎケア'}
          </span>
        </div>
        <button
          onClick={() => navigate('/help')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgb(var(--color-text-secondary))' }}
        >
          <HelpCircle size={20} />
        </button>
      </header>

      {/* Main content */}
      <main style={{ flex: 1, padding: '1rem', paddingBottom: '5rem', maxWidth: 600, width: '100%', margin: '0 auto' }}>
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'rgb(var(--color-surface))',
        borderTop: '1px solid rgb(var(--color-border))',
        display: 'flex',
        zIndex: 40,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}>
        {navItems.map(({ path, label, icon: Icon }) => (
          <button
            key={path}
            className={`nav-item ${location.pathname === path ? 'active' : ''}`}
            onClick={() => navigate(path)}
          >
            {typeof Icon === 'string'
              ? <span style={{ fontSize: '1.1rem' }}>{Icon}</span>
              : <Icon size={18} />
            }
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
