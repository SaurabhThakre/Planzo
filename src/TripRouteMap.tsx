import {lazy,Suspense,useState} from 'react';
import type {LatLngTuple} from 'leaflet';
import type {FlowDocument} from './privatePlanning';
import type {RouteZone} from './routePlanning';
import {routeBadge,routeRef,routeStamp} from './routePlanning';
import {contextualStepLabel} from './contextualPlanning';
import {itineraryDays} from './ItineraryDays';
import {InPlacePanel} from './InPlacePanel';
import {UtilityTitle} from './UtilityPages';
import {Button,Card} from './ui';
import type {StreetDay,StreetStop} from './StreetRouteMap';
import './tripRouteMap.css';

const StreetRouteMap=lazy(()=>import('./StreetRouteMap'));

function mapDays(document:FlowDocument) {
  const zones=new Map((document.route?.zones||[]).filter(zone=>
    Number.isFinite(zone.latitude)&&Math.abs(zone.latitude)<=90&&
    Number.isFinite(zone.longitude)&&Math.abs(zone.longitude)<=180
  ).map(zone=>[zone.id,zone]));
  return [...itineraryDays(document.steps,document.route?.time_zone)].map(([day,steps],dayIndex)=>({
    day,dayIndex,total:steps.length,stops:steps.flatMap((step,index)=>{
      const place=routeRef(step,document.refs)?.route_item;
      const start=place&&zones.get(place.zone);
      const end=place&&zones.get(place.end_zone);
      const zone=end||start;
      return zone?[{step,index,zone,start,day,dayIndex,place}]:[];
    }),
  }));
}

type MapDay=ReturnType<typeof mapDays>[number];
type MappedStop=MapDay['stops'][number];
type MapProps={
  document:FlowDocument; day?:string; selected?:string; pending?:string[];
  onDay?:(day:string)=>void; onSelect?:(id:string,day:string)=>void;
};

export const hasMappedRoute=(document:FlowDocument)=>mapDays(document).some(entry=>entry.stops.length>0);

export function TripRouteMap({compact=false,...props}:MapProps&{compact?:boolean}) {
  const [expanded,setExpanded]=useState(false);
  const days=mapDays(props.document);
  if(!days.some(entry=>entry.stops.length>0))return null;

  return <Card className={'route-map-card'+(compact?' compact-route-map':'')}>
    <UtilityTitle icon="route" title="Route map"/>
    <RouteMapView {...props} days={days} mode={compact?'preview':'inline'} onExpand={()=>setExpanded(true)}/>
    {expanded&&<InPlacePanel title="Trip route map" className="route-map-panel" onClose={()=>setExpanded(false)}>
      <RouteMapView document={props.document} pending={props.pending} days={days} mode="expanded"/>
    </InPlacePanel>}
  </Card>;
}

