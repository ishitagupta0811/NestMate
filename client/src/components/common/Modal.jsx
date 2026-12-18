// components/common/Modal.jsx: a simple pop-up box with a dark background.
// Closes when you click the background or press the Escape key.
import { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function Modal({ open, onClose, title, children }) {
  // Listen for the Escape key only while the modal is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
      {/* stopPropagation: clicks inside the box shouldn't close it */}
      <motion.div
        className="card w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <div className="mt-3">{children}</div>
      </motion.div>
    </div>
  );
}
