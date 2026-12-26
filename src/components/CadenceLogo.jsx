import React from 'react';

// Bespoke Cadence geometric mark echoing layyzee.github.io's minimal architectural style:
// three ascending rhythm bars inside a crisp rounded teal tile representing sprint cadence.
export default function CadenceLogo({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#177354" />
      <rect x="7" y="15" width="3.5" height="9" rx="1.75" fill="#E5DCBD" />
      <rect x="14.25" y="10" width="3.5" height="14" rx="1.75" fill="#F4F7FA" />
      <rect x="21.5" y="7" width="3.5" height="17" rx="1.75" fill="#F4F7FA" />
      <circle cx="8.75" cy="11.5" r="2" fill="#E5DCBD" />
    </svg>
  );
}
