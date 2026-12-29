import type{FlowStep,FlowRef,FlowDocument}from'./privatePlanning';
import{contextualStepRef,contextualMealName}from'./contextualPlanning';
import { stayRateRequest } from './stayRates';
import { StayRatePanel } from './StayRatePanel';
import { publishedLocalFare } from './localTransportFare';
export function ContextualStepDetails({step,refs,collapsed=false}:{step:FlowStep;refs:FlowRef[];collapsed?:boolean}){
 const r=contextualStepRef(step,refs);
 if(step.ref.endsWith('_alternative')){
  const revised=<div className="stack">{r?.location&&<p className="caption"><strong>Where:</strong> {r.location}</p>}<p>{step.ref==='food_alternative'?'Alternative meal arrangement agreed by group vote. Choose and verify a suitable restaurant or menu in this area.':step.ref==='stay_alternative'?'Alternative stay arrangement agreed by group vote. Choose and verify a suitable property in this area before booking.':'Alternative free time or local break agreed by group vote.'}</p></div>;
  return collapsed?<details className="journey-stop-details"><summary>Stop details</summary>{revised}</details>:revised;
 }
 if(!r?.description||step.kind==='rest'&&r.route_item&&r.route_item.category!=='rest')return null;
 const details = <div className="stack">{r.location&&<p className="caption"><strong>Where:</strong> {r.location}</p>}{step.kind==='food'&&!r.route_item&&<p className="caption">Choose a {contextualMealName(step.start).toLowerCase()}-appropriate meal using this shared cuisine and dietary brief. Menu and provider still need checking.</p>}<p>{r.description}</p>{r.needs_confirmation&&<p className="notice">Suggested interpretation: check that this is the place or activity you meant. Any change after agreement needs a fresh review.</p>}</div>;
 return collapsed&&!r.needs_confirmation
  ? <details className="journey-stop-details"><summary>Stop details</summary>{details}</details>
  : details;
}


import{flowMoney}from'./privatePlanning';
const range=(lo:number,hi:number)=>lo===hi?flowMoney(hi):flowMoney(lo)+'–'+flowMoney(hi);
export function StepPrice({step:s,document:d}:{step:FlowStep;document:FlowDocument}){
 if(d.pricing_version!==1)return <p className="caption">{flowMoney(s.cost_paise)} per person · illustrative estimate</p>;
 if(s.kind==='rest')return <p className="caption">No scheduled cost · personal spending is separate.</p>;
 const p=s.estimate;if(!p)return <p role="alert">Price unavailable. Review this arrangement before agreement.</p>;
 const request = stayRateRequest(s, d);
 const fare = publishedLocalFare(s, d);
 return <div className="stack"><p className="caption"><strong>{range(p.low_paise,p.high_paise)}</strong> per person {s.kind==='stay'?'per night':s.kind==='food'?'per meal':s.kind==='activity'&&d.refs.find(r=>r.id===s.ref)?.route_item?.category==='transfer'?'per journey':'per visit'} · {p.source==='host'?(s.booking_confirmed?'Organiser-confirmed price':'Host estimate'):'Gemini estimate'}</p><p className="caption">{p.assumptions}</p>{request&&<StayRatePanel key={request.hotel.key+request.checkIn+request.checkOut} request={request}/>} {fare&&<p className="caption">Published shuttle fare: <strong>{flowMoney(fare.amountPaise)}</strong> per passenger. <a href={fare.sourceUrl} target="_blank" rel="noreferrer">Kadamba Transport, {fare.publishedOn}</a>. Check the current timetable and fare with the operator.</p>}</div>;
}
export function PricingSummary({document:d}:{document:FlowDocument}){
 const p=d.pricing;if(d.pricing_version!==1||!p)return <p className="small">Illustrative reference estimates: food ₹350 per meal block, activities/local travel use illustrative allowances (surfing ₹2,500, scuba ₹4,500, sailing ₹2,000; other activities ₹550 each), stay ₹1,500 per night, ₹50 fees and 10% contingency. Accommodation, food and activities are suggestions; availability and live prices are unverified.</p>;
 return <div className="notice"><p><strong>Planning costs · INR · {new Date(p.estimated_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium'})}</strong></p><p>Planning range: {range(d.cost_low_paise??d.cost_paise,d.cost_paise)} per person, including 10% contingency. Budget checks and remaining allowance use the upper end. Gemini estimates, host estimates and organiser-confirmed prices are labelled on each step. Check availability and any changes with providers before booking.</p><details><summary>Local expenses and pricing assumptions</summary><p>{d.route_version?'Transfers are individually scheduled and priced above. No additional daily transport allowance is charged. ':''}Basic local travel: {range(p.local_travel.low_paise,p.local_travel.high_paise)} per person per day × {p.days} destination days.</p><p className="caption">{p.local_travel.assumptions}</p><p>Other fees: {range(p.fees.low_paise,p.fees.high_paise)} per person for this trip.</p><p className="caption">{p.fees.assumptions}</p><p>Activity estimates exclude basic local transfers counted above; fees exclude admissions already in activities. Arrival/return transport, unpriced requests and extra personal spending are outside this shared estimate and require separate provider checks.</p></details></div>;
}

export function RouteOverview({document:d}:{document:FlowDocument}){if(!d.route)return null;return <div className="notice"><p><strong>Gemini day-by-day route · destination local time ({d.route.time_zone})</strong></p><p>{d.route.summary}</p><p>Timings, transfer durations, coordinates and prices are planning estimates. Check actual schedules, entry/exit cities and opening hours before agreement. Provider booking options appear after lock.</p><details open><summary>Route assumptions to review</summary><ul>{d.route.assumptions.map((a,i)=><li key={i}>{a}</li>)}</ul></details></div>;}
