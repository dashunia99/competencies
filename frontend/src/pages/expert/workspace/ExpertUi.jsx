import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { statusLabels } from './expertApi';

export function Notice({ children, error = false }) {
  if (!children) return null;
  return <p className={`ex-notice ${error ? 'is-error' : ''}`} role={error ? 'alert' : 'status'}>{children}</p>;
}

export function Status({ value }) {
  return <span className={`ex-status ex-status-${value}`}>{statusLabels[value] || value || '—'}</span>;
}

export function Panel({ title, onClose, children, wide = false, variant = 'dialog' }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    const previous = document.activeElement;
    if (node && !node.open) node.showModal();
    return () => { if (node?.open) node.close(); previous?.focus(); };
  }, []);
  return <dialog ref={dialog} className={`ex-dialog ${wide ? 'is-wide' : ''} ex-panel-${variant}`} onCancel={(event) => { event.preventDefault(); onClose(); }}>
    {variant === 'danger' && <p className="ex-danger-label">Необратимое действие</p>}
    <header className="ex-heading"><h2>{title}</h2><button className="ex-icon" onClick={onClose} aria-label="Закрыть"><X size={16} aria-hidden="true" /></button></header>
    {children}
  </dialog>;
}
