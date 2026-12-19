import {useEffect,useRef,useState} from 'react';
import {divIcon,DomEvent,latLngBounds,layerGroup,map,marker,polyline,tileLayer} from 'leaflet';
import type {LatLngTuple,LayerGroup,Map as LeafletMap,Point} from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {ColorIcon} from './ColorIcon';

export type StreetStop = {
  id: string;
  markerId: string;
  label: string;
  number: number;
  kind: string;
  pending: boolean;
  position: LatLngTuple;
};
export type StreetDay = {line: LatLngTuple[]; stops: StreetStop[]; alternate: boolean};

type MarkerButton = {button: HTMLButtonElement; ids: string[]};
type Group = {position: LatLngTuple; point: Point; stops: StreetStop[]};

function clusterStops(instance: LeafletMap, days: StreetDay[]) {
  const groups: Group[] = [];
  for (const stop of days.flatMap(day=>day.stops)) {
    const point=instance.project(stop.position);
    const group=groups.find(item=>item.point.distanceTo(point)<36);
    if(group)group.stops.push(stop);
    else groups.push({position:stop.position,point,stops:[stop]});
  }
  return groups;
}

export default function StreetRouteMap({days,selected,onCluster,compact,expanded}: {
  days: StreetDay[];
  selected: string | undefined;
  onCluster: (stops: StreetStop[]) => void;
  compact: boolean;
  expanded: boolean;
}) {
  const container=useRef<HTMLDivElement>(null);
  const instance=useRef<LeafletMap>(null);
  const routeLayer=useRef<LayerGroup>(null);
  const pinLayer=useRef<LayerGroup>(null);
  const markerButtons=useRef<MarkerButton[]>([]);
  const callback=useRef(onCluster);
  const lastSelected=useRef(selected);
  const [status,setStatus]=useState<'loading'|'ready'|'unavailable'>('loading');
  const routeKey=JSON.stringify(days);

  function fitRoute(streetMap: LeafletMap, routeDays: StreetDay[]) {
    const coordinates=routeDays.flatMap(day=>day.line);
    if(coordinates.length)streetMap.fitBounds(latLngBounds(coordinates),{
      padding:[42,36],maxZoom:compact?15:expanded?17:16,animate:false,
    });
  }

  useEffect(()=>{callback.current=onCluster;},[onCluster]);
  useEffect(()=>{
    lastSelected.current=selected;
    for(const {button,ids} of markerButtons.current)button.setAttribute('aria-pressed',String(Boolean(selected&&ids.includes(selected))));
  },[selected]);

  useEffect(()=>{
    const element=container.current;
    if(!element)return;
    const streetMap=map(element,{maxZoom:19,scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false});
    instance.current=streetMap;
    let tilesLoaded=0;
    const timeout=window.setTimeout(()=>{if(!tilesLoaded)setStatus('unavailable');},9000);
    tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,
      referrerPolicy:'strict-origin-when-cross-origin',
      attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>',
    }).on({
      loading:()=>{tilesLoaded=0;},
      tileload:()=>{tilesLoaded++;setStatus('ready');},
      load:()=>{if(!tilesLoaded)setStatus('unavailable');},
    }).addTo(streetMap);
    streetMap.attributionControl?.setPrefix(false);
    routeLayer.current=layerGroup().addTo(streetMap);
    pinLayer.current=layerGroup().addTo(streetMap);
    return ()=>{
      clearTimeout(timeout);
      streetMap.remove();
      instance.current=null;
      routeLayer.current=null;
      pinLayer.current=null;
      markerButtons.current=[];
    };
  },[]);

  useEffect(()=>{
    const streetMap=instance.current, routes=routeLayer.current, pins=pinLayer.current, element=container.current;
    if(!streetMap||!routes||!pins||!element)return;
    // Use the route values as the dependency so automatic trip refreshes preserve pan and zoom.
    const routeDays=JSON.parse(routeKey) as StreetDay[];
    routes.clearLayers();
    for(const day of routeDays) {
      if(day.line.length<2)continue;
      polyline(day.line,{color:'#fff',weight:6,opacity:.9,interactive:false}).addTo(routes);
      polyline(day.line,{
        color:day.alternate?'#127c70':'#3455ff',weight:3,opacity:.95,dashArray:'5 7',interactive:false,
      }).addTo(routes);
    }
    function drawPins() {
      if(!streetMap||!pins)return;
      pins.clearLayers();
      markerButtons.current=clusterStops(streetMap,routeDays).flatMap(({position,stops})=>{
        if(stops.length===2&&String(stops[0].position)===String(stops[1].position)){
          return [drawMarker(position,[stops[0]],'left'),drawMarker(position,[stops[1]],'right')];
        }
        return [drawMarker(position,stops)];
      });

      function drawMarker(position:LatLngTuple,stops:StreetStop[],side?:'left'|'right') {
        const first=stops[0], count=new Set(stops.map(stop=>stop.id)).size, ids=stops.map(stop=>stop.markerId);
        const grouped=stops.length>1;
        const label=grouped?count+(count===1?' stop in this area':' stops in this area'):first.label;
        const button=document.createElement('button');
        button.type='button';
        button.className='street-map-pin';
        button.dataset.kind=grouped?'cluster':first.kind;
        button.dataset.decision=String(stops.some(stop=>stop.pending));
        if(side)button.dataset.paired=side;
        button.textContent=String(grouped?count:first.kind==='departure'?'↗':first.number);
        button.title=label;
        button.setAttribute('aria-label',label);
        button.setAttribute('aria-pressed',String(Boolean(lastSelected.current&&ids.includes(lastSelected.current))));
        DomEvent.disableClickPropagation(button);
        button.addEventListener('click',()=>{
          callback.current(stops);
          if(!grouped||!streetMap||streetMap.getZoom()>=19)return;
          const bounds=latLngBounds(stops.map(stop=>stop.position));
          if(!bounds.getSouthWest().equals(bounds.getNorthEast())){
            const hadFocus=button===document.activeElement;
            streetMap.fitBounds(bounds,{maxZoom:19,padding:[46,46],animate:false});
            if(hadFocus&&!button.isConnected)streetMap.getContainer().focus({preventScroll:true});
          }
        });
        marker(position,{
          icon:divIcon({html:button,className:'street-map-marker',iconSize:[30,30],iconAnchor:[side==='left'?35:side==='right'?-5:15,15]}),
          keyboard:false,
        }).addTo(pins!);
        return {button,ids};
      }
    }
    let fitted=false;
    function resizeMap() {
      if(!element?.clientWidth||!element.clientHeight||!streetMap)return;
      streetMap.invalidateSize({animate:false});
      if(!fitted){
        fitRoute(streetMap,routeDays);
        drawPins();
        fitted=true;
      }
    }
    resizeMap();
    const observer=new ResizeObserver(resizeMap);
    observer.observe(element);
    streetMap.on('zoomend',drawPins);
    return ()=>{
      observer.disconnect();
      streetMap.off('zoomend',drawPins);
    };
  },[routeKey,compact,expanded]);

  useEffect(()=>{
    if(!selected)return;
    const selectedStop=days.flatMap(day=>day.stops).find(stop=>stop.markerId===selected);
    const streetMap=instance.current;
    if(!selectedStop||!streetMap)return;
    if(expanded&&streetMap.getZoom()<16)streetMap.setView(selectedStop.position,16,{animate:false});
    else streetMap.panInside(selectedStop.position,{padding:[38,38],animate:false});
  },[selected,routeKey,expanded]); // routeKey tracks when a new day or set of coordinates is drawn

  return <div className="street-map-frame">
    <div ref={container} className="street-map" role="region" aria-label="Interactive street map"/>
    <button className="street-map-fit" type="button" onClick={()=>{
      if(instance.current)fitRoute(instance.current,days);
    }}><ColorIcon name="route"/>Fit visible stops</button>
    {status!=='ready'&&<span className="street-map-status" role="status">{status==='loading'?'Loading street map…':'Street tiles unavailable. You can still use the stop list or open Google Maps.'}</span>}
  </div>;
}
