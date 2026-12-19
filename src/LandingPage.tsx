import {Globe} from "./Globe";
import { useEffect, useId, useRef, useState } from "react";
import "./landing.css";

type LandingProps = {
  onCreate: () => void;
  onJoin: () => void;
  onSignIn: () => void;
  onWalkthrough: () => void;
};

const drawings = {
  plane: "M21 3 3 10l7 3 3 8 8-18Z M10 13 21 3",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  play: "M9 7v10l8-5Z M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  lock: "M7 10V7a5 5 0 0 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM12 14v3",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  cafe: "M3 9h14v5a7 7 0 0 1-14 0ZM17 10h2a3 3 0 0 1 0 6h-2M6 3v2m4-3v3m4-2v2",
  fort: "M3 21V5h4v4h3V5h4v4h3V5h4v16H3Zm6 0v-5a3 3 0 0 1 6 0v5",
  magic: "M10 3Q10 12 2 13q8 0 8 9 1-9 9-9-8-1-9-10ZM19 2v6m-3-3h6",
  check: "m5 12 5 5L20 7",
  wallet: "M20 9V7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15v-6M22 11h-5a2 2 0 0 0 0 4h5z",
};

export function Glyph({ name }: { name: keyof typeof drawings }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={drawings[name]} /></svg>;
}

const days = [
  { place: "Fontainhas", label: "Cafés & colourful lanes", icon: "cafe", x: 74, y: 63 },
  { place: "Fort Aguada", label: "A walk by the lighthouse", icon: "fort", x: 39, y: 49 },
  { place: "Anjuna Beach", label: "Sunset by the sea", icon: "sun", x: 48, y: 19 },
] as const;

