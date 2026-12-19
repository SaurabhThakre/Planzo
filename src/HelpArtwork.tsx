import { useId } from 'react';

// Vectors supplied in the Planzo Help asset pack.
const iconShapes = {
  'arrow-left': <>
    <path d="M21 12H4m6-6-6 6 6 6"/>
  </>,
  'arrow-right': <>
    <path d="M3 12h17m-6-6 6 6-6 6"/>
  </>,
  'calendar': <>
    <rect x="3" y="5" width="18" height="16" rx="3"/>
    <path d="M7 3v5m10-5v5M3 10h18"/>
  </>,
  'check': <>
    <path d="m5 12 5 5L20 7"/>
  </>,
  'check-circle': <>
    <circle cx="12" cy="12" r="9"/>
    <path d="m8 12 3 3 5-6"/>
  </>,
  'chevron-right': <>
    <path d="m9 5 7 7-7 7"/>
  </>,
  'clock': <>
    <circle cx="12" cy="12" r="9"/>
    <path d="M12 6v6l4 2"/>
  </>,
  'help': <>
    <circle cx="12" cy="12" r="9"/>
    <path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1.2-1.5 2.5m0 3.5h.01"/>
  </>,
  'link': <>
    <path d="m10 14 4-4m-6 6-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 1 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0)"/>
  </>,
  'lock': <>
    <rect x="5" y="10" width="14" height="11" rx="2"/>
    <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>
  </>,
  'mail': <>
    <rect x="3" y="5" width="18" height="14" rx="2"/>
    <path d="m4 7 8 6 8-6"/>
  </>,
  'map': <>
    <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6zM9 3v15m6-12v15"/>
  </>,
  'plane': <>
    <path d="m21 3-6 18-4-8-8-4 18-6ZM11 13 21 3"/>
  </>,
  'route': <>
    <circle cx="5" cy="18" r="3"/>
    <circle cx="19" cy="6" r="3"/>
    <path d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5"/>
  </>,
  'search': <>
    <circle cx="10" cy="10" r="6"/>
    <path d="m15 15 6 6"/>
  </>,
  'sliders': <>
    <path d="M3 6h18M3 12h18M3 18h18"/>
    <circle cx="8" cy="6" r="2" fill="white"/>
    <circle cx="16" cy="12" r="2" fill="white"/>
    <circle cx="10" cy="18" r="2" fill="white"/>
  </>,
  'users': <>
    <circle cx="9" cy="7" r="3"/>
    <path d="M2 21v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3m1-17a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v3"/>
  </>,
  'wallet': <>
    <rect x="3" y="5" width="18" height="15" rx="3"/>
    <path d="M3 9h18m-5 4h5v4h-5a2 2 0 0 1 0-4z"/>
  </>,
  'wrench': <>
    <path d="M14 7a5 5 0 0 1 6-5l-3 4 2 2 4-3a5 5 0 0 1-6 6L7 21a2.8 2.8 0 0 1-4-4L14 7Z"/>
  </>,
};

export type HelpIconName = keyof typeof iconShapes;

export function HelpIcon({ name }: { name: HelpIconName }) {
  return <span className="icon outline-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable="false">{iconShapes[name]}</svg>
  </span>;
}

