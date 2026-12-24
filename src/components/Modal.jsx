import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  headerBadge,
  subHeader,
  children,
  footer,
  maxWidth = '620px',
  bodyClassName = ''
}) {
  const cardRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    // Focus first focusable control inside body if available
    const bodyEl = cardRef.current?.querySelector('.modal-body');
    const focusable = (bodyEl || cardRef.current)?.querySelectorAll('input, select, textarea, button');
    if (focusable && focusable.length > 0) {
      focusable[0].focus();
    }

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay active"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="modal-card" ref={cardRef} style={{ maxWidth }}>
        <div className="modal-header">
          <div className="modal-header-main">
            <div className="modal-title-row">
              <h3 id="modal-title" className="modal-title">{title}</h3>
              {headerBadge}
            </div>
            {subtitle && <div className="modal-subtitle">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="icon-btn modal-close-btn"
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        {subHeader && <div className="modal-subheader">{subHeader}</div>}

        <div className={`modal-body ${bodyClassName}`.trim()}>
          {children}
        </div>

        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