function CoastMap({active,setActive,playing}:{active:number;setActive:(day:number)=>void;playing:boolean}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  const day = days[active];
  const route = "M444 315C404 330 404 274 371 254S330 177 294 209S233 264 234 245C234 199 329 179 288 95";
  const shore = "M294 -10C303 56 239 63 246 110S197 181 204 217Q208 241 178 249Q188 276 229 265C272 259 267 221 322 237S414 298 502 254L624 204V243C531 278 463 330 383 301S287 306 268 328Q250 344 278 367C323 402 295 452 243 520H630V-10Z";
  return <section className={"pz-atlas map-day-"+active+(playing?"":" map-held")} aria-label="Interactive sample trip to Goa">
    <svg className="pz-art" viewBox="0 0 600 500" aria-hidden="true">
      <defs>
        <linearGradient id={id+"ocean"} x2="1" y2="1">
          <stop stopColor="#9dcfff"/><stop offset=".65" stopColor="#9fe8ef"/><stop offset="1" stopColor="#baf4e7"/>
        </linearGradient>
        <pattern id={id+"blocks"} width="100" height="84" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)">
          <rect width="100" height="84" fill="#faf7e8"/>
          <path d="M0 0H100M0 42H100M0 0V84M59 0V42M32 42V84M82 42V84" stroke="white" strokeWidth="6"/>
          <path d="M6 8h28v11H6zM39 8h13v25H39zM66 23h24v11H66zM39 51h19v23H39zM63 51h12v9H63z" fill="#eae6d4"/>
          <rect x="6" y="50" width="18" height="24" rx="4" fill="#d3edbb"/>
        </pattern>
        <clipPath id={id+"land"}><path d={shore}/></clipPath>
        <g id={id+"palm"}>
          <path d="M1 36Q-5 18 1 0" fill="none" stroke="#975e40" strokeWidth="4"/>
          <path fill="#16866e" d="M0 2Q-26-6-22 14Q-10 6 0 6Q-16 14-8 23L2 6Q8 10 13 21Q21 8 4 3L23 7Q17-9 2 0Q3-14-13-12Z"/>
        </g>
        <g id={id+"house"}>
          <path fill="#dba167" opacity=".32" d="m0 34 18 10h37l-10-12Z"/>
          <path fill="#ffae46" d="M0 10h42v25H0Z"/><path fill="#f3784f" d="M28 10h14v25H28Z"/>
          <path fill="#bf4b3d" d="M-4 11 5 0h30l11 11Z"/><path d="M3 30V18h6v12m5 5V17h8v18m10-6V18h6v11" stroke="#fff" strokeWidth="2" fill="#205477"/>
        </g>
      </defs>
      <path fill={"url(#"+id+"ocean)"} d="M0 0H600V500H0Z"/>
      <path d={shore} stroke="#e0fffc" strokeWidth="46" opacity=".48"/>
      <path d={shore} fill={"url(#"+id+"blocks)"} stroke="#fff" strokeWidth="13"/>
      <g clipPath={"url(#"+id+"land)"}>
        <path d="M333-10Q355 36 400 62T449 195L504 218 604 154V-10ZM271 411Q341 328 359 414T500 524H200Z" fill="#c3e6ab"/>
        <path d="M309-10Q318 76 273 109T230 260M374-30Q311 125 404 240M602 126Q470 92 402 166T208 211M323 217Q474 257 598 184M265 357Q464 320 618 374M319 443 499 285" fill="none" stroke="white" strokeWidth="10"/>
        <path d="M309-10Q318 76 273 109T230 260M374-30Q311 125 404 240M602 126Q470 92 402 166T208 211M265 357Q464 320 618 374" fill="none" stroke="#ffe0a0" strokeWidth="4"/>
        <path d={shore} fill="none" stroke="#ffe3a6" strokeWidth="15"/>
      </g>
      {Array.from({length: 18}, (_,i) => <path key={i} d={"M"+(12+(i*73)%160)+" "+(28+i*26)+"q6 6 12 0t12 0"} fill="none" stroke="#fff" opacity=".72" strokeWidth="2.5" strokeLinecap="round"/>)}
      <g transform="translate(89 224) rotate(-10)"><ellipse cy="18" rx="26" ry="5" fill="#4cb2c9" opacity=".5"/><path d="M-23 7h46L14 17h-27Z" fill="#ff7656"/><path d="M-2 3v-38L-21 3Z" fill="white"/><path d="M2 3v-30L19 3Z" fill="#fff5bf"/></g>
      <use href={"#"+id+"palm"} transform="translate(245 55) rotate(-18)"/>
      <use href={"#"+id+"palm"} transform="translate(281 46) rotate(12) scale(.7)"/>
      <use href={"#"+id+"house"} transform="translate(489 307) scale(.86)"/>
      <use href={"#"+id+"house"} transform="translate(525 296) scale(.74)"/>
      <use href={"#"+id+"palm"} transform="translate(565 308) rotate(8) scale(.78)"/>
      <g transform="translate(190 194)"><ellipse cy="51" rx="23" ry="6" fill="#67ac87"/><path d="M-10 50 -6 9H6L11 50Z" fill="white"/><path d="M-8 25H8L9 36H-9ZM-10 10V0L0-8 10 0V10Z" fill="#fa6c57"/><path d="M-6 2H6V8H-6Z" fill="#17315b"/></g>
      <text x="480" y="88" fill="#5e7953" fontSize="21" fontWeight="700" letterSpacing="6" transform="rotate(-12 480 88)">GOA</text>
      <path id={id+"track"} d={route} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round"/>
      <path d={route} fill="none" strokeLinecap="round" className="pz-route" stroke="#3455ff" strokeWidth="6" strokeDasharray="9 10"/>
      <path d={route} pathLength="100" className="pz-progress" fill="none" strokeLinecap="round" strokeWidth="6" stroke="#3455ff" strokeDasharray="100 100" strokeDashoffset={[100,40,0][active]}/>
      <circle cx={day.x*6} cy={day.y*5} r="10" stroke="white" strokeWidth="4" fill="#3455ff" className="pz-dot"/>
    </svg>
    <div className="pz-stamp"><Glyph name="plane"/> Goa · 3 days</div>
    {days.map((item,i) => <button key={item.place} className="pz-pin" style={{left:item.x+"%",top:item.y+"%"}} aria-label={"Day "+(i+1)+", "+item.place} aria-pressed={active===i} onClick={()=>setActive(i)}><span><Glyph name={item.icon}/></span></button>)}
    <div className="pz-ticket">
      <div key={active} aria-live={playing?"off":"polite"}><small>Sample trip · Day {active+1}</small><strong>{day.place}</strong><span>{day.label}</span></div>
      <div className="pz-switch">{days.map((item,i)=><button key={item.place} aria-label={"Show day "+(i+1)} aria-pressed={active===i} onClick={()=>setActive(i)}>{i+1}</button>)}</div>
    </div>
  </section>;
}

const travellers = [
  {name:"Maya", wants:["Beaches","Relaxed pace"], icon:"sun", day:2},
  {name:"Arjun", wants:["Local food","Culture"], icon:"cafe", day:0},
  {name:"Priya", wants:["Nature","Adventure"], icon:"fort", day:1},
] as const;

const steps = [
  ["Invite your people","Create a trip and share one invite."],
  ["Set preferences","Add dates, a budget and must-dos privately."],
  ["Agree on a plan","Review each day and give your own yes or no."],
  ["Book, go & split","Track bookings, split costs and settle up."],
] as const;

