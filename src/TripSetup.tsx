import {useState} from 'react';
import type {ReactNode} from 'react';
import type {Person,Trip,Window} from './domain';
import {uid} from './domain';
import {Actions,Button,Card,Coast,Field} from './ui';
import {DateTimeField} from './DateTimeField';
import {DotField} from './LandingPage';
import {HelpIcon} from './HelpArtwork';
import {ColorIcon} from './ColorIcon';
import {TripScene,useTripSceneMotion} from './SignupExperience';
import './tripExperience.css';
import {MAX_TRAVELLERS,setupErrors,durationEnd} from './setupRules';
function initialDates(){const d=new Date(Date.now()+330*60000),today=d.toISOString().slice(0,10);d.setUTCDate(d.getUTCDate()+28);d.setUTCDate(d.getUTCDate()+(5-d.getUTCDay()+7)%7);const start=d.toISOString().slice(0,10);d.setUTCDate(d.getUTCDate()+2);const end=d.toISOString().slice(0,10);const deadline=new Date(today+'T12:00:00Z');deadline.setUTCDate(deadline.getUTCDate()+7);return {start,end,deadline:deadline.toISOString().slice(0,10)};}
export function TripSetup({person,onSave,onCancel,initial,embedded=false,busy=false,footer,experience=false}:{person:Person;onSave:(details:Partial<Trip>)=>void;onCancel:()=>void;initial?:Partial<Trip>;embedded?:boolean;busy?:boolean;footer?:ReactNode;experience?:boolean}){
 const defaults=useState(initialDates)[0];
 const [name,setName]=useState(initial?.name||''),[destination,setDestination]=useState(initial?.destination||''),[days,setDays]=useState(initial?.tentativeDays??3),[minimum,setMinimum]=useState(initial?.minimum??4),[deadline,setDeadline]=useState(initial?.deadline||defaults.deadline);
 const [windows,setWindows]=useState<Window[]>(initial?.windows||[{id:uid(),start:defaults.start+'T06:00',end:defaults.end+'T22:00'}]),[editing,setEditing]=useState<string[]>([]),[errors,setErrors]=useState<string[]>([]);
 const [manualEnds,setManualEnds]=useState<string[]>([]);
 function duration(value:number){setDays(value);setWindows(ws=>ws.map(w=>({...w,end:durationEnd(w.start,value,w.end)})));setManualEnds([]);}
 function changeWindow(id:string,key:'start'|'end',value:string){setWindows(ws=>ws.map(w=>w.id===id?{...w,[key]:value,...(key==='start'&&!manualEnds.includes(id)?{end:durationEnd(value,days,w.end)}:{})}:w));if(key==='end')setManualEnds(ids=>[...new Set([...ids,id])]);}
 const edit=(id:string,open:boolean)=>setEditing(s=>open?[...new Set([...s,id])]:s.filter(x=>x!==id));
 function submit(e:React.SubmitEvent<HTMLFormElement>){e.preventDefault();if(busy)return;let found=setupErrors({name,destination,tentativeDays:days,minimum,deadline,windows});if(initial&&destination.trim()===initial.destination&&days===(initial.tentativeDays??3)&&minimum===initial.minimum&&deadline===initial.deadline&&JSON.stringify(windows)===JSON.stringify(initial.windows))found=found.filter(x=>!x.startsWith('Choose a future response')&&!x.startsWith('Apply future departure'));if(editing.length)found.unshift('Apply or cancel the open date/time editor before saving the trip.');setErrors(found);if(!found.length)onSave({name:name.trim(),destination:destination.trim(),tentativeDays:days,minimum,deadline,windows,windowId:windows[0].id});}
 const details=<>
  <Field label="Trip name"><input required maxLength={80} value={name} placeholder="A weekend together" onChange={e=>setName(e.target.value)}/></Field>
  <Field label="Destination"><input required maxLength={80} value={destination} placeholder="Where would you like to go?" onChange={e=>setDestination(e.target.value)}/></Field>
 </>;
 const dates=windows.map((w,i)=><fieldset className="setup-window" key={w.id}>
  <legend>{experience&&<ColorIcon name="calendar"/>}{experience?'Tentative dates':'Trip dates'}{windows.length>1?' '+(i+1):''} <span>· IST</span></legend>
  <div className="setup-date-row">
   {i===0?<Field label="Tentative duration (days)" hint="Includes the first and last day. The suggested end date stays editable."><input type="number" min={1} max={365} step={1} required value={days||''} onChange={e=>duration(Number(e.target.value))}/></Field>:<div className="setup-duration-reference"><strong>{days} days suggested</strong><span className="caption">Each option’s end date is editable.</span></div>}
   {(['start','end'] as const).map(key=><DateTimeField key={key} label={(key==='start'?'Trip start':'Trip end')+(!experience||windows.length>1?' '+(i+1):'')} value={w[key]} onEditingChange={open=>edit(w.id+key,open)} onChange={value=>changeWindow(w.id,key,value)}/>)}
  </div>
  {!initial&&windows.length>1&&<Button variant="ghost" onClick={()=>{setWindows(s=>s.filter(x=>x.id!==w.id));setEditing(s=>s.filter(x=>!x.startsWith(w.id)));}}>Remove date option {i+1}</Button>}
 </fieldset>);
 const group=<div className="field-grid">
  <DateTimeField label="Response deadline" value={deadline} dateOnly onEditingChange={open=>edit('deadline',open)} onChange={setDeadline}/>
  <Field label="Minimum travellers" hint={experience?'Including you. Enter 1–100.':'Smallest group needed for this trip to go ahead, including you. Enter 1–100.'}><input type="number" min={1} max={MAX_TRAVELLERS} step={1} required value={minimum||''} onChange={e=>setMinimum(Number(e.target.value))}/></Field>
 </div>;
 const form=<form className="stack" onSubmit={submit}>
  {experience?<fieldset className="setup-group"><legend><ColorIcon name="suitcase"/>Trip details</legend><div className="field-grid">{details}</div></fieldset>:details}
  {dates}
  {experience?<fieldset className="setup-group"><legend><ColorIcon name="users"/>Group &amp; deadline</legend>{group}</fieldset>:group}
  {footer}
  {errors.length>0&&<div className="form-error" role="alert">{errors.map(x=><p key={x}>{x}</p>)}</div>}
  <Actions>
   {experience&&<Button variant="secondary" disabled={busy} onClick={onCancel}>Cancel</Button>}
   <Button type="submit" disabled={busy||editing.length>0}>{busy?'Saving…':initial?'Save trip details':'Create trip'}{experience&&!busy&&<HelpIcon name="arrow-right"/>}</Button>
   {!experience&&<Button variant="secondary" disabled={busy} onClick={onCancel}>Cancel</Button>}
  </Actions>
 </form>;
 if(experience)return <TripSetupExperience person={person} destination={destination} onCancel={onCancel}>{form}</TripSetupExperience>;
 return <div className="columns">
  <Card title={embedded?undefined:initial?'Edit trip details':'Set up your trip'} sub={initial?undefined:'Started by '+person.name+'. Add the basics, then invite your group.'}>{form}</Card>
  <aside><Card title="A starting point for your group" tone="mint"><Coast/><p>These dates and the duration are tentative. Everyone will give their own private input before planning.</p><p className="caption">Your friends can give different personal travel times inside these dates. Planning waits for everyone’s confirmed summary. Live prices and booking availability are checked later.</p></Card></aside>
 </div>;
}

