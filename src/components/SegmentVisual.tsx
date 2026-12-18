import type { SegmentVisualType } from '../types/stock';

interface SegmentVisualProps {
  type: SegmentVisualType;
  color: string;
}

/**
 * Crisp bespoke editorial miniature product/service artwork for each revenue segment card.
 */
export function SegmentVisual({ type, color }: SegmentVisualProps) {
  return (
    <div
      className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/70"
      style={{
        background: `linear-gradient(145deg, ${color}18 0%, #f8fafc 65%, ${color}0C 100%)`,
      }}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="h-10 w-10"
        aria-hidden="true"
      >
        {type === 'ai-gpu' && (
          <>
            <rect x="8" y="10" width="32" height="28" rx="6" fill="#0F172A" />
            <rect x="14" y="16" width="20" height="16" rx="3" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.8" />
            <rect x="19" y="21" width="10" height="6" rx="1.5" fill={color} />
            <path d="M14 6v4M24 6v4M34 6v4M14 38v4M24 38v4M34 38v4M4 18h4M4 30h4M40 18h4M40 30h4" stroke={color} strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {type === 'gaming-gpu' && (
          <>
            <rect x="6" y="14" width="36" height="20" rx="5" fill="#1E293B" />
            <circle cx="17" cy="24" r="6" stroke={color} strokeWidth="2" />
            <circle cx="17" cy="24" r="2" fill={color} />
            <circle cx="31" cy="24" r="6" stroke={color} strokeWidth="2" />
            <circle cx="31" cy="24" r="2" fill={color} />
          </>
        )}
        {(type === 'viz-chip' || type === 'auto-chip') && (
          <>
            <polygon points="24,8 39,16.5 39,31.5 24,40 9,31.5 9,16.5" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2" />
            <path d="M24 8v16m0 0l15 7.5M24 24L9 31.5" stroke={color} strokeWidth="1.6" />
            <circle cx="24" cy="24" r="3.5" fill={color} />
          </>
        )}
        {type === 'iphone' && (
          <>
            <rect x="14" y="6" width="20" height="36" rx="5" fill="#1E293B" />
            <rect x="16" y="9" width="16" height="30" rx="3.2" fill="#F8FAFC" />
            <rect x="20.5" y="11" width="7" height="2" rx="1" fill="#0F172A" />
            <circle cx="24" cy="24" r="5" fill={color} fillOpacity="0.18" />
            <circle cx="24" cy="24" r="2.2" fill={color} />
          </>
        )}
        {type === 'services' && (
          <>
            <rect x="8" y="8" width="14" height="14" rx="4" fill={color} />
            <rect x="26" y="8" width="14" height="14" rx="4" fill="#38BDF8" fillOpacity="0.25" stroke={color} strokeWidth="1.8" />
            <rect x="8" y="26" width="14" height="14" rx="4" fill="#0F172A" fillOpacity="0.1" stroke="#64748B" strokeWidth="1.5" />
            <rect x="26" y="26" width="14" height="14" rx="4" fill={color} fillOpacity="0.8" />
            <path d="M12.5 15h5M15 12.5v5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
        {type === 'mac' && (
          <>
            <rect x="9" y="10" width="30" height="21" rx="3" fill="#1E293B" />
            <rect x="11.5" y="12.5" width="25" height="16" rx="1.5" fill="#E2E8F0" />
            <path d="M5 34h38l-2 3H7l-2-3z" fill="#64748B" />
            <circle cx="24" cy="20.5" r="3" fill={color} />
          </>
        )}
        {type === 'wearables' && (
          <>
            <rect x="19" y="6" width="10" height="8" rx="2" fill="#94A3B8" />
            <rect x="19" y="34" width="10" height="8" rx="2" fill="#94A3B8" />
            <rect x="14" y="12" width="20" height="24" rx="6" fill="#0F172A" />
            <circle cx="24" cy="24" r="6" stroke={color} strokeWidth="2.5" strokeDasharray="24 8" />
          </>
        )}
        {type === 'ipad' && (
          <>
            <rect x="10" y="7" width="28" height="34" rx="4.5" fill="#334155" />
            <rect x="12.5" y="10" width="23" height="28" rx="2.5" fill="#F8FAFC" />
            <path d="M16 28l5-7 4 4 7-9" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {(type === 'azure-cloud' || type === 'google-cloud' || type === 'aws') && (
          <>
            <path d="M14 34h21a7 7 0 0 0 1.4-13.86A10 10 0 0 0 17 17.5a8 8 0 0 0-3 16.5z" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="2" />
            <rect x="15" y="25" width="18" height="4" rx="2" fill={color} />
            <circle cx="19" cy="27" r="1" fill="#fff" />
            <circle cx="23" cy="27" r="1" fill="#fff" />
          </>
        )}
        {type === 'productivity' && (
          <>
            <rect x="9" y="9" width="30" height="30" rx="6" fill="#fff" stroke={color} strokeWidth="2" />
            <path d="M15 18h18M15 24h12M15 30h15" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="33" cy="24" r="3" fill={color} />
          </>
        )}
        {type === 'windows-gaming' && (
          <>
            <rect x="9" y="9" width="13" height="13" rx="2.5" fill={color} />
            <rect x="26" y="9" width="13" height="13" rx="2.5" fill="#94A3B8" />
            <rect x="9" y="26" width="13" height="13" rx="2.5" fill="#CBD5E1" />
            <rect x="26" y="26" width="13" height="13" rx="2.5" fill={color} fillOpacity="0.55" />
          </>
        )}
        {type === 'google-search' && (
          <>
            <circle cx="22" cy="22" r="11" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2.5" />
            <path d="M30.5 30.5L39 39" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="19" cy="19" r="2.5" fill={color} />
          </>
        )}
        {type === 'youtube' && (
          <>
            <rect x="7" y="12" width="34" height="24" rx="7" fill="#EA4335" />
            <polygon points="21,18.5 31,24 21,29.5" fill="#FFFFFF" />
          </>
        )}
        {type === 'google-network' && (
          <>
            <circle cx="14" cy="24" r="5" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="2" />
            <circle cx="34" cy="14" r="5" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="2" />
            <circle cx="34" cy="34" r="5" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="2" />
            <path d="M18.5 21.8L29.5 16.2M18.5 26.2L29.5 31.8" stroke={color} strokeWidth="2" />
          </>
        )}
        {type === 'ecommerce' && (
          <>
            <path d="M10 15l14-7 14 7v18l-14 7-14-7V15z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2" strokeLinejoin="round" />
            <path d="M10 15l14 7 14-7M24 22v18" stroke={color} strokeWidth="1.8" />
          </>
        )}
        {type === 'ads' && (
          <>
            <rect x="8" y="28" width="7" height="11" rx="2" fill={color} fillOpacity="0.4" />
            <rect x="20" y="20" width="7" height="19" rx="2" fill={color} fillOpacity="0.7" />
            <rect x="32" y="11" width="7" height="28" rx="2" fill={color} />
          </>
        )}
        {type === 'prime' && (
          <>
            <circle cx="24" cy="24" r="14" fill={color} fillOpacity="0.15" stroke={color} strokeWidth="2" />
            <path d="M17 24.5l4.5 4.5 9.5-10" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {type === 'meta-apps' && (
          <>
            <circle cx="17" cy="24" r="8" stroke={color} strokeWidth="2.6" fill={color} fillOpacity="0.14" />
            <circle cx="31" cy="24" r="8" stroke="#38BDF8" strokeWidth="2.6" fill="#38BDF8" fillOpacity="0.14" />
          </>
        )}
        {type === 'reality-labs' && (
          <>
            <rect x="7" y="16" width="34" height="16" rx="7" fill="#0F172A" />
            <rect x="11" y="19.5" width="11" height="9" rx="4" fill={color} fillOpacity="0.7" />
            <rect x="26" y="19.5" width="11" height="9" rx="4" fill="#38BDF8" fillOpacity="0.7" />
          </>
        )}
        {type === 'ev-auto' && (
          <>
            <path d="M9 28l4-9c1-2 3-3 5-3h12c2 0 4 1 5 3l4 9v5H9v-5z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="15.5" cy="33" r="3.5" fill="#0F172A" />
            <circle cx="32.5" cy="33" r="3.5" fill="#0F172A" />
            <path d="M24 20l-2 4h4l-2 4" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {type === 'energy-storage' && (
          <>
            <rect x="11" y="10" width="26" height="30" rx="4" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2" />
            <rect x="19" y="6" width="10" height="4" rx="1.5" fill={color} />
            <path d="M25.5 17l-6 9h5l-2 7 6.5-9.5h-5l1.5-6.5z" fill={color} />
          </>
        )}
        {type === 'tesla-services' && (
          <>
            <rect x="14" y="10" width="16" height="28" rx="4" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2" />
            <path d="M30 18h4a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-1" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <path d="M23 18l-3 6h4l-2 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
    </div>
  );
}