const schedule = [
  ["09:30","Breakfast at a local café","11:00","Walk the colourful lanes","16:00","Explore Panaji’s riverfront"],
  ["08:30","Head to Fort Aguada","10:00","Walk the lighthouse trail","13:00","Lunch in Candolim"],
  ["10:00","Slow brunch in Anjuna","15:00","Explore beachside cafés","17:30","Sunset on the beach"],
];

function Artwork({index}:{index:number}){
  return <span className={"zpic pic"+index} aria-hidden="true"/>;
}

export function Logo(){
  return <span className="zbrand">
    <svg aria-hidden="true" viewBox="0 0 48 48" width="40" height="40" fill="none">
      <rect x="1" y="1" width="46" height="46" rx="15" fill="#324DFA"/>
      <g strokeLinecap="round" strokeWidth="3.3">
        <path className="zbranch" pathLength="1" d="M9 17C18 17 16 28 25 28L33 18" stroke="#FFAC97"/>
        <path className="zbranch" pathLength="1" d="M11 35C11 27 17 24 24 24L33 18" stroke="#FFFFFF"/>
        <path className="zbranch" pathLength="1" d="M24 38C23 29 31 29 33 18" stroke="#D4F568"/>
      </g>
      <circle cx="9" cy="17" r="3" fill="#FFAC97"/>
      <circle cx="11" cy="35" r="3" fill="white"/>
      <circle cx="24" cy="38" r="3" fill="#D4F568"/>
      <path d="M33 25Q25 18 25 13.8A8 8 0 0 1 41 13.8Q41 18 33 25" fill="#D4F568" stroke="#324DFA" strokeWidth="1.4"/>
      <circle cx="33" cy="14" r="3.15" fill="#324DFA"/>
    </svg>Planzo</span>;
}

function StepArt({index}:{index:number}){
  const pictures=[
    <g key="invite"><rect x="9" y="14" width="40" height="33" rx="7" fill="#a7b6ff"/><path d="m10 18 19 15 19-15M10 43l13-14m24 14L34 29"/><circle cx="46" cy="40" r="12" fill="#d4f568"/><path d="M41 40h10m-5-5v10"/></g>,
    <g key="prefs"><rect x="12" y="8" width="39" height="48" rx="8" fill="#fff"/><path d="M21 21h21M21 32h21M21 43h21"/><circle cx="28" cy="21" r="4" fill="#ff8066"/><circle cx="38" cy="32" r="4" fill="#bda4ff"/><circle cx="25" cy="43" r="4" fill="#d4f568"/></g>,
    <g key="plan"><path d="m6 15 17-6 18 7 16-6v37l-16 6-18-6-17 6Z" fill="#e8deff"/><path d="M23 9v38m18-31v37"/><path d="M12 35q11-16 29 1" strokeDasharray="3 5"/><circle cx="43" cy="32" r="13" fill="#d4f568"/><path d="m37 32 4 4 8-8"/></g>,
    <g key="pay"><rect x="9" y="15" width="43" height="35" rx="7" fill="#ffb8a4" transform="rotate(-13 30 32)"/><rect x="10" y="20" width="44" height="34" rx="7" fill="#d4f568"/><rect x="34" y="30" width="23" height="14" rx="5" fill="#fff"/><circle cx="42" cy="37" r="2" fill="#172248"/></g>,
  ];
  return <svg aria-hidden="true" width="60" height="60" viewBox="0 0 64 64" fill="none" stroke="#202c58" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">{pictures[index]}</svg>;
}

function Flight(){
  return <svg className="zflight" viewBox="0 0 600 120" fill="none" aria-hidden="true">
    <path d="M6 112C90 -14 228 10 191 61S121 23 262 38 419 117 573 19" stroke="currentColor" strokeWidth="2" strokeDasharray="4 8" strokeLinecap="round"/>
    <g className="zjet"><path d="M-23-3 -17-6 -8-2 -2-2 -11-21 -5-21 9-3 Q27-4 27 0T9 3L-5 21H-11L-2 2H-8L-17 6H-23L-19 0Z" fill="currentColor"/></g>
  </svg>;
}

