import {useState} from 'react';
import type {Workspace} from './backend';
import {Button} from './ui';
import {ColorIcon} from './ColorIcon';
import {HelpIcon,HelpIllustration} from './HelpArtwork';
import panjimBanner from './panjim-destination-banner.svg';
import {compactTripDates} from './tripDates';
import {planStage} from './planningBackend';

export function TripWorkspaceNav({workspace:w,tab,busy,go,onRefresh}:{workspace:Workspace;tab:string;busy:boolean;go:(tab?:string)=>void;onRefresh:()=>void}){
 const [collapsed,setCollapsed]=useState(false),[mobileOpen,setMobileOpen]=useState(false);
 const tabs=w.trip.workflow_version===2?['plan',...(w.trip.stage==='agreed'?['journey','bookings','payments']:[])]:['plan','voting','review','bookings'];
 const label=(id:string)=>id==='payments'?'Payments':id==='plan'?'Itinerary':id==='voting'?'Step decisions':id==='journey'?'Final journey':id==='bookings'?(w.trip.workflow_version===2?'Bookings':'Booking handoff'):'Review & confirm';
 const open=(next?:string)=>{setMobileOpen(false);go(next);};
 return <aside className={'trip-workspace-nav '+(collapsed?'collapsed ':'')+(mobileOpen?'mobile-open':'')}>
  <div className="workspace-nav-head"><span className="workspace-nav-label">Trip navigation</span><button className="workspace-menu-button" aria-expanded={mobileOpen} onClick={()=>setMobileOpen(x=>!x)}>Trip menu</button><button className="workspace-collapse" aria-label={collapsed?'Expand trip navigation':'Collapse trip navigation'} onClick={()=>setCollapsed(x=>!x)}>{collapsed?'→':'←'}</button></div>
  <nav aria-label="Trip navigation">
   <button aria-label="Overview" title={collapsed?"Overview":undefined} className={!tab?'active':''} aria-current={!tab?'page':undefined} onClick={()=>open()}><ColorIcon name="suitcase"/><span>Overview</span></button>
   <button aria-label="My private input" title={collapsed?"My private input":undefined} className={tab==='preferences'?'active':''} aria-current={tab==='preferences'?'page':undefined} onClick={()=>open('preferences')}><ColorIcon name="lock"/><span>My private input</span></button>
   {tabs.map(id=><button key={id} aria-label={label(id)} title={collapsed?label(id):undefined} className={tab===id||(id==='plan'&&(tab==='voting'||w.trip.workflow_version===2&&tab==='review'))||(w.trip.workflow_version!==2&&id==='bookings'&&tab==='journey')?'active':''} aria-current={tab===id||(id==='plan'&&(tab==='voting'||w.trip.workflow_version===2&&tab==='review'))?'page':undefined} onClick={()=>open(id)}><ColorIcon name={id==='bookings'?'ticket':id==='payments'?'wallet':id==='plan'||id==='journey'?'route':id==='voting'?'users':'check'}/><span>{label(id)}</span></button>)}

  </nav>
  <div className="workspace-nav-utilities">
   <button aria-label="History" title={collapsed?"History":undefined} aria-current={tab==='history'?'page':undefined} onClick={()=>open('history')} className={tab==='history'?'active':''}><ColorIcon name="clock"/><span>History</span></button>
   <button aria-label="All trips" title={collapsed?"All trips":undefined} onClick={()=>{setMobileOpen(false);go('all-trips')}}><HelpIcon name="arrow-left"/><span>All trips</span></button>
   <Button variant="ghost" disabled={busy} aria-label="Refresh" title={collapsed?"Refresh":undefined} onClick={onRefresh}><ColorIcon name="clock"/><span>Refresh</span></Button>
  </div>
 </aside>;
}

export function TripWorkspaceHeader({workspace:w,instruction}:{workspace:Workspace;instruction:string}){
 const stage=w.trip.removal_kind?.startsWith('deleted_')?'Deleted':w.trip.workflow_version===2&&w.trip.stage==='agreed'?'Itinerary locked':planStage(w.trip.stage);
 const organiser=w.members.find(member=>member.role==='organiser');
 const destination=w.trip.destination.trim();
 const showPanjim=/\b(?:goa|panjim|panaji|fontainhas)\b/i.test(destination);
 return <header className="trip-workspace-header">
  <div className="trip-workspace-title">
   <div className="workspace-header-badges">
    {destination&&<span className="workspace-destination"><ColorIcon name="map-pin"/>{destination}</span>}
    <span className="workspace-stage">{stage}</span>
   </div>
   <h1>{w.trip.name}</h1>
   {instruction&&<p>{instruction}</p>}
   <dl className="workspace-trip-facts">
    <div><dt><ColorIcon name="calendar"/><span>{w.windows.length>1?'Date options':'Trip dates'}</span></dt>
     <dd>{w.windows.length?w.windows.map(window=>{
      const dates=compactTripDates(window.start,window.end);
      return <p key={window.id} className="trip-date-range" title={dates.full}><span>{dates.dates}</span><span className="trip-date-clock">{dates.times} IST</span></p>;
     }):'Dates pending'}</dd>
    </div>
    {organiser&&<div><dt><ColorIcon name="users"/><span>Organiser</span></dt><dd>{organiser.name}</dd></div>}
   </dl>
  </div>
  <div className="workspace-destination-art" aria-hidden="true">
   {showPanjim?<img alt="" src={panjimBanner}/>:<HelpIllustration name="folded-map"/>}
  </div>
 </header>;
}
