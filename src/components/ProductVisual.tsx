import { useState } from 'react';
import { IllustrationKey, Occasion } from '../types/marketplace';

interface ProductVisualProps {
  imageUrl: string;
  title: string;
  occasion: Occasion;
  illustrationKey?: IllustrationKey;
  className?: string;
}

function EditorialIllustration({
  occasion,
  illustrationKey,
}: {
  occasion: Occasion;
  illustrationKey?: IllustrationKey;
}) {
  const key = illustrationKey || occasion;

  switch (key) {
    case 'blue-blazer':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <path d="M126 70 L170 54 L200 72 L230 54 L274 70 L294 186 L256 196 L248 134 L244 244 L156 244 L152 134 L144 196 L106 186 Z" fill="#1E2D40" />
          <path d="M170 54 L200 132 L230 54 L214 54 L200 104 L186 54 Z" fill="#FAF7F2" />
          <path d="M170 54 L186 122 L200 132 L176 92 Z" fill="#152130" />
          <path d="M230 54 L214 122 L200 132 L224 92 Z" fill="#152130" />
          <circle cx="200" cy="152" r="3.5" fill="#8C734B" />
          <circle cx="200" cy="176" r="3.5" fill="#8C734B" />
        </svg>
      );

    case 'white-shirt':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <path d="M132 68 L174 52 L200 66 L226 52 L268 68 L292 184 L256 194 L246 132 L242 246 L158 246 L154 132 L144 194 L108 184 Z" fill="#FAF7F2" stroke="#D5C9B6" strokeWidth="1.5" />
          <path d="M174 52 L192 84 L200 66 L208 84 L226 52" fill="#F2ECE1" stroke="#C8BCAA" strokeWidth="1.2" />
          <line x1="200" y1="68" x2="200" y2="246" stroke="#DFD5C5" strokeWidth="1.5" />
          <circle cx="200" cy="102" r="2.5" fill="#C8BCAA" />
          <circle cx="200" cy="134" r="2.5" fill="#C8BCAA" />
          <circle cx="200" cy="166" r="2.5" fill="#C8BCAA" />
        </svg>
      );

    case 'ties':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          {/* Black Silk Tie */}
          <path d="M142 54 L166 54 L162 76 L146 76 Z" fill="#1F2120" />
          <path d="M146 76 L162 76 L174 222 L154 246 L134 222 Z" fill="#2A2D2B" />
          {/* Navy Silk Tie */}
          <path d="M234 54 L258 54 L254 76 L238 76 Z" fill="#1B2B44" />
          <path d="M238 76 L254 76 L266 222 L246 246 L226 222 Z" fill="#233858" />
          <line x1="234" y1="126" x2="258" y2="112" stroke="#FAF7F2" strokeOpacity="0.22" strokeWidth="1.5" />
          <line x1="231" y1="166" x2="261" y2="148" stroke="#FAF7F2" strokeOpacity="0.22" strokeWidth="1.5" />
        </svg>
      );

    case 'duffle-bag':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <rect x="44" y="218" width="312" height="1" fill="#CFC4B2" />
          <path d="M158 92 C158 70 242 70 242 92" fill="none" stroke="#6B533F" strokeWidth="6" strokeLinecap="round" />
          <rect x="88" y="96" width="224" height="122" rx="18" fill="#C2AF92" />
          <rect x="132" y="96" width="12" height="122" fill="#6B533F" />
          <rect x="256" y="96" width="12" height="122" fill="#6B533F" />
          <rect x="182" y="132" width="36" height="16" rx="3" fill="#6B533F" />
        </svg>
      );

    case 'travel-organizers':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <rect x="76" y="84" width="144" height="114" rx="12" fill="#5F7464" />
          <rect x="90" y="98" width="116" height="86" rx="8" fill="#FAF7F2" fillOpacity="0.22" stroke="#FAF7F2" strokeOpacity="0.4" strokeDasharray="4 4" />
          <rect x="234" y="92" width="90" height="72" rx="10" fill="#B5A48B" />
          <rect x="234" y="176" width="90" height="46" rx="10" fill="#2A2D2B" />
          <line x1="250" y1="199" x2="308" y2="199" stroke="#C8B9A6" strokeWidth="2" />
        </svg>
      );

    case 'beach-wear':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          {/* Linen Shirt */}
          <path d="M100 84 L138 72 L156 88 L174 72 L212 84 L224 146 L198 152 L192 122 L190 218 L122 218 L120 122 L114 152 L88 146 Z" fill="#FAF7F2" stroke="#D2C6B4" strokeWidth="1.5" />
          {/* Woven Straw Sun Hat */}
          <ellipse cx="272" cy="178" rx="68" ry="22" fill="#D4BE94" stroke="#B69D6E" strokeWidth="1.5" />
          <path d="M236 172 C238 134 306 134 308 172 Z" fill="#DECAA4" stroke="#B69D6E" strokeWidth="1.5" />
          <path d="M238 164 Q272 170 306 164" fill="none" stroke="#5F7464" strokeWidth="4" />
        </svg>
      );

    case 'winter-wear':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          {/* Knit Sweater */}
          <path d="M92 78 L138 62 L182 62 L228 78 L246 176 L216 184 L208 122 L204 226 L116 226 L112 122 L104 184 L74 176 Z" fill="#3A3D3B" />
          <rect x="136" y="58" width="48" height="14" rx="6" fill="#2A2D2B" />
          {/* Camel Wool Muffler */}
          <rect x="242" y="88" width="54" height="132" rx="6" fill="#B5936B" />
          <rect x="252" y="72" width="76" height="38" rx="8" fill="#C4A47C" />
          <line x1="250" y1="220" x2="250" y2="238" stroke="#9B7A54" strokeWidth="2" />
          <line x1="264" y1="220" x2="264" y2="238" stroke="#9B7A54" strokeWidth="2" />
          <line x1="278" y1="220" x2="278" y2="238" stroke="#9B7A54" strokeWidth="2" />
        </svg>
      );

    case 'boots':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <rect x="52" y="232" width="296" height="1" fill="#CFC4B2" />
          <path d="M120 76 L172 76 L176 172 L226 196 C236 202 238 220 226 224 L116 224 L116 196 Z" fill="#1F2120" />
          <rect x="116" y="220" width="32" height="12" fill="#141514" />
          <path d="M196 92 L244 92 L248 182 L294 202 C304 208 304 224 294 228 L192 228 L192 204 Z" fill="#2A2D2B" />
          <rect x="192" y="222" width="30" height="10" fill="#141514" />
        </svg>
      );

    case 'heels':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <rect x="56" y="232" width="288" height="1" fill="#CFC4B2" />
          {/* Left Stiletto Heel */}
          <path d="M98 134 L124 134 L172 202 L226 218 L220 228 L148 214 L106 164 L106 232 L96 232 Z" fill="#1F2120" />
          <path d="M188 164 L218 164" stroke="#1F2120" strokeWidth="3" />
          {/* Right Stiletto Heel */}
          <path d="M188 122 L214 122 L262 190 L314 206 L308 216 L238 202 L196 152 L196 222 L186 222 Z" fill="#2B2E2C" />
        </svg>
      );

    case 'black-sling':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <path d="M150 132 C150 48 250 48 250 132" fill="none" stroke="#8C734B" strokeWidth="3" strokeDasharray="5 3" />
          <rect x="116" y="128" width="168" height="108" rx="14" fill="#1F2120" />
          <path d="M116 142 Q200 186 284 142 L284 128 L116 128 Z" fill="#2B2E2C" />
          <rect x="188" y="156" width="24" height="16" rx="4" fill="#B59B6D" />
        </svg>
      );

    case 'birthday-decor':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <path d="M64 102 Q200 156 336 102" fill="none" stroke="#8C734B" strokeWidth="2" />
          <circle cx="114" cy="96" r="26" fill="#5F7464" />
          <circle cx="164" cy="112" r="24" fill="#FAF7F2" stroke="#D5C9B6" strokeWidth="1.5" />
          <circle cx="236" cy="112" r="26" fill="#C9A86A" />
          <circle cx="286" cy="96" r="22" fill="#5F7464" fillOpacity="0.75" />
          <polygon points="104,174 126,174 115,202" fill="#C9A86A" />
          <polygon points="148,184 170,184 159,212" fill="#5F7464" />
          <polygon points="192,188 214,188 203,216" fill="#FAF7F2" />
          <polygon points="236,184 258,184 247,212" fill="#5F7464" />
          <polygon points="280,174 302,174 291,202" fill="#C9A86A" />
        </svg>
      );

    case 'bride-decor':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          {/* Floral Hoop */}
          <circle cx="200" cy="142" r="76" fill="none" stroke="#B59B6D" strokeWidth="3" />
          <circle cx="144" cy="92" r="14" fill="#D9A7A7" />
          <circle cx="162" cy="76" r="10" fill="#FAF7F2" />
          <circle cx="132" cy="110" r="10" fill="#5F7464" />
          {/* Satin Sash */}
          <rect x="116" y="198" width="168" height="32" rx="6" fill="#FAF7F2" stroke="#B59B6D" strokeWidth="1.5" />
          <text x="200" y="219" textAnchor="middle" fill="#8C734B" fontSize="13" fontWeight="600" letterSpacing="2">
            BRIDE TO BE
          </text>
        </svg>
      );

    case 'disposable-camera':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <rect x="96" y="92" width="208" height="118" rx="14" fill="#1F2120" />
          <rect x="108" y="102" width="184" height="98" rx="8" fill="#B5653B" />
          <circle cx="200" cy="152" r="28" fill="#1F2120" stroke="#FAF7F2" strokeWidth="2" />
          <circle cx="200" cy="152" r="12" fill="#3A3D3B" />
          <rect x="242" y="112" width="36" height="22" rx="4" fill="#FAF7F2" />
          <rect x="122" y="114" width="24" height="18" rx="3" fill="#1F2120" />
          <rect x="252" y="84" width="22" height="8" rx="2" fill="#5F7464" />
        </svg>
      );

    case 'selfie-stand':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <rect x="196" y="114" width="8" height="110" fill="#1F2120" />
          <line x1="200" y1="216" x2="156" y2="254" stroke="#1F2120" strokeWidth="5" strokeLinecap="round" />
          <line x1="200" y1="216" x2="244" y2="254" stroke="#1F2120" strokeWidth="5" strokeLinecap="round" />
          <line x1="200" y1="216" x2="200" y2="258" stroke="#1F2120" strokeWidth="5" strokeLinecap="round" />
          {/* Phone Clamp & Phone */}
          <rect x="166" y="54" width="68" height="44" rx="8" fill="#2A2D2B" stroke="#5F7464" strokeWidth="2" />
          <circle cx="182" cy="70" r="4" fill="#FAF7F2" fillOpacity="0.6" />
          <circle cx="200" cy="176" r="10" fill="#5F7464" />
        </svg>
      );

    case 'studio-lighting':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          {/* LED Softbox */}
          <rect x="108" y="66" width="128" height="96" rx="10" fill="#1F2120" />
          <rect x="120" y="78" width="104" height="72" rx="6" fill="#FAF7F2" />
          <line x1="172" y1="162" x2="172" y2="248" stroke="#1F2120" strokeWidth="5" />
          <line x1="172" y1="224" x2="136" y2="254" stroke="#1F2120" strokeWidth="4" />
          <line x1="172" y1="224" x2="208" y2="254" stroke="#1F2120" strokeWidth="4" />
          {/* Collapsible Gold/White Reflector */}
          <ellipse cx="288" cy="158" rx="46" ry="66" fill="#D5B87B" stroke="#1F2120" strokeWidth="3" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#ECE4D6" />
          <rect x="96" y="72" width="208" height="156" rx="14" fill="#FAF7F2" stroke="#D5C9B6" strokeWidth="1.5" />
          <circle cx="200" cy="140" r="36" fill="#5F7464" fillOpacity="0.18" stroke="#5F7464" strokeWidth="1.5" />
          <rect x="150" y="194" width="100" height="6" rx="3" fill="#CFC4B2" />
        </svg>
      );
  }
}

export function ProductVisual({
  imageUrl,
  title,
  occasion,
  illustrationKey,
  className = '',
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (!imageUrl || failed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#ECE4D6] ${className}`}>
        <EditorialIllustration occasion={occasion} illustrationKey={illustrationKey} />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] tracking-wide text-[#5C605B]">
          <span>{occasion}</span>
          <span>Studio Edition</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full ${
        occasion === 'Party' ||
        occasion === 'Photoshoot & Content Creation' ||
        occasion === 'Fitness & Sports'
          ? 'object-contain bg-[#F2EDE4]'
          : 'object-cover'
      } ${className}`}
    />
  );
}
