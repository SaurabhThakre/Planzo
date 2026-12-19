import {useEffect, useRef} from "react";

// Colour and relief atlas built from Natural Earth 1:110m land polygons.
const atlas = new URL("./terrain.png", import.meta.url).href;
const width = 2048;
const height = 1024;
const turn = Math.PI * 2;
const orbit = 84000;

async function loadSurface() {
  const image = new Image();
  image.src = atlas;
  await image.decode();
  const texture = document.createElement("canvas");
  texture.width = width;
  texture.height = height;
  const context = texture.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  context.drawImage(image,0,0,width,height);
  return context.getImageData(0,0,width,height).data;
}

// Only project the part of the sphere above the fold. Lighting stays fixed as
// the surface rotates beneath the bright edge of the atmosphere.
function makeProjection(w:number,h:number,texture:Uint8ClampedArray,sphere:boolean){
  const image = new ImageData(w,h);
  const size = w*h;
  const uv = new Uint32Array(size);
  const weight = new Float32Array(size);
  const light = new Float32Array(size);
  const emission = new Uint8ClampedArray(size*3);
  const rows = new Int32Array(h);
  const tilt = -15*Math.PI/180;
  const cos = Math.cos(tilt), sin = Math.sin(tilt);
  for(let row=0;row<h;row++){
    rows[row]=w;
    const y=sphere?1-2*(row+.5)/h:(665-600*(row+.5)/h)/604;
    for(let col=0;col<w;col++){
      const x=sphere?2*(col+.5)/w-1:(1000*(col+.5)/w-605)/604;
      const z2=1-x*x-y*y;
      if(z2<=0)continue;
      const z=Math.sqrt(z2);
      rows[row]=Math.min(col,rows[row]);
      const index=row*w+col;
      const u=width*(.5+Math.atan2(x,z*cos-y*sin)/turn);
      const v=height*(.5-Math.asin(y*cos+z*sin)/Math.PI);
      uv[index]=Math.min(height-1,Math.max(0,Math.floor(v)))*width+Math.floor(u);
      weight[index]=u-Math.floor(u);
      const edge=(1-z)**3.4;
      const glow=Math.exp(-((x-.37)**2*15+(y-.95)**2*35));
      const diffuse=Math.max(0,x*.31+y*.75+z*.37);
      light[index]=(.57+.49*diffuse)*(1-.9*edge)*(1-.4*glow);
      emission[index*3]=5+edge*(162+80*glow)+glow*156;
      emission[index*3+1]=9+edge*209+glow*99;
      emission[index*3+2]=19+edge*237+glow*38;
      image.data[index*4+3]=Math.min(255,z2*w*75);
    }
  }
  return (angle:number)=>{
    const d=angle*width/turn;
    const offset=Math.floor(d), fractional=d-offset;
    const px=image.data;
    for(let y=0;y<h;y++){
      let i=y*w+rows[y];
      const end=(y+1)*w;
      for(;i<end;i++){
        const p=uv[i],row=p&~(width-1);
        const f=weight[i]+fractional;
        const x=(p+offset+(f>=1?1:0))&(width-1);
        const u=(row+x)*4, v=(row+((x+1)&(width-1)))*4;
        const b=(f>=1?f-1:f)*light[i],a=light[i]-b;
        const j=i*4,k=i*3;
        px[j]=texture[u]*a+texture[v]*b+emission[k];
        px[j+1]=texture[u+1]*a+texture[v+1]*b+emission[k+1];
        px[j+2]=texture[u+2]*a+texture[v+2]*b+emission[k+2];
      }
    }
    return image;
  };
}

export function Globe({stopped,variant="horizon"}:{stopped:boolean;variant?:"horizon"|"sphere"}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const motion=useRef<((stop:boolean)=>void)|null>(null);
  useEffect(()=>{
    const el=canvas.current;
    const context=el?.getContext("2d");
    if(!el||!context)return;
    const sphere=variant==="sphere";
    const scene=el.closest<HTMLElement>(sphere?".signup-scene":".zsky");
    if(!scene)return;
    const parent=scene;
    const w=el.width=sphere?(window.innerWidth<700?360:480):(window.innerWidth<700?640:1000);
    const h=el.height=sphere?w:w*.6;
    let disposed=false,visible=false,paused=stopped;
    let elapsed=0,last=0,id=0,mouse=0,target=0;
    let draw:ReturnType<typeof makeProjection>|undefined;
    const paint=()=>{
      if(!draw)return;
      const angle=((sphere?48:79)+mouse*3.5)/360*turn+elapsed*turn/orbit;
      context.putImageData(draw(angle),0,0);
    };
    function tick(now:number){
      if(!last)last=now;
      if(now-last>=32){
        elapsed+=Math.min(85,now-last);
        last=now;
        mouse+=(target-mouse)*.08;
        paint();
      }
      id=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(id);
      last=0;
      if(draw&&visible&&!paused&&!document.hidden&&!disposed)id=requestAnimationFrame(tick);
    }
    function scroll(){
      if(sphere)return;
      const box=parent.getBoundingClientRect();
      const distance=paused?0:Math.max(0,Math.min(1,-box.top/box.height));
      parent.style.setProperty("--zoom",String(1+.12*distance));
      parent.style.setProperty("--rise",(-distance*7)+"%");
    }
    function move(e:PointerEvent){
      if(e.pointerType!=="mouse"||paused)return;
      const rect=parent.getBoundingClientRect();
      target=2*(e.clientX-rect.left)/rect.width-1;
    }
    function leave(){target=0}
    motion.current=stop=>{paused=stop;scroll();sync()};
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible){scroll();window.addEventListener("scroll",scroll,{passive:true})}
      else window.removeEventListener("scroll",scroll);
      sync();
    });
    observer.observe(parent);
    parent.addEventListener("pointermove",move);
    parent.addEventListener("pointerleave",leave);
    document.addEventListener("visibilitychange",sync);
    loadSurface().then(texture=>{
      if(disposed)return;
      draw=makeProjection(w,h,texture,sphere);
      paint();
      el.classList.add("ready");
      sync();
    }).catch(()=>{if(!disposed)el.hidden=true});
    return ()=>{
      disposed=true;
      motion.current=null;
      observer.disconnect();
      cancelAnimationFrame(id);
      window.removeEventListener("scroll",scroll);
      parent.removeEventListener("pointermove",move);
      parent.removeEventListener("pointerleave",leave);
      document.removeEventListener("visibilitychange",sync);
    };
  },[variant]);
  useEffect(()=>motion.current?.(stopped),[stopped]);
  return <canvas ref={canvas} className={variant==="sphere"?"signup-planet":"zplanet"} aria-hidden="true"/>;
}