function RouteMapView({document,days,mode,day,selected,onDay,onSelect,onExpand,pending=[]}:MapProps&{
  days:MapDay[]; mode:'preview'|'inline'|'expanded'; onExpand?:()=>void;
}) {
  const [allDays,setAllDays]=useState(mode!=='inline');
  const [localDay,setLocalDay]=useState('');
  const [localStop,setLocalStop]=useState('');
  const [cluster,setCluster]=useState<StreetStop[]>([]);
  const [marker,setMarker]=useState<StreetStop>();
  const expanded=mode==='expanded';
  const controlled=mode==='inline';
  const current=days.find(entry=>entry.day===(controlled?day:localDay))??days[0];
  const filtered=allDays?days:[current];
  const visible=filtered.flatMap(entry=>entry.stops);
  const active=visible.find(stop=>stop.step.id===(controlled?selected:localStop));
  const name=(stop:MappedStop)=>contextualStepLabel(stop.step,document.refs);
  const numbered=(stop:MappedStop)=>(allDays?'Day '+(stop.dayIndex+1)+' · ':'')+(stop.index+1)+'. '+name(stop);

  function selectStop(stop:MappedStop, pin?:StreetStop) {
    setMarker(pin);
    if(!controlled){setLocalStop(stop.step.id);return;}
    onSelect?.(stop.step.id,stop.day);
    requestAnimationFrame(()=>window.document.getElementById('itinerary-step-'+stop.step.id)?.scrollIntoView({block:'nearest'}));
  }

  function selectDay(tripDay?:string) {
    setCluster([]);
    setMarker(undefined);
    setLocalStop('');
    setAllDays(!tripDay);
    if(tripDay){
      if(controlled)onDay?.(tripDay);
      else setLocalDay(tripDay);
    }
  }

  // Keep neighbouring longitude values together when a trip crosses the date line.
  const origin=visible[0]?.zone.longitude??0;
  const position=(zone:RouteZone):LatLngTuple=>[zone.latitude,origin+((zone.longitude-origin+540)%360)-180];
  const occupied=new Set(visible.map(stop=>String(position(stop.zone))));
  const streetDays:StreetDay[]=filtered.map(entry=>({
    alternate:entry.dayIndex%2===1,
    line:entry.stops.flatMap(stop=>stop.start&&stop.start.id!==stop.zone.id?[position(stop.start),position(stop.zone)]:[position(stop.zone)]),
    stops:entry.stops.flatMap(stop=>{
      const id=stop.step.id;
      const dayLabel='Day '+(stop.dayIndex+1);
      const pin:StreetStop={
        id,markerId:id,label:dayLabel+', stop '+(stop.index+1)+': '+name(stop),
        number:stop.index+1,kind:routeBadge(stop.step,document.refs),
        pending:pending.includes(id),position:position(stop.zone),
      };
      if(stop.place?.category!=='transfer'||!stop.start)return [pin];
      const departure=position(stop.start);
      if(occupied.has(String(departure)))return [pin];
      occupied.add(String(departure));
      return [{...pin,markerId:'departure/'+id,kind:'departure',label:dayLabel+' departure: '+stop.start.name,position:departure},pin];
    }),
  }));
  const pins=new Map(streetDays.flatMap(entry=>entry.stops).map(pin=>[pin.markerId,pin]));
  const activeMarker=marker&&marker.id===active?.step.id?pins.get(marker.markerId):undefined;
  const clusteredStopIds=new Set(cluster.filter(pin=>{
    const currentPin=pins.get(pin.markerId);
    return currentPin&&String(currentPin.position)===String(pin.position);
  }).map(pin=>pin.id));
  const nearby=clusteredStopIds.size>1?visible.filter(stop=>clusteredStopIds.has(stop.step.id)):[];
  const departure=activeMarker?.kind==='departure';
  const googleZone=(departure?active?.start:active?.zone)||nearby[0]?.zone||visible[0]?.zone;
  const specificPlace=departure?undefined:active?.place?.location?.trim();
  const queryParts=googleZone&&specificPlace
    ? [...new Set([...specificPlace.split(','),googleZone.name,googleZone.city].map(part=>part.trim()).filter(Boolean))]
    : [];
  const googleUrl=googleZone&&'https://www.google.com/maps/search/?'+new URLSearchParams({
    api:'1',query:queryParts.length?queryParts.join(', '):googleZone.latitude+','+googleZone.longitude,
  });

  const inspector=active&&<div className="route-map-inspector" aria-live="polite">
    <strong>{departure?'Departure · '+active.start?.name:name(active)}</strong>
    <p>{active.start&&active.start.id!==active.zone.id?active.start.name+' → ':''}{active.zone.name} · {routeStamp(active.step.start,document)}</p>
    {pending.includes(active.step.id)&&<p>Step decision pending</p>}
  </div>;
  const googleLink=googleUrl&&<a href={googleUrl} target="_blank" rel="noreferrer">Open in Google Maps ↗</a>;
  const caption=<p className="caption route-map-caption">
    <strong>{visible.length} of {filtered.reduce((sum,entry)=>sum+entry.total,0)} stops plotted</strong>
    <span>Approximate locations · Dashed lines show stop order</span>
  </p>;
  const map=visible.length>0&&<Suspense fallback={<div className="street-map-frame" role="status">Loading street map…</div>}>
    <StreetRouteMap compact={mode==='preview'} expanded={expanded} days={streetDays}
      selected={activeMarker?.markerId??active?.step.id} onCluster={pins=>{
        const grouped=pins.some(pin=>pin.id!==pins[0].id);
        setCluster(grouped?pins:[]);
        if(!grouped){
          const pin=pins.find(item=>item.kind!=='departure')??pins[0];
          const stop=visible.find(item=>item.step.id===pin.id);
          if(stop)selectStop(stop,pin);
        }
      }}/>
  </Suspense>;

  const stopList=(stops:MappedStop[])=><ul aria-label={nearby.length?'Stops in this area':'Mapped itinerary stops'}>
    {stops.map(stop=><li key={stop.step.id}>
      <button type="button" aria-pressed={active?.step.id===stop.step.id} onClick={()=>selectStop(stop)}>
        <span>{numbered(stop)}</span>
        {expanded&&<small>{stop.start&&stop.start.id!==stop.zone.id?stop.start.name+' → ':''}{stop.zone.name}</small>}
      </button>
    </li>)}
  </ul>;

  return <>
    {mode!=='preview'&&days.length>1&&<div className="route-map-days" role="group" aria-label="Route map days">
      <button type="button" aria-pressed={allDays} onClick={()=>selectDay()}>All days</button>
      {days.map(entry=><button type="button" key={entry.day} aria-pressed={!allDays&&entry.day===current.day} onClick={()=>selectDay(entry.day)}>Day {entry.dayIndex+1}</button>)}
    </div>}
    {!visible.length&&<p className="caption">No stops on this day have saved map locations.</p>}
    {expanded?<div className="route-map-expanded">
      <div className="route-map-canvas">{map}{caption}</div>
      <div className="route-map-directory">
        <div className="route-map-directory-title">
          <strong>{nearby.length?nearby.length+' stops in this area':'Trip stops'}</strong>
          {nearby.length>0&&<button type="button" onClick={()=>setCluster([])}>Show all</button>}
        </div>
        {stopList(nearby.length?nearby:visible)}
        {inspector}
        <div className="route-map-actions">{googleLink}</div>
      </div>
    </div>:<>
      {map}
      {nearby.length>1&&<div className="route-map-cluster"><strong>{nearby.length} stops in this area</strong>{stopList(nearby)}</div>}
      {controlled&&visible.length>0&&<label className="route-map-picker">Inspect a stop
        <select value={active?.step.id||''} onChange={event=>{
          const stop=visible.find(item=>item.step.id===event.target.value);
          if(stop){setCluster([]);selectStop(stop);}
        }}>
          <option value="" disabled>Choose a stop</option>
          {visible.map(stop=><option key={stop.step.id} value={stop.step.id}>{numbered(stop)}</option>)}
        </select>
      </label>}
      {inspector}
      {caption}
      <div className="route-map-actions">
        <Button variant="secondary" onClick={onExpand}>Expand route map</Button>
        {googleLink}
      </div>
    </>}
  </>;
}