const illustrations = {
  'boarding-pass': (id: (name: string) => string) => <>
    <defs>
      <linearGradient id={id("paper")} x2="0.3" y2="1">
        <stop stopColor="#fff"/>
        <stop offset="1" stopColor="#dce7ff"/>
      </linearGradient>
      <linearGradient id={id("deep")} x2="0.5" y2="1">
        <stop stopColor="#647dff"/>
        <stop offset="1" stopColor="#233bea"/>
      </linearGradient>
      <radialGradient id={id("shade")}>
        <stop stopColor="#506fce" stopOpacity=".22"/>
        <stop offset="1" stopColor="#506fce" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="120" cy="144" rx="108" ry="19" fill={`url(#${id("shade")})`}/>
    <g transform="rotate(7 120 83)">
      <rect x="16" y="35" width="208" height="98" rx="13" fill={`url(#${id("paper")})`}/>
      <path d="M29 35h182a13 13 0 0 1 13 13v12H16V48a13 13 0 0 1 13-13" fill={`url(#${id("deep")})`}/>
      <path d="M164 61v70" stroke="#b1c6ef" strokeDasharray="4 4" strokeWidth="2"/>
      <path d="m36 85 37-4 21-15 7 1-12 15 24 6-3 4-25-1-9 18-6 1 3-19-31 2z" fill="#6b8ce5"/>
      <g stroke="#8da4d0" strokeWidth="3" strokeLinecap="round">
        <path d="M113 77h37m-37 10h30m-30 10h35M178 76h30m-30 9h26m-26 9h30"/>
      </g>
    </g>
  </>,
  'cloud': (id: (name: string) => string) => <>
    <defs>
      <linearGradient id={id("paper")} x2="0.3" y2="1">
        <stop stopColor="#fff"/>
        <stop offset="1" stopColor="#dce7ff"/>
      </linearGradient>
      <radialGradient id={id("shade")}>
        <stop stopColor="#506fce" stopOpacity=".22"/>
        <stop offset="1" stopColor="#506fce" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="120" cy="129" rx="103" ry="26" fill={`url(#${id("shade")})`}/>
    <path d="M40 118a26 26 0 0 1 0-51 35 35 0 0 1 44-29 48 48 0 0 1 91 16 33 33 0 0 1 28 64Z" fill={`url(#${id("paper")})`}/>
  </>,
  'compass': (id: (name: string) => string) => <>
    <defs>
      <linearGradient id={id("green")} x1="0" y1="0" x2="0.8" y2="1">
        <stop stopColor="#e7ff9b"/>
        <stop offset="0.5" stopColor="#a8e768"/>
        <stop offset="1" stopColor="#4db97d"/>
      </linearGradient>
      <linearGradient id={id("paper")} x2="0.3" y2="1">
        <stop stopColor="#fff"/>
        <stop offset="1" stopColor="#dce7ff"/>
      </linearGradient>
      <linearGradient id={id("deep")} x2="0.5" y2="1">
        <stop stopColor="#647dff"/>
        <stop offset="1" stopColor="#233bea"/>
      </linearGradient>
      <radialGradient id={id("shade")}>
        <stop stopColor="#506fce" stopOpacity=".22"/>
        <stop offset="1" stopColor="#506fce" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="121" cy="150" rx="80" ry="17" fill={`url(#${id("shade")})`}/>
    <circle cx="120" cy="83" r="66" fill={`url(#${id("deep")})`}/>
    <circle cx="120" cy="79" r="55" fill={`url(#${id("paper")})`} stroke="#c2d3fb" strokeWidth="3"/>
    <g stroke="#7b95c6" strokeWidth="3" strokeLinecap="round">
      <path d="M120 32v8m0 80v8M73 79h8m78 0h8"/>
    </g>
    <g transform="rotate(36 120 79)">
      <path d="m120 39 12 40-12 40-12-40z" fill="#96afdb"/>
      <path d="m120 39 12 40h-24z" fill={`url(#${id("green")})`}/>
      <circle cx="120" cy="79" r="5" fill="#fff"/>
    </g>
  </>,
  'envelope': (id: (name: string) => string) => <>
    <defs>
      <linearGradient id={id("blue")} x1="0" y1="0" x2="0.9" y2="1">
        <stop stopColor="#a0e9ff"/>
        <stop offset="0.45" stopColor="#408af1"/>
        <stop offset="1" stopColor="#2443ce"/>
      </linearGradient>
      <linearGradient id={id("green")} x1="0" y1="0" x2="0.8" y2="1">
        <stop stopColor="#e7ff9b"/>
        <stop offset="0.5" stopColor="#a8e768"/>
        <stop offset="1" stopColor="#4db97d"/>
      </linearGradient>
      <linearGradient id={id("paper")} x2="0.3" y2="1">
        <stop stopColor="#fff"/>
        <stop offset="1" stopColor="#dce7ff"/>
      </linearGradient>
      <radialGradient id={id("shade")}>
        <stop stopColor="#506fce" stopOpacity=".22"/>
        <stop offset="1" stopColor="#506fce" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="120" cy="145" rx="105" ry="18" fill={`url(#${id("shade")})`}/>
    <rect x="21" y="48" width="198" height="94" rx="16" fill={`url(#${id("blue")})`}/>
    <path d="m26 59 94 59 94-59" fill="none" stroke="#315ecf" strokeWidth="7" strokeLinejoin="round"/>
    <path d="m26 59 94 52 94-52" fill={`url(#${id("paper")})`}/>
    <circle cx="184" cy="49" r="30" fill={`url(#${id("green")})`}/>
    <path d="m170 49 10 10 17-21" fill="none" stroke="#21554f" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
  </>,
  'folded-map': (id: (name: string) => string) => <>
    <defs>
      <linearGradient id={id("green")} x1="0" y1="0" x2="0.8" y2="1">
        <stop stopColor="#e7ff9b"/>
        <stop offset="0.5" stopColor="#a8e768"/>
        <stop offset="1" stopColor="#4db97d"/>
      </linearGradient>
      <linearGradient id={id("mint")} x2="0.7" y2="1">
        <stop stopColor="#e1ffcb"/>
        <stop offset="1" stopColor="#68d9b5"/>
      </linearGradient>
      <linearGradient id={id("deep")} x2="0.5" y2="1">
        <stop stopColor="#647dff"/>
        <stop offset="1" stopColor="#233bea"/>
      </linearGradient>
      <radialGradient id={id("shade")}>
        <stop stopColor="#506fce" stopOpacity=".22"/>
        <stop offset="1" stopColor="#506fce" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="121" cy="149" rx="110" ry="17" fill={`url(#${id("shade")})`}/>
    <g stroke="#fff" strokeWidth="7" strokeLinejoin="round">
      <path d="m22 45 65-23 61 22 70-21v99l-70 23-61-22-65 21z" fill={`url(#${id("mint")})`}/>
      <path d="m87 22 61 22v101l-61-22z" fill={`url(#${id("green")})`}/>
    </g>
    <path d="M46 107c22-34 45-10 64-21s27 8 48-15 20-9 31-28" stroke="white" strokeWidth="4" strokeLinecap="round" strokeDasharray="7 8" fill="none"/>
    <path d="M199 42c0 10-15 26-15 26s-15-16-15-26a15 15 0 1 1 30 0z" fill={`url(#${id("deep")})`}/>
    <circle cx="184" cy="42" r="5" fill="white"/>
  </>,
  'globe': (id: (name: string) => string) => <>
    <defs>
      <linearGradient id={id("blue")} x1="0" y1="0" x2="0.9" y2="1">
        <stop stopColor="#a0e9ff"/>
        <stop offset="0.45" stopColor="#408af1"/>
        <stop offset="1" stopColor="#2443ce"/>
      </linearGradient>
      <linearGradient id={id("green")} x1="0" y1="0" x2="0.8" y2="1">
        <stop stopColor="#e7ff9b"/>
        <stop offset="0.5" stopColor="#a8e768"/>
        <stop offset="1" stopColor="#4db97d"/>
      </linearGradient>
      <radialGradient id={id("shade")}>
        <stop stopColor="#506fce" stopOpacity=".22"/>
        <stop offset="1" stopColor="#506fce" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="121" cy="161" rx="88" ry="14" fill={`url(#${id("shade")})`}/>
    <circle cx="120" cy="84" r="74" fill={`url(#${id("blue")})`}/>
    <clipPath id={id("earth")}>
      <circle cx="120" cy="84" r="74"/>
    </clipPath>
    <g clipPath={`url(#${id("earth")})`} fill={`url(#${id("green")})`} stroke="#91d58a" strokeWidth="1">
      <path d="M83 15Q111 0 145 10l20 13 19 4 12 17-17 12-13-5-9 16-15-1-11 18-14-13-9-20-22-3-12-13z"/>
      <path d="M75 62q17-12 28-2l13 19-13 11-1 23-15 21-10-18-7-19-11-12zM153 98l11 6 4 17 17 2 11 17-18 11-26-7-6-13zM55 32l12-10 14 5-2 17-13 9z"/>
    </g>
    <path d="M58 111Q90 80 150 76" fill="none" stroke="white" strokeWidth="2.7" strokeDasharray="7 5"/>
    <path d="M165 62c0 9-13 23-13 23s-13-14-13-23a13 13 0 0 1 26 0" fill={`url(#${id("green")})`}/>
    <circle cx="152" cy="62" r="4.8" fill="#193065"/>
  </>,
  'payments': (id: (name: string) => string) => <>
    <defs>
      <linearGradient id={id("green")} x1="0" y1="0" x2="0.8" y2="1">
        <stop stopColor="#e7ff9b"/>
        <stop offset="0.5" stopColor="#a8e768"/>
        <stop offset="1" stopColor="#4db97d"/>
      </linearGradient>
      <linearGradient id={id("paper")} x2="0.3" y2="1">
        <stop stopColor="#fff"/>
        <stop offset="1" stopColor="#dce7ff"/>
      </linearGradient>
      <linearGradient id={id("deep")} x2="0.5" y2="1">
        <stop stopColor="#647dff"/>
        <stop offset="1" stopColor="#233bea"/>
      </linearGradient>
      <radialGradient id={id("shade")}>
        <stop stopColor="#506fce" stopOpacity=".22"/>
        <stop offset="1" stopColor="#506fce" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="120" cy="151" rx="105" ry="18" fill={`url(#${id("shade")})`}/>
    <rect x="28" y="47" width="181" height="98" rx="18" fill={`url(#${id("deep")})`}/>
    <rect x="28" y="54" width="181" height="22" rx="5" fill="#8ba6ff"/>
    <rect x="143" y="88" width="75" height="31" rx="13" fill={`url(#${id("paper")})`}/>
    <circle cx="157" cy="103" r="4" fill="#3c50d8"/>
    <g fill={`url(#${id("green")})`} stroke="#75b968" strokeWidth="1.5">
      <ellipse cx="74" cy="123" rx="32" ry="11"/>
      <rect x="42" y="106" width="64" height="16"/>
      <ellipse cx="74" cy="106" rx="32" ry="11"/>
      <rect x="42" y="90" width="64" height="16"/>
      <ellipse cx="74" cy="90" rx="32" ry="11"/>
    </g>
  </>,
  'privacy-lock': (id: (name: string) => string) => <>
    <defs>
      <linearGradient id={id("green")} x1="0" y1="0" x2="0.8" y2="1">
        <stop stopColor="#e7ff9b"/>
        <stop offset="0.5" stopColor="#a8e768"/>
        <stop offset="1" stopColor="#4db97d"/>
      </linearGradient>
      <linearGradient id={id("deep")} x2="0.5" y2="1">
        <stop stopColor="#647dff"/>
        <stop offset="1" stopColor="#233bea"/>
      </linearGradient>
      <radialGradient id={id("shade")}>
        <stop stopColor="#506fce" stopOpacity=".22"/>
        <stop offset="1" stopColor="#506fce" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="120" cy="151" rx="91" ry="17" fill={`url(#${id("shade")})`}/>
    <path d="M78 74V49a42 42 0 0 1 84 0v25" stroke="#6f91da" strokeWidth="16" fill="none"/>
    <rect x="51" y="70" width="138" height="80" rx="19" fill={`url(#${id("deep")})`}/>
    <circle cx="120" cy="102" r="13" fill={`url(#${id("green")})`}/>
    <rect x="115" y="103" width="10" height="23" rx="5" fill="#beee77"/>
  </>,
  'suitcase': (id: (name: string) => string) => <>
    <defs>
      <linearGradient id={id("blue")} x1="0" y1="0" x2="0.9" y2="1">
        <stop stopColor="#a0e9ff"/>
        <stop offset="0.45" stopColor="#408af1"/>
        <stop offset="1" stopColor="#2443ce"/>
      </linearGradient>
      <linearGradient id={id("green")} x1="0" y1="0" x2="0.8" y2="1">
        <stop stopColor="#e7ff9b"/>
        <stop offset="0.5" stopColor="#a8e768"/>
        <stop offset="1" stopColor="#4db97d"/>
      </linearGradient>
      <linearGradient id={id("paper")} x2="0.3" y2="1">
        <stop stopColor="#fff"/>
        <stop offset="1" stopColor="#dce7ff"/>
      </linearGradient>
      <radialGradient id={id("shade")}>
        <stop stopColor="#506fce" stopOpacity=".22"/>
        <stop offset="1" stopColor="#506fce" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="120" cy="150" rx="90" ry="16" fill={`url(#${id("shade")})`}/>
    <path d="M94 37V23q0-7 8-7h36q8 0 8 7v14" stroke="#5271bf" strokeWidth="9" fill="none"/>
    <rect x="47" y="36" width="146" height="111" rx="18" fill={`url(#${id("blue")})`}/>
    <rect x="66" y="37" width="13" height="109" rx="5" fill={`url(#${id("green")})`}/>
    <rect x="160" y="37" width="13" height="109" rx="5" fill={`url(#${id("green")})`}/>
    <rect x="99" y="63" width="43" height="35" rx="6" fill={`url(#${id("paper")})`} transform="rotate(-8 120 80)"/>
    <path d="m107 81 10 7 17-17" stroke="#465fee" strokeWidth="4" fill="none" strokeLinecap="round"/>
  </>,
  'troubleshooting': (id: (name: string) => string) => <>
    <defs>
      <linearGradient id={id("paper")} x2="0.3" y2="1">
        <stop stopColor="#fff"/>
        <stop offset="1" stopColor="#dce7ff"/>
      </linearGradient>
      <linearGradient id={id("deep")} x2="0.5" y2="1">
        <stop stopColor="#647dff"/>
        <stop offset="1" stopColor="#233bea"/>
      </linearGradient>
      <radialGradient id={id("shade")}>
        <stop stopColor="#506fce" stopOpacity=".22"/>
        <stop offset="1" stopColor="#506fce" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="120" cy="152" rx="87" ry="15" fill={`url(#${id("shade")})`}/>
    <path d="m148 106 51 44" stroke="#2544c7" strokeWidth="19" strokeLinecap="round"/>
    <circle cx="101" cy="66" r="49" fill={`url(#${id("deep")})`}/>
    <circle cx="101" cy="66" r="39" fill={`url(#${id("paper")})`}/>
    <path d="M87 53c0-20 33-22 33-2 0 12-19 14-19 25" fill="none" stroke="#3e56e9" strokeWidth="8" strokeLinecap="round"/>
    <circle cx="101" cy="91" r="5" fill="#3e56e9"/>
  </>,
};

export type HelpIllustrationName = keyof typeof illustrations;

export function HelpIllustration({ name, className }: { name: HelpIllustrationName; className?: string }) {
  const prefix = useId();
  const id = (shape: string) => prefix + '-' + shape;
  return <svg className={className} data-help-art={name} viewBox="0 0 240 180" fill="none" aria-hidden="true" focusable="false">{illustrations[name](id)}</svg>;
}