function SkyJourney({choose,stopped}:{choose:(day:number)=>void;stopped:boolean}){
  return <div className="zsky" role="group" aria-label="Explore three days in Goa">
    <div className="sky-back" aria-hidden="true">
      <span className="wisps wisp-1"/><span className="wisps wisp-2"/>
    </div>
    <div className="sky-world">
      <div className="sky-halo"/>
      <Globe stopped={stopped}/>
      <div className="sky-sun"/>
    </div>
    <div className="sky-trail"><Flight/></div>
    <svg className="sky-path" viewBox="0 0 1000 600" fill="none" aria-hidden="true">
      <path d="M360 332C423 345 450 180 562 235S438 361 544 403Q578 421 657 400" stroke="#114674" opacity=".18" strokeWidth="7"/>
      <path className="sky-thread" d="M360 332C423 345 450 180 562 235S438 361 544 403Q578 421 657 400" strokeWidth="4" stroke="white" strokeDasharray="8 12" strokeLinecap="round"/>
      {[[360,332],[562,235],[657,400]].map(([x,y],i)=>
        <g key={i} transform={"translate("+x+" "+y+")"}>
          <ellipse cy="3" rx="18" ry="6" fill="#102467" opacity=".22"/>
          <ellipse cy="1" rx="12" ry="4" stroke="white" strokeWidth="2"/>
          <g className={"sky-pin pin"+i}>
            <path d="M0 0C-4-7-20-22-20-34a20 20 0 1 1 40 0C20-22 4-7 0 0Z" fill={["#ff815f","#d4f568","#ffbd4b"][i]} stroke="white" strokeWidth="3"/>
            <circle cy="-34" r="7.8" fill="#263b81"/>
          </g>
        </g>)}
    </svg>
    <div className="sky-front" aria-hidden="true"><span className="wisps wisp-3"/><span className="wisps wisp-4"/><span className="wisps wisp-5"/></div>
    {days.map((day,i)=>
      <button className={"sky-stop stop"+i} key={day.place} onClick={()=>choose(i)} aria-label={"Explore day "+(i+1)+" in Goa, "+day.place}>
        <Artwork index={[1,2,0][i]}/>
        <span><strong>{day.place}</strong><small><Glyph name={day.icon}/>Day {i+1}</small></span>
      </button>)}
  </div>;
}


function Story({choose}:{choose:(day:number)=>void}){
  const [focus,setFocus]=useState<number|null>(null);
  return <div className="zscene" aria-label="Example of Planzo combining three private preferences into one Goa itinerary">
    <svg className="zstreams" viewBox="0 0 660 510" fill="none" aria-hidden="true">
      {["M177 110 C260 110 245 255 309 255","M180 255 H310","M177 400 C260 400 245 255 309 255"].map((d,i)=>
        <path key={d} d={d} className={focus===i?"zlit":""} stroke={["#7864ff","#386aff","#ef785b"][i]} strokeWidth="3" strokeDasharray="4 8" strokeLinecap="round"/>)}
      <path d="M310 255H420" stroke="#3455ff" strokeWidth="4" strokeDasharray="5 8"/>
    </svg>
    {travellers.map((p,i)=><button key={p.name} className={"zperson person"+i} onFocus={()=>setFocus(i)} onBlur={()=>setFocus(null)} onMouseEnter={()=>setFocus(i)} onMouseLeave={()=>setFocus(null)} onClick={()=>choose(p.day)} aria-label={p.name+" likes "+p.wants.join(" and ")+". Explore "+days[p.day].place}>
      <span className="zrow"><Artwork index={i+3}/><strong>{p.name}</strong><Glyph name="lock"/></span>
      <span className="zwants"><span><Glyph name={p.icon}/>{p.wants[0]}</span><span>{p.wants[1]}</span></span>
    </button>)}
    <div className="zmessages" aria-hidden="true">
      {travellers.map((t,i)=><div key={t.name} className={"zinput zinput"+i}><Glyph name={t.icon}/></div>)}
      <div className="zoutput"><Glyph name="check"/></div>
    </div>
    <div className="znode"><Glyph name="magic"/><b>Planzo AI</b></div>
    <div className="zresult">
      <div className="zcover"><Artwork index={0}/><span>Goa, India</span><small>3 days · 3 travellers</small></div>
      <div className="ztriphead"><strong>Our group trip</strong><div>{[3,4,5].map(i=><Artwork key={i} index={i}/>)}</div></div>
      {days.map((d,i)=><button key={d.place} className={"zmini "+(focus!==null&&travellers[focus].day===i?"zmatch":"")} onClick={()=>choose(i)}><Artwork index={[1,2,0][i]}/><span><small>Day {i+1}</small>{d.place}</span><Glyph name="arrow"/></button>)}
      <div className="zvote"><Glyph name="check"/> Everyone agreed</div>
    </div>
  </div>;
}

