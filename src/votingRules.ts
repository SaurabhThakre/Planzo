import {destinationDay} from './routePlanning.ts';
import {contextualStepLabel} from './contextualPlanning.ts';
import type {FlowDocument,FlowRef,FlowStep} from './privatePlanning.ts';

function localSlotHour(instant:string,timeZone:string){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone,hour12:false,hour:'2-digit'}).formatToParts(new Date(instant));
 const hour=Number(parts.find(p=>p.type==='hour')?.value||0);
 return hour===24?0:hour;
}

export function fitsStepWindow(bestTime:string|undefined,start:string,end:string,timeZone:string){
 if(!bestTime||bestTime==='any'||bestTime==='overnight')return true;
 const fromHour=localSlotHour(start,timeZone),toHour=localSlotHour(end,timeZone);
 if(bestTime==='evening')return fromHour>=17&&fromHour<=23;
 if(bestTime==='daytime')return fromHour>=6&&toHour<=21&&destinationDay(start,timeZone)===destinationDay(end,timeZone);
 return true;
}

export function stepConcernOptions(step:FlowStep,document:FlowDocument,refs:FlowRef[]):{id:string;title:string}[]{
 const tz=step.time_zone||document.route?.time_zone||'Asia/Kolkata';
 const minutes=(Date.parse(step.end)-Date.parse(step.start))/60000;
 const current=refs.find(r=>r.id===(step.kind==='activity'?step.ref:step.route_ref))?.route_item;
 const activityCandidates=(category:'visit'|'transfer')=>refs.filter(r=>(!r.kind||r.kind==='activity')&&(!current&&!document.route_version||Boolean(r.route_item&&r.route_item.category===category&&r.route_item.zone===current?.zone&&r.route_item.end_zone===(category==='transfer'?current?.end_zone:current?.zone)&&r.route_item.minimum_minutes<=minutes&&fitsStepWindow(r.route_item.best_time,step.start,step.end,tz)))).map(r=>({id:r.id,title:r.title}));
 const raw=step.kind==='activity'
  ?(current?.category==='transfer'?activityCandidates('transfer'):[{id:'rest',title:'Free time / rest'},...activityCandidates('visit')])
  :step.kind==='rest'
   ?[{id:'rest',title:'Free time / rest'},{id:'rest_alternative',title:contextualStepLabel({...step,ref:'rest_alternative'},refs)},...activityCandidates('visit')]
   :[{id:step.kind,title:contextualStepLabel({...step,ref:step.kind},refs)},{id:step.kind+'_alternative',title:contextualStepLabel({...step,ref:step.kind+'_alternative'},refs)}];
 const seen=new Set<string>();
 return raw.filter(option=>{
  if(option.id===step.ref||seen.has(option.id))return false;
  seen.add(option.id);
  return true;
 });
}

export function decisionOptionLabel(step:FlowStep|undefined,refs:FlowRef[],fallback:(id:string)=>string){
 return (id:string)=>{
  if(step&&['food','stay','rest'].includes(id)&&step.kind===id)return contextualStepLabel({...step,ref:id},refs);
  if(step&&id.endsWith('_alternative')&&step.kind+'_alternative'===id)return contextualStepLabel({...step,ref:id},refs);
  return fallback(id);
 };
}

export const requiredTurnout=(total:number)=>Math.floor(Math.max(1,total)/2)+1;
