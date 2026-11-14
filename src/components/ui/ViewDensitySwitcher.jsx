import React from 'react';

export function ViewDensitySwitcher({ density, onDensityChange }) {
  return (
    <div className="flex items-center gap-1.5 text-label select-none">
      <span className="text-niksen-muted">VIEW:</span>
      <button
        type="button"
        onClick={() => onDensityChange(2)}
        className={`px-1.5 py-0.5 transition-colors ${
          density === 2
            ? 'font-bold text-niksen-black underline underline-offset-4'
            : 'text-niksen-muted hover:text-niksen-black'
        }`}
        aria-label="View 2 columns"
      >
        2
      </button>
      <span className="text-niksen-muted">-</span>
      <button
        type="button"
        onClick={() => onDensityChange(4)}
        className={`px-1.5 py-0.5 transition-colors ${
          density === 4
            ? 'font-bold text-niksen-black underline underline-offset-4'
            : 'text-niksen-muted hover:text-niksen-black'
        }`}
        aria-label="View 4 columns"
      >
        4
      </button>
      <span className="text-niksen-muted">-</span>
      <button
        type="button"
        onClick={() => onDensityChange(8)}
        className={`px-1.5 py-0.5 transition-colors ${
          density === 8
            ? 'font-bold text-niksen-black underline underline-offset-4'
            : 'text-niksen-muted hover:text-niksen-black'
        }`}
        aria-label="View 8 columns"
      >
        8
      </button>
    </div>
  );
}

export function getGridColsClass(density) {
  switch (density) {
    case 2:
      return 'grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-12';
    case 8:
      return 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-x-3 gap-y-6';
    case 4:
    default:
      return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10';
  }
}
