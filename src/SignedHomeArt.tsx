import { useId } from 'react';

// The vector illustrations from the signed-in dashboard design package.
const homeArt = {
  collage: {
    viewBox: "0 0 360 190",
    shapes: (id: (shape: string) => string) => <>
      <defs>
        <linearGradient id={id("bgSky")} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#EEF4FF"/>
          <stop offset="1" stopColor="#E1EBFF"/>
        </linearGradient>
        <linearGradient id={id("globeBlue")} x1="0" y1="0" x2="0.9" y2="1">
          <stop stopColor="#A0E9FF"/>
          <stop offset="0.45" stopColor="#408AF1"/>
          <stop offset="1" stopColor="#2443CE"/>
        </linearGradient>
        <linearGradient id={id("landGreen")} x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor="#E7FF9B"/>
          <stop offset="0.5" stopColor="#A8E768"/>
          <stop offset="1" stopColor="#4DB97D"/>
        </linearGradient>
        <linearGradient id={id("paper")} x1="0" y1="0" x2="0.3" y2="1">
          <stop stopColor="#FFFFFF"/>
          <stop offset="1" stopColor="#DCE7FF"/>
        </linearGradient>
        <linearGradient id={id("mintMap")} x1="0" y1="0" x2="0.7" y2="1">
          <stop stopColor="#E1FFCB"/>
          <stop offset="1" stopColor="#68D9B5"/>
        </linearGradient>
        <linearGradient id={id("cobaltDeep")} x1="0" y1="0" x2="0.5" y2="1">
          <stop stopColor="#647DFF"/>
          <stop offset="1" stopColor="#233BEA"/>
        </linearGradient>
        <radialGradient id={id("softShade")}>
          <stop stopColor="#4263C9" stopOpacity="0.2"/>
          <stop offset="1" stopColor="#4263C9" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect width="360" height="190" rx="18" fill={`url(#${id("bgSky")})`}/>
      <circle cx="285" cy="36" r="56" fill="#FFFFFF" fillOpacity="0.55"/>
      <path d="M44 74a15 15 0 0 1 0-29 20 20 0 0 1 25-17 27 27 0 0 1 52 9 19 19 0 0 1 16 37Z" fill={`url(#${id("paper")})`} opacity="0.9" className="home-cloud-back"/>
      <ellipse cx="242" cy="166" rx="74" ry="12" fill={`url(#${id("softShade")})`}/>
      <circle cx="242" cy="96" r="64" fill={`url(#${id("globeBlue")})`}/>
      <clipPath id={id("globeClip")}>
        <circle cx="242" cy="96" r="64"/>
      </clipPath>
      <g clipPath={`url(#${id("globeClip")})`} fill={`url(#${id("landGreen")})`} stroke="#91D58A" strokeWidth="1">
        <path d="M210 36q24-13 54-4l17 11 16 4 10 14-15 11-11-5-8 14-13-1-9 16-12-11-8-18-19-2-10-11z"/>
        <path d="M203 77q15-10 24-2l11 17-11 9-1 20-13 18-9-15-6-17-9-10zM270 108l10 5 3 15 15 2 9 14-15 10-23-6-5-11z"/>
      </g>
      <path d="M188 119q28-27 80-31" stroke="#FFFFFF" strokeWidth="2.4" strokeDasharray="6 5" strokeLinecap="round" className="home-flight-dash"/>
      <path d="M281 74c0 8-11 20-11 20s-11-12-11-20a11 11 0 0 1 22 0" fill="#D4F568" stroke="#1F3478" strokeWidth="1.5"/>
      <circle cx="270" cy="74" r="4" fill="#1F3478"/>
      <ellipse cx="132" cy="166" rx="88" ry="13" fill={`url(#${id("softShade")})`}/>
      <g stroke="#FFFFFF" strokeWidth="5.5" strokeLinejoin="round">
        <path d="m52 84 52-18 48 17 56-16v78l-56 18-48-17-52 16z" fill={`url(#${id("mintMap")})`}/>
        <path d="m104 66 48 17v80l-48-17z" fill={`url(#${id("landGreen")})`}/>
      </g>
      <path d="M72 132c18-26 36-8 51-17s21 7 38-12 16-7 25-22" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeDasharray="5 6" className="home-flight-dash"/>
      <path d="M196 81c0 8-12 20-12 20s-12-12-12-20a12 12 0 1 1 24 0z" fill={`url(#${id("cobaltDeep")})`}/>
      <circle cx="184" cy="81" r="4" fill="#FFFFFF"/>
      <g transform="translate(242 110) rotate(8)" className="home-pass">
        <rect width="94" height="48" rx="9" fill={`url(#${id("paper")})`} stroke="#D4E0FC" strokeWidth="1.5"/>
        <path d="M0 9a9 9 0 0 1 9-9h76a9 9 0 0 1 9 9v6H0z" fill={`url(#${id("cobaltDeep")})`}/>
        <path d="M68 18v27" stroke="#B1C6EF" strokeDasharray="3 3" strokeWidth="1.5"/>
        <path d="m14 29 14-2 8-6h3l-5 6 10 3-1 2-10-1-4 7h-3l1-7-13 1z" fill="#4666FF"/>
        <path d="M44 25h17M44 31h14M44 37h16" stroke="#8DA4D0" strokeWidth="2.2" strokeLinecap="round"/>
      </g>
      <path d="M262 152a13 13 0 0 1 0-25 18 18 0 0 1 22-14 24 24 0 0 1 45 8 16 16 0 0 1 14 31Z" fill={`url(#${id("paper")})`} className="home-cloud-front"/>
      <g transform="translate(154 34) rotate(-14)" className="home-plane">
        <circle cx="14" cy="14" r="14" fill="#FFFFFF" stroke="#D5E0FB" strokeWidth="1.5"/>
        <path d="M20 8 7 13l5 3 2 5 6-13ZM12 16l8-8" stroke="#3455FF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
    </>,
  },
  archived: {
    viewBox: "0 0 180 140",
    shapes: (id: (shape: string) => string) => <>
      <defs>
        <linearGradient id={id("archBlue")} x1="0" y1="0" x2="0.9" y2="1">
          <stop stopColor="#647DFF"/>
          <stop offset="1" stopColor="#233BEA"/>
        </linearGradient>
        <linearGradient id={id("archPaper")} x1="0" y1="0" x2="0.3" y2="1">
          <stop stopColor="#FFFFFF"/>
          <stop offset="1" stopColor="#DCE7FF"/>
        </linearGradient>
        <linearGradient id={id("archLime")} x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor="#E7FF9B"/>
          <stop offset="1" stopColor="#4DB97D"/>
        </linearGradient>
        <radialGradient id={id("archShade")}>
          <stop stopColor="#506FCE" stopOpacity="0.22"/>
          <stop offset="1" stopColor="#506FCE" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="90" cy="118" rx="66" ry="11" fill={`url(#${id("archShade")})`}/>
      <rect x="42" y="42" width="96" height="68" rx="14" fill={`url(#${id("archPaper")})`} stroke="#C8D7FA" strokeWidth="2"/>
      <rect x="36" y="28" width="108" height="22" rx="8" fill={`url(#${id("archBlue")})`}/>
      <rect x="74" y="64" width="32" height="10" rx="5" fill="#9BB3F5"/>
      <circle cx="132" cy="92" r="20" fill={`url(#${id("archLime")})`} stroke="#FFFFFF" strokeWidth="3"/>
      <path d="m124 92 5.5 5.5 10.5-11" stroke="#183A31" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
    </>,
  },
  deleted: {
    viewBox: "0 0 180 140",
    shapes: (id: (shape: string) => string) => <>
      <defs>
        <linearGradient id={id("delBlue")} x1="0" y1="0" x2="0.9" y2="1">
          <stop stopColor="#A0E9FF"/>
          <stop offset="0.45" stopColor="#408AF1"/>
          <stop offset="1" stopColor="#2443CE"/>
        </linearGradient>
        <linearGradient id={id("delPaper")} x1="0" y1="0" x2="0.3" y2="1">
          <stop stopColor="#FFFFFF"/>
          <stop offset="1" stopColor="#DCE7FF"/>
        </linearGradient>
        <linearGradient id={id("delLime")} x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor="#E7FF9B"/>
          <stop offset="0.5" stopColor="#A8E768"/>
          <stop offset="1" stopColor="#4DB97D"/>
        </linearGradient>
        <radialGradient id={id("delShade")}>
          <stop stopColor="#506FCE" stopOpacity="0.22"/>
          <stop offset="1" stopColor="#506FCE" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="90" cy="119" rx="64" ry="11" fill={`url(#${id("delShade")})`}/>
      <rect x="44" y="34" width="92" height="78" rx="16" fill={`url(#${id("delPaper")})`} stroke="#C8D7FA" strokeWidth="2"/>
      <rect x="38" y="26" width="104" height="18" rx="7" fill={`url(#${id("delBlue")})`}/>
      <path d="M74 26v-5a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v5" stroke="#3455FF" strokeWidth="4" strokeLinecap="round"/>
      <path d="M72 64v26M90 64v26M108 64v26" stroke="#B7C8F2" strokeWidth="4" strokeLinecap="round"/>
      <circle cx="132" cy="96" r="21" fill={`url(#${id("delLime")})`} stroke="#FFFFFF" strokeWidth="3"/>
      <path d="M124 96a8.5 8.5 0 1 0 3-6.4L124 92m0-4v4h4" stroke="#183A31" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
    </>,
  },
};

export function SignedHomeArt({ image, className }: { image: keyof typeof homeArt; className?: string }) {
  const prefix = useId();
  const { viewBox, shapes } = homeArt[image];
  return <svg className={className} viewBox={viewBox} fill="none" aria-hidden="true" focusable="false">{shapes(shape => prefix + '-' + shape)}</svg>;
}