function jump(id:string){
  const target=document.getElementById(id);
  if(!target)return;
  target.focus({preventScroll:true});
  target.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});
}

function tiltFeature(event:React.PointerEvent<HTMLElement>){
  if(event.pointerType!=="mouse")return;
  const card=event.currentTarget;
  const box=card.getBoundingClientRect();
  card.style.setProperty("--rx",(0.5-(event.clientY-box.top)/box.height)*7+"deg");
  card.style.setProperty("--ry",((event.clientX-box.left)/box.width-0.5)*8+"deg");
}
function resetFeature(event:React.PointerEvent<HTMLElement>){
  event.currentTarget.style.removeProperty("--rx");
  event.currentTarget.style.removeProperty("--ry");
}

function useMotionPreference(){
  const [reduced,setReduced]=useState(()=>typeof window!=="undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(()=>{
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>setReduced(media.matches);
    media.addEventListener("change",update);
    return ()=>media.removeEventListener("change",update);
  },[]);
  return reduced;
}

const stopDuration = 1000;
const stops = 5;

function useTripRotation(){
  const section=useRef<HTMLElement>(null);
  const progress=useRef<HTMLSpanElement>(null);
  const touch=useRef<{x:number;y:number}|null>(null);
  const [step,setStep]=useState(0);
  const [playing,setPlaying]=useState(true);
  const [started,setStarted]=useState(false);
  const clock=useRef({step:0,elapsed:0,last:0});
  const view=step<3?0:step-2;
  const day=Math.min(2,step);

  useEffect(()=>{
    const element=section.current;
    if(!element)return;
    if(typeof IntersectionObserver==="undefined"){setStarted(true);return}
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){
        setStarted(true);
        observer.disconnect();
      }
    },{threshold:0.16});
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);

  useEffect(()=>{
    if(!started||!playing)return;
    const timer=clock.current;
    let frame=0;
    function tick(now:number){
      timer.elapsed+=Math.max(0,now-timer.last);
      timer.last=now;
      if(timer.elapsed>=stopDuration){
        const advances=Math.floor(timer.elapsed/stopDuration);
        timer.elapsed%=stopDuration;
        timer.step=(timer.step+advances)%stops;
        setStep(timer.step);
      }
      const fraction=timer.elapsed/stopDuration;
      const amount=timer.step<3?(timer.step+fraction)/3:fraction;
      if(progress.current)progress.current.style.transform="scaleX("+amount+")";
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      if(!document.hidden){
        timer.last=performance.now();
        frame=requestAnimationFrame(tick);
      }
    }
    sync();
    document.addEventListener("visibilitychange",sync);
    return ()=>{
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange",sync);
    };
  },[started,playing]);

  function choose(index:number){
    clock.current.step=index;
    clock.current.elapsed=0;
    clock.current.last=performance.now();
    setStep(index);
    if(progress.current)progress.current.style.transform="scaleX("+(index<3?index/3:0)+")";
  }
  function startSwipe(e:React.TouchEvent){
    const p=e.touches[0];
    touch.current=e.touches.length===1?{x:p.clientX,y:p.clientY}:null;
  }
  function finishSwipe(e:React.TouchEvent){
    const p=touch.current;
    touch.current=null;
    if(!p||e.changedTouches.length!==1)return;
    const dx=e.changedTouches[0].clientX-p.x;
    const dy=e.changedTouches[0].clientY-p.y;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6){
      choose((clock.current.step+(dx<0?1:stops-1))%stops);
    }
  }
  return {section,progress,playing,choose,startSwipe,finishSwipe,day,view,
    toggle:()=>setPlaying(value=>!value)};
}


function ExpenseTotal({active}:{active:boolean}){
  const amount=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const el=amount.current;
    if(!el||!active)return;
    const start=performance.now();
    let id=0;
    function count(now:number){
      const t=Math.min(1,Math.max(0,(now-start)/290));
      const value=Math.round(9000*(1-(1-t)**3));
      if(el)el.textContent="₹"+value.toLocaleString("en-IN");
      if(t<1)id=requestAnimationFrame(count);
    }
    id=requestAnimationFrame(count);
    return ()=>{cancelAnimationFrame(id);el.textContent="₹9,000"};
  },[active]);
  return <p><span aria-hidden="true" ref={amount}>₹9,000</span><span className="zsr">₹9,000</span> total · ₹3,000 each</p>;
}

