import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ title, onClose, children }) => (
  <div
    style={{
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'flex-end',
    }}
    onClick={onClose}
  >
    <div
      className="fade-in"
      style={{
        background: 'rgb(var(--color-surface))',
        width: '100%',
        maxWidth: 600,
        margin: '0 auto',
        borderRadius: '1.25rem 1.25rem 0 0',
        padding: '1.25rem 1rem',
        maxHeight: '90svh',
        overflowY: 'auto',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'rgb(var(--color-text))' }}>{title}</h2>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgb(var(--color-text-secondary))' }}>
          <X size={20} />
        </button>
      </div>
      {children}
    </div>
  </div>
);

export default Modal;
