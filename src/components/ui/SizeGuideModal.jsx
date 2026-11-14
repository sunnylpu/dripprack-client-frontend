import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export function SizeGuideModal({ isOpen, onClose, measurementTable, category = 'Tops' }) {
  const [unit, setUnit] = useState('cm'); // 'cm' or 'in'

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Fallback measurement table if none provided on product
  const defaultTable = [
    { size: 'SIZE 1 (S/M)', chestCm: 122, lengthCm: 68, shoulderCm: 56, sleeveCm: 62 },
    { size: 'SIZE 2 (M/L)', chestCm: 128, lengthCm: 71, shoulderCm: 58, sleeveCm: 64 },
    { size: 'SIZE 3 (L/XL)', chestCm: 134, lengthCm: 74, shoulderCm: 60, sleeveCm: 66 }
  ];

  const tableData = Array.isArray(measurementTable) && measurementTable.length > 0
    ? measurementTable
    : (measurementTable?.rows && Array.isArray(measurementTable.rows) && measurementTable.rows.length > 0)
      ? measurementTable.rows.map((r) => ({
          size: r[0] || 'SIZE 1',
          chestCm: parseFloat(r[1]) || 120,
          lengthCm: parseFloat(r[2]) || 70,
          shoulderCm: parseFloat(r[3]) || 56,
          sleeveCm: parseFloat(r[4]) || 62
        }))
      : defaultTable;

  const toInches = (cm) => {
    if (!cm) return '—';
    return (cm / 2.54).toFixed(1);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Size Guide"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-niksen-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-2xl bg-niksen-white text-niksen-black rounded-micro p-6 md:p-8 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-6 border-b border-niksen-border">
          <div>
            <span className="text-label text-niksen-muted tracking-widest block mb-1">
              ARCHIVE SPECIFICATION
            </span>
            <h2 className="text-sm font-semibold uppercase tracking-wider">
              SIZE GUIDE &amp; MEASUREMENT MATRIX
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:opacity-60 transition-opacity"
            aria-label="Close size guide"
          >
            <X size={18} />
          </button>
        </div>

        {/* Unit Switcher */}
        <div className="flex items-center justify-between py-4 border-b border-niksen-border">
          <span className="text-xxs uppercase tracking-wider text-niksen-muted">
            CATEGORY: {category} &bull; RELAXED OVERSIZED FIT
          </span>
          <div className="flex items-center gap-2 text-xxs font-mono">
            <span className="text-niksen-muted uppercase">UNIT:</span>
            <button
              onClick={() => setUnit('cm')}
              className={`px-2 py-0.5 border ${
                unit === 'cm'
                  ? 'border-niksen-black bg-niksen-black text-niksen-white'
                  : 'border-niksen-border text-niksen-muted hover:border-niksen-black'
              }`}
            >
              CM
            </button>
            <button
              onClick={() => setUnit('in')}
              className={`px-2 py-0.5 border ${
                unit === 'in'
                  ? 'border-niksen-black bg-niksen-black text-niksen-white'
                  : 'border-niksen-border text-niksen-muted hover:border-niksen-black'
              }`}
            >
              INCHES
            </button>
          </div>
        </div>

        {/* Matrix Table */}
        <div className="overflow-x-auto py-6">
          <table className="w-full text-xs font-mono text-left">
            <thead>
              <tr className="border-b border-niksen-border text-niksen-muted text-xxs uppercase">
                <th className="py-2.5 pr-4 font-normal">SIZE</th>
                <th className="py-2.5 px-3 font-normal">CHEST</th>
                <th className="py-2.5 px-3 font-normal">LENGTH</th>
                <th className="py-2.5 px-3 font-normal">SHOULDER</th>
                <th className="py-2.5 px-3 font-normal">SLEEVE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-niksen-border">
              {tableData.map((row, idx) => (
                <tr key={idx} className="hover:bg-niksen-light/50">
                  <td className="py-3 pr-4 font-semibold uppercase">{row.size}</td>
                  <td className="py-3 px-3">
                    {unit === 'cm' ? `${row.chestCm} cm` : `${toInches(row.chestCm)}"`}
                  </td>
                  <td className="py-3 px-3">
                    {unit === 'cm' ? `${row.lengthCm} cm` : `${toInches(row.lengthCm)}"`}
                  </td>
                  <td className="py-3 px-3">
                    {unit === 'cm' ? `${row.shoulderCm} cm` : `${toInches(row.shoulderCm)}"`}
                  </td>
                  <td className="py-3 px-3">
                    {unit === 'cm' ? `${row.sleeveCm} cm` : `${toInches(row.sleeveCm)}"`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Fit Philosophy */}
        <div className="bg-niksen-light p-4 rounded-micro border border-niksen-border text-xxs text-niksen-muted leading-relaxed space-y-1">
          <p className="font-semibold text-niksen-black uppercase tracking-wider">
            FIT PHILOSOPHY &bull; DRIPRACK BOX CUT
          </p>
          <p>
            Garments are cut generously with dropped shoulders and a boxy torso. Choose your standard size for the intended slouchy silhouette, or size down one size for a more tailored drape.
          </p>
        </div>
      </div>
    </div>
  );
}