// Keep the grid in CSS. Only the small circle following the pointer is animated.
export function DotField({stopped,surface=".pz-home, .signup-page"}:{stopped:boolean;surface?:string}){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const field=ref.current;
    const page=field?.closest<HTMLElement>(surface);
    const canvas=field?.querySelector("canvas");
    if(!field || !page || !canvas || stopped || !window.matchMedia("(any-hover: hover)").matches)return;
    const ctx=canvas.getContext("2d");
    if(!ctx)return;

    const step=14, half=step*12, size=half*2;
    const scale=Math.min(2,window.devicePixelRatio||1);
    canvas.width=canvas.height=Math.round(size*scale);
    ctx.scale(canvas.width/size,canvas.height/size);
    let x=0,y=0,tx=0,ty=0,power=0,last=0,frame=0,inside=false;
    const hide=()=>{
      field.classList.remove("is-hovering");
      cancelAnimationFrame(frame);
      frame=power=last=0;
      inside=false;
    };
    const draw=(now:number)=>{
      frame=0;
      const dt=last ? Math.min(now-last,50) : 16;
      last=now;
      const ease=1-Math.exp(-dt/64);
      x+=(tx-x)*ease;
      y+=(ty-y)*ease;
      power+=((inside?1:0)-power)*(1-Math.exp(-dt/(inside?85:120)));
      if(!inside && power<.004){hide();return}

      // Snap the patch origin to the underlying lattice, but move the wave continuously.
      const left=Math.round(x/step)*step-half, top=Math.round(y/step)*step-half;
      field.style.setProperty("--dot-x",(left+half)+"px");
      field.style.setProperty("--dot-y",(top+half)+"px");
      canvas.style.transform="translate("+left+"px,"+top+"px)";
      ctx.clearRect(0,0,size,size);
      const speed=Math.min(1,Math.hypot(tx-x,ty-y)/64);
      for(let j=step/2;j<size;j+=step){
        for(let i=step/2;i<size;i+=step){
          const dx=i+left-x,dy=j+top-y,r=Math.hypot(dx,dy);
          if(r>half)continue;
          const t=Math.min(1,r/128);
          const weight=power*(1-t*t*(3-2*t));
          // An outward crest with a softer return as the cursor slows.
          const shift=weight*(.36+.23*speed)*Math.sin(t*Math.PI*1.55);
          const intensity=weight*(.69+.31*speed);
          const fade=Math.min(1,(half-r)/16);
          ctx.fillStyle=`rgba(${Math.round(134-82*intensity)},${Math.round(157-54*intensity)},${Math.round(216+39*intensity)},${fade*(.34+.64*intensity)})`;
          ctx.beginPath();
          ctx.arc(i+dx*shift,j+dy*shift,1.12+1.45*intensity,0,Math.PI*2);
          ctx.fill();
        }
      }
      field.classList.add("is-hovering");
      if(!inside || speed>.001 || power<.999)frame=requestAnimationFrame(draw);
    }
    const leave=()=>{
      inside=false;
      if(power && !frame){last=0;frame=requestAnimationFrame(draw)}
    };
    const move=(event:PointerEvent)=>{
      if(event.pointerType==="touch"){leave();return}
      const rect=field.getBoundingClientRect();
      const u=event.clientX-rect.left,v=event.clientY-rect.top;
      if(u<0||u>rect.width||v<0||v>rect.height){leave();return}
      tx=u;ty=v;
      if(!power){x=tx;y=ty}
      inside=true;
      if(!frame){last=0;frame=requestAnimationFrame(draw)}
    };
    page.addEventListener("pointermove",move,{passive:true});
    page.addEventListener("pointerleave",leave);
    window.addEventListener("blur",leave);
    window.addEventListener("scroll",leave,true);
    window.addEventListener("resize",hide);
    return ()=>{
      hide();
      page.removeEventListener("pointermove",move);
      page.removeEventListener("pointerleave",leave);
      window.removeEventListener("blur",leave);
      window.removeEventListener("scroll",leave,true);
      window.removeEventListener("resize",hide);
    };
  },[stopped,surface]);
  return <div className="zdots" ref={ref} aria-hidden="true"><canvas/></div>;
}


function useChoreography(stopped:boolean){
  useEffect(()=>{
    const page=document.getElementById("pz-top");
    if(!page||stopped)return;
    const observer=new IntersectionObserver(entries=>{
      for(const item of entries){
        if(item.isIntersecting){
          item.target.classList.add("zshown");
          observer.unobserve(item.target);
        }
      }
    },{threshold:0.08});
    const elements=page.querySelectorAll(".zhow li,.zbento article,.zfeatures h2,.zsamplehead,.zexample,.zfinish h2,.zfeatures .zscene");
    elements.forEach(node=>{
      if(node.getBoundingClientRect().top>=window.innerHeight){
        node.classList.add("zenter");
        observer.observe(node);
      }
    });
    return ()=>{
      observer.disconnect();
      elements.forEach(el=>el.classList.remove("zenter","zshown"));
    };
  },[stopped]);
}