function TripSetupExperience({person,destination,onCancel,children}:{person:Person;destination:string;onCancel:()=>void;children:ReactNode}) {
 const {paused,reduced,toggle}=useTripSceneMotion();
 return <div className="trip-setup-experience">
  <DotField stopped={paused||reduced} surface=".trip-setup-experience"/>
  <header className="trip-setup-heading">
   <button type="button" className="trip-setup-back" onClick={onCancel}><HelpIcon name="arrow-left"/>All trips</button>
   <h1>Create a <em>trip</em></h1>
   <p>Set the basics, {person.name}, then invite your group.</p>
  </header>
  <div className="trip-setup-grid">
   <Card className="trip-setup-form">{children}</Card>
   <div className="trip-setup-aside">
    <TripScene scene="setup" destination={destination} paused={paused} onToggleMotion={toggle}/>
    <div className="setup-route-preview"><ColorIcon name="route"/><span><strong>Day-by-day route map</strong><small>Available for itineraries with location data.</small></span></div>
    <Card className="trip-setup-next">
     <div className="trip-setup-next-icon"><ColorIcon name="lock"/></div>
     <div><h2>What happens next?</h2><p>Invite your group to share their travel times, budgets and preferences privately. You’ll check live prices and availability later.</p><span>Dates stay flexible</span></div>
    </Card>
   </div>
  </div>
 </div>;
}
