import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { Product } from '../models/types';

interface ProductMediaProps {
  product: Pick<Product, 'name' | 'imageUrl' | 'vectorKind'>;
  className?: string;
}

const VectorProductIllustration: React.FC<{ kind: NonNullable<Product['vectorKind']> }> = ({ kind }) => {
  switch (kind) {
    case 'tv':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="120" fill="#EFF2F7" />
          <rect x="16" y="28" width="88" height="54" rx="4" fill="#1E293B" />
          <rect x="20" y="32" width="80" height="46" rx="2" fill="#2563EB" fillOpacity="0.18" />
          <path d="M20 78 L58 46 L76 62 L100 38 L100 78 Z" fill="#1E3A8A" fillOpacity="0.32" />
          <rect x="55" y="82" width="10" height="8" fill="#475569" />
          <rect x="42" y="90" width="36" height="4" rx="2" fill="#334155" />
        </svg>
      );
    case 'ring':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="120" fill="#F7F5F0" />
          <circle cx="60" cy="68" r="24" fill="none" stroke="#C59B27" strokeWidth="7" />
          <circle cx="60" cy="68" r="24" fill="none" stroke="#EAB308" strokeWidth="2.5" strokeOpacity="0.7" />
          <polygon points="60,24 72,38 60,46 48,38" fill="#E0F2FE" stroke="#64748B" strokeWidth="1.5" />
          <line x1="48" y1="38" x2="72" y2="38" stroke="#94A3B8" strokeWidth="1" />
          <line x1="60" y1="24" x2="60" y2="46" stroke="#94A3B8" strokeWidth="1" />
        </svg>
      );
    case 'saree':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="120" fill="#F5F1F2" />
          <rect x="24" y="28" width="72" height="64" rx="6" fill="#7F1D1D" />
          <rect x="24" y="74" width="72" height="10" fill="#D4AF37" />
          <rect x="24" y="34" width="72" height="5" fill="#D4AF37" fillOpacity="0.85" />
          <path d="M24 74 L32 66 L40 74 L48 66 L56 74 L64 66 L72 74 L80 66 L88 74 L96 66" fill="none" stroke="#D4AF37" strokeWidth="1.8" />
          <line x1="24" y1="54" x2="96" y2="54" stroke="#991B1B" strokeWidth="2" />
        </svg>
      );
    case 'watch':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="120" fill="#EFF2F7" />
          <rect x="46" y="14" width="28" height="22" rx="4" fill="#334155" />
          <rect x="46" y="84" width="28" height="22" rx="4" fill="#334155" />
          <rect x="36" y="34" width="48" height="52" rx="12" fill="#0F172A" />
          <rect x="41" y="39" width="38" height="42" rx="9" fill="#1E293B" />
          <circle cx="60" cy="60" r="11" fill="none" stroke="#3B82F6" strokeWidth="2.5" />
          <line x1="60" y1="60" x2="60" y2="53" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="60" y1="60" x2="66" y2="62" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'rice':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="120" fill="#F3F4F1" />
          <path d="M36 28 Q60 22 84 28 L90 92 Q60 98 30 92 Z" fill="#EFE8D8" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="40" y="46" width="40" height="26" rx="4" fill="#1E3A8A" />
          <rect x="46" y="54" width="28" height="3" rx="1.5" fill="#FFFFFF" fillOpacity="0.9" />
          <rect x="50" y="61" width="20" height="3" rx="1.5" fill="#93C5FD" />
          <line x1="36" y1="31" x2="84" y2="31" stroke="#B45309" strokeWidth="2" strokeDasharray="3 3" />
        </svg>
      );
    case 'mixer':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="120" fill="#F1F5F9" />
          <rect x="44" y="20" width="32" height="34" rx="4" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="40" y="16" width="40" height="6" rx="3" fill="#1E293B" />
          <path d="M34 62 Q34 54 44 54 L76 54 Q86 54 86 62 L90 94 L30 94 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="60" cy="76" r="8" fill="#1E3A8A" />
          <rect x="58" y="70" width="4" height="6" rx="1" fill="#FFFFFF" />
        </svg>
      );
  }
};

export const ProductMedia: React.FC<ProductMediaProps> = ({ product, className = 'w-12 h-12 rounded-xl' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 shrink-0 ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  if (product.vectorKind) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 shrink-0 ${className}`}>
        <VectorProductIllustration kind={product.vectorKind} />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center bg-slate-100 text-slate-400 shrink-0 ${className}`}
      aria-label={product.name}
    >
      <Package className="w-5 h-5" />
    </div>
  );
};