export function LandingPage({onCreate,onJoin,onSignIn,onWalkthrough}: LandingProps){
  const [menu,setMenu]=useState(false);
  const [paused,setPaused]=useState(false);
  const reduced=useMotionPreference();
  const stopped=paused||reduced;
  const rotation=useTripRotation();
  const {day,view}=rotation;
  useChoreography(stopped);
  function visit(id:string){
    setMenu(false);
    jump(id);
  }
  function playExample(){
    rotation.choose(0);
    visit("sample-trip");
  }
  function explore(i:number){
    rotation.choose(i);
    visit("sample-trip");
  }
  return <div className={"pz-home"+(stopped?" is-paused":"")} id="pz-top" tabIndex={-1}>
    <nav className="znav" onKeyDown={event=>{if(event.key==="Escape")setMenu(false)}} aria-label="Planzo homepage">
      <button onClick={()=>visit("pz-top")} aria-label="Planzo home"><Logo/></button>
      <div className={"zlinks"+(menu?" is-open":"")} id="page-links">
        <button onClick={()=>visit("how-planzo-works")}>How it works</button>
        <button onClick={()=>visit("features")}>Features</button>
        <button onClick={playExample}>Sample trip</button>
        <button onClick={onWalkthrough}>Help</button>
      </div>
      <div className="zright"><button onClick={onSignIn}>Sign in</button><button className="zbutton zblue" onClick={onCreate}>Create a trip <Glyph name="arrow"/></button>
        <button className="zmenu" aria-expanded={menu} aria-controls="page-links" onClick={()=>setMenu(!menu)} aria-label="Toggle navigation">{menu?"×":"☰"}</button>
      </div>
    </nav>
    <section className="zhero" aria-labelledby="welcome-heading">
      <DotField stopped={stopped}/>
      <div className="ztext">
        <h1 id="welcome-heading"><span className="zfirst">A trip everyone</span><br/><em>can agree to.<svg viewBox="0 0 360 26" aria-hidden="true"><path d="M7 20Q134 -1 352 12" stroke="#cff255" strokeWidth="12" strokeLinecap="round" fill="none"/></svg></em></h1>
        <p>Plan, agree, book and split costs without one person chasing everyone.</p>
        <div className="zactions"><button className="zbutton zblue" onClick={onCreate}>Create a trip <Glyph name="arrow"/></button><button className="zbutton zoutline" onClick={onJoin}>Join a trip</button></div>
        <button className="zsample" onClick={playExample}><Glyph name="play"/>Explore sample trip</button>
        <div className="zprivacy"><Glyph name="lock"/>Your limits stay private. Only the plan is shared.</div>
      </div>
      <SkyJourney choose={explore} stopped={stopped}/>
      <button className="zpause" onClick={()=>setPaused(!paused)} aria-label={paused?"Resume globe motion":"Pause globe motion"} title={paused?"Resume globe motion":"Pause globe motion"}>{paused?"▶":"Ⅱ"}</button>
    </section>
    <section id="how-planzo-works" className="zhow" tabIndex={-1} aria-label="How Planzo works">
      <DotField stopped={stopped}/>
      <ol>{steps.map(([name,description],i)=><li key={name}><StepArt index={i}/><div><h3>{i+1}. {name}</h3><p>{description}</p></div></li>)}</ol>
      <button className="zlink" onClick={onWalkthrough}>See the full walkthrough <Glyph name="arrow"/></button>
    </section>
    <section className="zfeatures" id="features" tabIndex={-1}>
      <DotField stopped={stopped}/>
      <div className="zfeature-copy">
      <h2>Everyone gets a say.</h2>
      <div className="zbento">
        <article onPointerMove={tiltFeature} onPointerLeave={resetFeature}><div className="zsymbol"><Glyph name="lock"/></div>
          <h3>Private preferences</h3><p>Set your budget, dates and interests without sharing your limits in the group chat.</p><button className="zlink" onClick={onWalkthrough}>See how it works <Glyph name="arrow"/></button></article>
        <article onPointerMove={tiltFeature} onPointerLeave={resetFeature}><div className="zsymbol"><Glyph name="magic"/></div>
          <h3>One shared decision</h3><p>Planzo AI suggests an itinerary. Everyone reviews it before the group locks it in.</p><button className="zlink" onClick={()=>explore(0)}>See the itinerary <Glyph name="arrow"/></button></article>
        <article onPointerMove={tiltFeature} onPointerLeave={resetFeature}><div className="zsymbol"><Glyph name="wallet"/></div>
          <h3>Bookings to balances</h3><p>Keep booking details, shared expenses and who owes whom together.</p><button className="zlink" onClick={()=>{rotation.choose(4);visit("sample-trip")}}>See the split <Glyph name="arrow"/></button></article>
      </div>
      </div>
      <Story choose={explore}/>
    </section>
    <section id="sample-trip" className="zsampletrip" tabIndex={-1} aria-labelledby="example-heading"
      ref={rotation.section} aria-roledescription="carousel"
      onTouchStart={rotation.startSwipe} onTouchEnd={rotation.finishSwipe}
      >
      <div className="zsamplehead"><div><small>Sample trip · Goa</small><h2 id="example-heading">Three days, together.</h2></div>
        <div className="zcontrols">
          <button className="zplay" aria-label={rotation.playing?"Pause sample trip":"Play sample trip"}
            title={rotation.playing?"Pause sample trip":"Play sample trip"}
            onClick={rotation.toggle}>
            <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="currentColor">
              <path d={rotation.playing?"M5 4h5v16H5zm9 0h5v16h-5z":"M6 3 21 12 6 21Z"}/>
            </svg>
          </button>
          <div className="ztabs" role="group" aria-label="Sample trip views">
            {["Itinerary","Bookings","Expenses"].map((label,i)=>
              <button key={label} aria-pressed={view===i} aria-controls={"trip-panel-"+i} onClick={()=>rotation.choose([0,3,4][i])}>{label}
                {view===i&&<span className="ztime" aria-hidden="true" ref={rotation.progress}/>}
              </button>)}
          </div>
        </div>
      </div>
      <div className="zexample"><CoastMap active={day} setActive={rotation.choose} playing={rotation.playing}/>
        <div className="zpanel" aria-live={rotation.playing?"off":"polite"}>
          <div className="zslide" id="trip-panel-0" aria-hidden={view!==0} inert={view!==0}><div className="zdays">{days.map((d,i)=><button key={d.place} aria-pressed={i===day} onClick={()=>rotation.choose(i)}><Artwork index={[1,2,0][i]}/><span>Day {i+1}</span></button>)}</div>
            <div className="zschedule" key={day}><h3>{days[day].place}</h3>{[0,2,4].map(i=><div className="zline" key={i}><b>{schedule[day][i]}</b><span>{schedule[day][i+1]}</span></div>)}
            </div><button className="zlink" onClick={()=>rotation.choose(3)}>View bookings <Glyph name="arrow"/></button></div>
          <div className="zslide" id="trip-panel-1" aria-hidden={view!==1} inert={view!==1}><h3>Booking tracker</h3><p>Two nights in Panaji for three travellers.</p>
            <div className="zline"><span>Guesthouse · Maya</span><b>Booked</b></div><div className="zline"><span>Airport taxi · Arjun</span><b>Booked</b></div><div className="zline"><span>Return taxi · Priya</span><b>Pending</b></div>
            <button className="zlink" onClick={()=>rotation.choose(4)}>View expenses <Glyph name="arrow"/></button></div>
          <div className="zslide" id="trip-panel-2" aria-hidden={view!==2} inert={view!==2}><h3>Shared expenses</h3><ExpenseTotal active={view===2&&rotation.playing&&!reduced}/><div className="zline"><span>Maya paid for the stay</span><b>₹6,000</b></div><div className="zline"><span>Arjun paid for the taxi</span><b>₹1,200</b></div><div className="zline"><span>Priya paid for dinner</span><b>₹1,800</b></div>
            <div className="zbalance"><strong>To settle up</strong><p>Arjun owes Maya ₹1,800. Priya owes Maya ₹1,200.</p></div></div>
        </div>
      </div>
    </section>
    <section className="zfinish">
      <DotField stopped={stopped}/><Flight/><span className="zpinEnd" aria-hidden="true"/><h2>Where to next?</h2><div className="zactions"><button className="zbutton zblue" onClick={onCreate}>Create a trip <Glyph name="arrow"/></button><button className="zbutton zoutline" onClick={onJoin}>Join with an invite</button></div><p>Already planning something? <button className="zlink" onClick={onSignIn}>Sign in</button></p></section>
    <footer className="zfoot"><Logo/><button onClick={onWalkthrough}>Help & walkthrough</button><a href="#/privacy">Privacy policy</a></footer>
  </div>;
}
