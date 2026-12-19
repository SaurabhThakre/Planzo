import {Children,isValidElement,useEffect,useId,useRef,useState} from 'react';
import type {CSSProperties,ReactNode} from 'react';
import {Card} from './ui';
import {DotField,Logo} from './LandingPage';
import {HelpIcon,HelpIllustration} from './HelpArtwork';
import type {HelpIconName,HelpIllustrationName} from './HelpArtwork';
import {InPlacePanel} from './InPlacePanel';
import './helpExperience.css';

export type HelpTopic='organise-trip'|'join-trip'|'private-input'|'itinerary-decisions'|'final-journey-booking'|'troubleshooting';

const topics:{id:HelpTopic;label:string;summary:string;icon:HelpIconName;art:HelpIllustrationName}[]=[
 {id:'organise-trip',label:'Organise a trip',summary:'Create the shared trip and invite travellers.',icon:'calendar',art:'suitcase'},
 {id:'join-trip',label:'Join a trip',summary:'Open an invitation and verify your email.',icon:'link',art:'envelope'},
 {id:'private-input',label:'Private input',summary:'Confirm your own dates, budget and preferences.',icon:'lock',art:'privacy-lock'},
 {id:'itinerary-decisions',label:'Itinerary & decisions',summary:'Find the schedule, individual votes and personal review.',icon:'route',art:'folded-map'},
 {id:'final-journey-booking',label:'Final journey, Bookings & Payments',summary:'Use your locked schedule, record bookings and settle expenses.',icon:'plane',art:'boarding-pass'},
 {id:'troubleshooting',label:'Troubleshooting',summary:'Fix invitation, code and planning issues.',icon:'wrench',art:'troubleshooting'},
];

const demoTopics=topics.map(topic=>topic.id==='final-journey-booking'
 ? {...topic,label:'Final journey & booking',summary:'Confirm the plan and use the final journey.'}
 : topic);

const journey:{label:string;topic:HelpTopic;icon:HelpIconName}[]=[
 {label:'Confirm private input',topic:'private-input',icon:'sliders'},
 {label:'Review the itinerary',topic:'itinerary-decisions',icon:'calendar'},
 {label:'Resolve step decisions if needed',topic:'itinerary-decisions',icon:'route'},
 {label:'Confirm the plan',topic:'itinerary-decisions',icon:'check-circle'},
 {label:'View Final journey',topic:'final-journey-booking',icon:'plane'},
];

export const helpHref=(topic:HelpTopic)=>location.pathname+'#/help/'+topic;

export function ContextHelpLink({topic,children}:{topic:HelpTopic;children:ReactNode}){
 const [open,setOpen]=useState(false);
 return <><button type="button" className="context-help-link context-help-button" onClick={()=>setOpen(true)}>{children}</button>
  {open&&<InPlacePanel title="Help & documentation" className="help-panel" onClose={()=>setOpen(false)}>{({close})=><HelpPage shell="shared" initialTopic={topic} onReturn={()=>close()} allowWalkthrough={false}/>}</InPlacePanel>}</>;
}

function HelpHeroArt(){
 return <div className="help-hero-art" aria-hidden="true">
  <HelpIllustration name="cloud" className="help-art-cloud help-art-cloud-back"/>
  <HelpIllustration name="globe" className="help-art-globe"/>
  <HelpIllustration name="folded-map" className="help-art-map"/>
  <HelpIllustration name="cloud" className="help-art-cloud help-art-cloud-front"/>
  <HelpIllustration name="compass" className="help-art-compass"/>
  <HelpIllustration name="boarding-pass" className="help-art-pass"/>
 </div>;
}

function HelpRoute({merge=false}:{merge?:boolean}){
 return merge?<svg viewBox="0 0 40 84" className="help-journey-merge" fill="none" aria-hidden="true">
  <path d="M1 11h9a10 10 0 0 1 10 10v11a10 10 0 0 0 10 10h8M1 73h9a10 10 0 0 0 10-10V52a10 10 0 0 1 10-10"/>
 </svg>:<svg viewBox="0 0 30 12" className="help-route-connector" fill="none" aria-hidden="true">
  <path d="M1 6h25"/><path className="help-route-tip" d="m23 2 4 4-4 4"/>
 </svg>;
}

function GuideVisual({kind,demo=false}:{kind:'join'|'decisions'|'fixes';demo?:boolean}){
 const data=({
  join:{caption:'Invitation to verified membership',label:'Illustrated flow: open a fictional invitation link, receive an email code, then verify and join.',steps:[['link','Invitation link','Open the shared link'],['mail','Email code','Use the newest message'],['check','Verified','Join the trip']]},
  decisions:{caption:'Read the plan, resolve choices, then review',label:demo?'Illustrated flow: read the Goa schedule in Plan, vote in Decisions, then review and respond.':'Illustrated flow: read the schedule in Itinerary, resolve choices in Step decisions, then return to Itinerary to review.',steps:[['map',demo?'Plan':'Itinerary','Check the route and estimates'],['users',demo?'Decisions':'Step decisions','Compare and vote on one stop'],['check',demo?'Review and respond':'Back to Itinerary',demo?'Respond to the current plan':'Review and lock the current version']]},
  fixes:{caption:'Three cues to check first',label:'Troubleshooting cues: request a fresh invitation link, use the newest email code, and check estimate assumptions before proceeding.',steps:[['link','Link','Ask for a fresh active invite'],['clock','Code','Use the newest email code'],['wallet','Estimate','Read prices and assumptions']]},
 } as const)[kind];
 return <figure className={'help-flow-figure '+(kind==='fixes'?'three-cues':'')}>
  <figcaption><strong>Illustrated guide</strong> · {data.caption}</figcaption>
  <div className="help-visual-flow" role="img" aria-label={data.label}>
   {data.steps.map(([icon,title,copy],index)=><div className="help-visual-stage" key={title}>
    <span className="help-visual-icon"><HelpIcon name={icon}/></span>
    <span><strong>{title}</strong><small>{copy}</small></span>
    {index<data.steps.length-1&&<span className="help-route-arrow" aria-hidden="true">→</span>}
   </div>)}
  </div>
 </figure>;
}

function HelpNote({icon,title,children}:{icon:HelpIconName;title:string;children:ReactNode}){
 return <div className="help-privacy"><span className="help-note-icon"><HelpIcon name={icon}/></span><div><strong>{title}</strong><p>{children}</p></div></div>;
}

function Question({children}:{children:ReactNode}){
 return <span className="help-question"><HelpIcon name="help"/>{children}</span>;
}

function ExampleFigure({kind}:{kind:'invite'|'private'}){
 const invite=kind==='invite';
 return <figure className="help-figure">
  <figcaption><strong>Illustrated example</strong> · Fictional shared trip · {invite?'Open the invitation panel from Share.':'Open and confirm your own private input.'}</figcaption>
  <div className="help-mock" role="img" aria-label={invite?'Illustration of the Invite your friends card':'Illustration of the shared trip navigation and private input guide'}>
   <div className="help-mock-bar"><Logo/><span className="help-mock-pill">{invite?'Overview → Share':'Shared trips'}</span></div>
   {invite?<div className="help-mock-card">
    <span className="help-callout" aria-hidden="true">1</span><h3><HelpIcon name="users"/>Invite your friends</h3>
    <p>Friends verify their email with a code.</p><span className="help-mock-button">Create invitation link</span>
    <div className="help-mock-field"><span><HelpIcon name="link"/>Invitation link</span><span>Available after you create it</span></div>
    <span className="help-callout second" aria-hidden="true">2</span>
   </div>:<>
    <div className="help-mock-tabs"><span>Overview</span><span>Itinerary</span><span className="selected">My private input</span><span className="help-callout" aria-hidden="true">1</span></div>
    <div className="help-mock-card"><h3><HelpIcon name="lock"/>Your private planning guide</h3>
     <div className="help-mock-steps"><span>1 · Destination times</span><span>2 · Whole-trip budget</span><span>3 · Places and interests</span></div>
     <span className="help-mock-button">Confirm my private summary</span><span className="help-callout second" aria-hidden="true">2</span>
    </div>
   </>}
  </div>
  {!invite&&<ol className="help-callout-copy"><li><strong>Select “My private input”.</strong> This opens only your own planning guide.</li><li><strong>Complete all six steps.</strong> Review, then select “Confirm my private summary”.</li></ol>}
 </figure>;
}

function Guide({topic,shell}:{topic:HelpTopic;shell:'shared'|'demo'}){
 switch(topic){
  case'organise-trip':return <>
   <p className="help-lede">Start with the shared dates and destination, then invite each traveller to contribute as themselves.</p>
   {shell==='demo'?<ol><li>Select <strong>Create another trip</strong> and complete the trip basics.</li><li>On <strong>Invite your friends</strong>, select <strong>Copy invite link</strong> or <strong>Preview friend invitation</strong>.</li><li>Use fictional information for the sample invitation and any traveller details.</li></ol>:<div className="help-organise-guide">
    <ol className="help-guide-steps" role="list"><li>Select <strong>Create a trip</strong> and complete the trip basics.</li><li>On <strong>Overview</strong>, select <strong>Share</strong> to open <strong>Invite your friends</strong>.</li><li>Select <strong>Create invitation link</strong>, then <strong>Copy invitation</strong>.</li><li>Share the link with the people you want to invite.</li></ol>
    <ExampleFigure kind="invite"/>
   </div>}
   <details><summary><Question>Can I reuse an invitation?</Question></summary><p>{shell==='demo'?'Sample invitations work in the browser where the trip is saved while the invitation is active.':'Use it while it is active and before its expiry. The organiser can revoke it and create a new link through Share.'}</p></details>
  </>;
  case'join-trip':return shell==='demo'?<>
   <p className="help-lede">Use a fictional invitation and display name to try joining in the same browser.</p>
   <ol><li>From <strong>Invite your friends</strong>, select <strong>Preview friend invitation</strong>.</li><li>Enter a fictional name and choose <strong>Join as guest</strong>.</li></ol>
  </>:<>
   <p className="help-lede">A traveller joins from the organiser’s invitation and verifies the email they will use to return.</p>
   <ol><li>Open the invitation or select <strong>Join with an invite</strong>.</li><li>Paste the <strong>Invitation link or code</strong>.</li><li>Enter <strong>Your name</strong> and <strong>Email address</strong>.</li><li>Select <strong>Send email code</strong>.</li><li>Enter the newest <strong>Email verification code</strong>, then select <strong>Verify email and join</strong>.</li></ol>
   <GuideVisual kind="join"/>
   <details><summary><Question>I did not receive a code. What should I do?</Question></summary><p>Check the address, spam folder and newest message. Select <strong>Change email or request a new code</strong> before trying again. If the invitation expired, ask the organiser for a fresh link.</p></details>
   <details><summary><Question>Do travellers need a password?</Question></summary><p>No. The invitation flow verifies an email code and does not require a separate signup form.</p></details>
   <details><summary><Question>How do I return to a shared trip?</Question></summary><p>Open <strong>Sign in</strong>. Choose <strong>Password</strong> if you set one, or <strong>Email code</strong> and use the same email you verified when joining.</p></details>
  </>;
  case'private-input':return shell==='demo'?<>
   <p className="help-lede">Enter fictional dates, a budget and preferences for the current sample traveller.</p>
   <ol><li>Open <strong>My private input</strong>.</li><li>Complete the sample brief. Use <strong>Save draft</strong> if you want to return to it later in this browser.</li><li>Select <strong>Confirm my private input</strong> when you have checked your entries.</li></ol>
  </>:<>
   <p className="help-lede">Each traveller confirms their own availability, whole-trip ceiling and planning preferences.</p>
   <ol><li>Open the trip and select <strong>My private input</strong>.</li><li>Complete <strong>Your destination times</strong> and <strong>Your whole-trip budget</strong>.</li><li>Add shareable places, then describe private must-haves and flexible preferences.</li><li>Review the proposed planning requests and what may be shared.</li><li>Select <strong>Confirm my private summary</strong>.</li></ol>
   <HelpNote icon="lock" title="What the group sees">The group sees whether your input is pending or confirmed. Your raw budget limit, starting city and private notes stay private. Short planning requests you explicitly review are shared for itinerary planning.</HelpNote>
   <ExampleFigure kind="private"/>
   <details><summary><Question>Can the organiser see my budget?</Question></summary><p>No. The organiser and group see completion status, not your raw ceiling or private reasons.</p></details>
   <details><summary><Question>Can I change confirmed input?</Question></summary><p>Yes. Use <strong>Edit my confirmed answers</strong>, acknowledge the impact, then select <strong>Reopen my private input</strong>. The trip will need fresh planning and review.</p></details>
  </>;
  case'itinerary-decisions':return <>
   {shell==='demo'?<>
    <p className="help-lede">Use Plan for the Goa schedule and Decisions for individual choices.</p>
    <ol><li>Open <strong>Plan</strong> and select a day to read its stops, times and estimates.</li><li>Open <strong>Decisions</strong> to find open votes. You can also open a stop marked <strong>Decision pending</strong> and choose <strong>View decision</strong>.</li><li>Compare the options and submit your ballot when the vote is open. Select <strong>View in itinerary</strong> to return to the relevant day.</li><li>When you are ready to respond to the whole plan, choose <strong>Review and respond</strong> from the itinerary.</li></ol>
    <GuideVisual kind="decisions" demo/>
   </>:<>
    <p className="help-lede">Read the whole trip in Itinerary. Use Step decisions for votes about individual stops.</p>
    <ol><li>Open <strong>Itinerary</strong> and select a day. Check the route, local timing, assumptions and estimates.</li><li>Open a stop marked <strong>Decision pending</strong> and select <strong>View decision</strong>. To propose a change to an eligible stop, use <strong>Raise a concern about this step</strong>.</li><li>In <strong>Step decisions</strong>, compare the arrangements, check the deadline and submit your own ballot. Open <strong>Resolved decisions</strong> to see saved outcomes.</li><li>Choose <strong>View in itinerary</strong> to return to that stop. Under <strong>Review and lock this itinerary</strong>, check your estimate and requirement outcomes before selecting <strong>Confirm my personal review</strong>.</li><li>The organiser selects <strong>Lock resolved itinerary</strong> after everyone included reviews that version.</li></ol>
    <GuideVisual kind="decisions"/>
    <HelpNote icon="map" title="Find your trip tools">Use the sidebar on desktop or <strong>Trip menu</strong> on smaller screens. <strong>Overview → Trip passport</strong> shows planning progress. <strong>History</strong> shows earlier itinerary versions and decisions. Some older trips use a separate <strong>Review &amp; confirm</strong> section.</HelpNote>
   </>}
   <HelpNote icon="wallet" title="Prices are planning estimates">Estimated prices and availability need verification. Hard budgets and availability outrank votes, and silence never counts as approval.</HelpNote>
   <details><summary><Question>Why can’t I confirm?</Question></summary><p>Look for unresolved step decisions, an over-budget estimate, missing requirement checks or another traveller’s incomplete input.</p></details>
   <details><summary><Question>Does a popular vote override my limit?</Question></summary><p>No. A vote cannot override a hard budget, availability or required personal check.</p></details>
  </>;
  case'final-journey-booking':return shell==='demo'?<>
   <p className="help-lede">In the Goa sample, use Plan for the itinerary and Bookings for the fictional handoff.</p>
   <ol><li>Choose <strong>Review and respond</strong> from the itinerary to review the current sample version.</li><li>Once every included sample traveller is ready, the organiser can close the decision round in <strong>Decisions</strong>.</li><li>Open <strong>Bookings</strong> to see sample responsibilities and compare example provider offers.</li></ol>
   <HelpNote icon="lock" title="Fictional booking examples">The offers and booking reports are sample data. Use this view to explore how the handoff works.</HelpNote>
  </>:<>
   <p className="help-lede">After everyone included confirms the current itinerary and the organiser locks it, use <strong>Final journey</strong> to view your schedule by day.</p>
   <h3>Bookings</h3>
   <ol>
    <li>Open <strong>Bookings</strong> and choose a day. Use the provider links to check availability and final prices, then book directly with the provider.</li>
    <li>Choose <strong>Add booking details</strong> or <strong>Edit booking details</strong>. Record the status, provider, total paid and who booked. Add a reference or notes if needed. Save a payment covering several nights once and list the dates in the notes.</li>
   </ol>
   <h3>Payments</h3>
   <ol>
    <li>Open <strong>Payments</strong>. Booking details stay separate. Choose <strong>Add expense</strong> for trip costs or refunds, select the travellers sharing the cost, then split it equally or enter exact amounts.</li>
    <li>Use <strong>Edit expense</strong> to update its amount, payer or split. Editing a booking does not change these expenses.</li>
    <li>Send money outside Planzo, then use <strong>Settle up</strong> to record it. Balances update immediately. Either person can use <strong>Remove record</strong> to undo a mistaken entry.</li>
   </ol>
   <details><summary><Question>Why is Final journey unavailable?</Question></summary><p>Resolve open decisions, confirm the current itinerary and have the organiser lock it after all included travellers confirm.</p></details>
   <details><summary><Question>Are the shown prices live quotes?</Question></summary><p>Planzo shows planning estimates. Check current prices and availability with the provider.</p></details>
  </>;
  case'troubleshooting':return <>
   <p className="help-lede">Use the message on screen first; Planzo does not advertise a support channel in this prototype.</p>
   <ul><li><strong>Invitation unavailable:</strong> ask the organiser to check that it is Active and create a fresh link if needed.</li><li><strong>Email code rejected:</strong> use the newest code for the exact email address entered.</li><li><strong>Save did not complete:</strong> keep the form open and retry after the current action finishes.</li><li><strong>Shared trip looks out of date:</strong> select <strong>Refresh</strong> in the trip navigation.</li><li><strong>Cannot proceed:</strong> check the passport for planning progress. In shared trips, open <strong>Overview → Trip passport</strong> or <strong>Pact Passport</strong>.</li></ul>
   <GuideVisual kind="fixes"/>
   <details><summary><Question>Can I open Help while filling out a form?</Question></summary><p>Help in the top bar stays visible while you scroll. If a form has a Help link next to it, use that link to open the guide in a panel. Close the panel to return to the form, then save or confirm your entries.</p></details>
   {shell==='demo'&&<p className="caption">You are reading Help inside the fictional sample shell. Shared-app labels are documented accurately, but sample invitation, identity and storage behaviour is explicitly different.</p>}
  </>;
 }
}

function guideText(node:ReactNode):string {
 return Children.toArray(node).map(child=>{
  if(typeof child==='string'||typeof child==='number')return String(child);
  if(isValidElement<{children?:ReactNode}>(child))return guideText(child.props.children);
  return '';
 }).join(' ');
}

function HelpSearch({helpTopics,shell,onChoose}:{helpTopics:typeof topics;shell:'shared'|'demo';onChoose:(topic:HelpTopic)=>void}){
 const [query,setQuery]=useState('');
 const searchId=useId();
 const input=useRef<HTMLInputElement>(null);
 const tokens=query.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu)??[];
 const results=tokens.length?helpTopics.map(topic=>{
  const lead=(topic.label+' '+topic.summary).toLocaleLowerCase();
  const full=lead+' '+guideText(Guide({topic:topic.id,shell})).toLocaleLowerCase();
  const score=tokens.every(token=>full.includes(token))?1+tokens.filter(token=>lead.includes(token)).length:0;
  return {topic,score};
 }).filter(result=>result.score>0).sort((a,b)=>b.score-a.score):[];
 const pick=(topic:HelpTopic)=>{setQuery('');onChoose(topic);};
 return <form className="help-search" role="search" aria-label="Search Help" onSubmit={event=>{
  event.preventDefault();
  if(results.length)pick(results[0].topic.id);
 }}>
  <label className="zsr" htmlFor={searchId}>Search help topics</label>
  <div className="help-search-input"><HelpIcon name="search"/><input id={searchId} ref={input} type="search" placeholder="Search help topics" value={query} onChange={event=>setQuery(event.target.value)} onKeyDown={event=>{
   if(event.key==='Escape'&&query){event.preventDefault();event.stopPropagation();setQuery('');}
  }}/>{query&&<button type="button" className="help-search-clear" aria-label="Clear search" onClick={()=>{setQuery('');input.current?.focus();}}>×</button>}</div>
  {query.trim()&&<div className="help-search-results">
   <p role="status">{results.length?`${results.length} ${results.length===1?'guide':'guides'} found`:'No guides found. Try an invitation, code or booking.'}</p>
   {results.length>0&&<ul>{results.map(({topic})=><li key={topic.id}><button type="button" onClick={()=>pick(topic.id)}><span><strong>{topic.label}</strong><small>{topic.summary}</small></span><HelpIcon name="arrow-right"/></button></li>)}</ul>}
  </div>}
 </form>;
}

function PathButton({icon,label,active,onSelect}:{icon:HelpIconName;label:string;active:boolean;onSelect:()=>void}){
 return <button type="button" aria-pressed={active} onClick={onSelect}><HelpIcon name={icon}/>{label}</button>;
}

export function HelpPage({initialTopic='organise-trip',shell,onReturn,onSelect,allowWalkthrough=true}:{initialTopic?:string;shell:'shared'|'demo';onReturn:()=>void;onSelect?:(topic:HelpTopic)=>void;allowWalkthrough?:boolean}){
 const helpTopics=shell==='demo'?demoTopics:topics;
 const valid=helpTopics.some(x=>x.id===initialTopic)?initialTopic as HelpTopic:'organise-trip';
 const linkedWalkthrough=allowWalkthrough&&initialTopic==='walkthrough';
 const [selected,setSelected]=useState<HelpTopic>(valid),[walkthrough,setWalkthrough]=useState(linkedWalkthrough);
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const article=useRef<HTMLElement>(null),walkthroughTrigger=useRef<HTMLButtonElement>(null);
 const titleId=useId(),articleTitleId=useId();
 const activeIndex=helpTopics.findIndex(topic=>topic.id===selected);
 const activeTopic=helpTopics[activeIndex];
 useEffect(()=>setSelected(valid),[valid]);
 useEffect(()=>setWalkthrough(linkedWalkthrough),[linkedWalkthrough]);
 useEffect(()=>{
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>setReduced(preference.matches);
  preference.addEventListener('change',sync);
  return()=>preference.removeEventListener('change',sync);
 },[]);
 function closeWalkthrough(){
  setWalkthrough(false);
  if(linkedWalkthrough){
   onSelect?.(selected);
   requestAnimationFrame(()=>walkthroughTrigger.current?.focus());
  }
 }
 function select(topic:HelpTopic,focusArticle=false){
  setSelected(topic);
  onSelect?.(topic);
  requestAnimationFrame(()=>{
   if(focusArticle)article.current?.focus({preventScroll:true});
   article.current?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
  });
 }
 return <div className="help-page help-v5">
  <DotField stopped={reduced} surface=".help-v5"/>
  <section className="help-intro" aria-labelledby={titleId}>
   <div className="help-intro-copy">
    <div className="help-return"><button type="button" className="context-help-link context-help-button" onClick={onReturn}><HelpIcon name="arrow-left"/>Return to Planzo</button></div>
    <h1 id={titleId}>Help &amp; <span>documentation</span></h1>
    <p>Find guides for each step of your trip.</p>
    <div className="help-intro-actions">
     <HelpSearch helpTopics={helpTopics} shell={shell} onChoose={topic=>select(topic,true)}/>
    </div>
   </div>
   <HelpHeroArt/>
  </section>
  {walkthrough&&<InPlacePanel title="Three steps through Planzo" className="help-walkthrough-panel" onClose={closeWalkthrough}><ol className="walkthrough-steps"><li><span>1</span><div><h3>My private input</h3><p>Open My private input, complete your own dates, whole-trip budget and preferences, then confirm your summary.</p></div></li><li><span>2</span><div><h3>{shell==='demo'?'Plan':'Itinerary'}</h3><p>Select a day to read its schedule. Open a pending stop and choose View decision to compare the options.</p></div></li><li><span>3</span><div><h3>Review the plan</h3><p>{shell==='demo'?'Return to Plan and select Review and respond for the current version.':'Return to Itinerary and open Review and lock this itinerary to check your estimate and confirm your personal review.'}</p></div></li></ol></InPlacePanel>}
  <Card className="help-map">
   <div className="help-map-heading">
    <div className="help-journey-title"><span className="help-icon-tile"><HelpIcon name="route"/></span><h2>Your Planzo journey</h2></div>
    {allowWalkthrough&&<button type="button" className="help-walkthrough-action" ref={walkthroughTrigger} onClick={()=>setWalkthrough(true)}>Three-step walkthrough <HelpIcon name="arrow-right"/></button>}
   </div>
   <div className="help-journey-steps">
    <div className="help-starts">
     <div className={selected==='organise-trip'?'selected':''}>
      <div className="help-branch-heading"><span className="help-icon-tile"><HelpIcon name="users"/></span><strong>Organiser</strong></div>
      <div className="help-path"><PathButton active={selected==='organise-trip'} icon="calendar" label="Create a trip" onSelect={()=>select('organise-trip')}/><HelpRoute/><PathButton active={selected==='organise-trip'} icon="users" label="Invite travellers" onSelect={()=>select('organise-trip')}/></div>
     </div>
     <div className={selected==='join-trip'?'selected':''}>
      <div className="help-branch-heading"><span className="help-icon-tile sand"><HelpIcon name="users"/></span><strong>Traveller</strong></div>
      <div className="help-path"><PathButton active={selected==='join-trip'} icon="link" label="Open the invite" onSelect={()=>select('join-trip')}/><HelpRoute/><PathButton active={selected==='join-trip'} icon="mail" label="Verify your email" onSelect={()=>select('join-trip')}/></div>
     </div>
    </div>
    <HelpRoute merge/>
    <div className="help-flow-label"><span aria-hidden="true"/><strong>Shared journey</strong><span aria-hidden="true"/></div>
    <div className="help-shared-path" role="group" aria-label="Shared journey">{journey.map((step,index)=><div key={step.label}>
     <button type="button" aria-pressed={selected===step.topic} onClick={()=>select(step.topic)}><HelpIcon name={step.icon}/><span className="help-step-label">{step.label}</span></button>
     {index<journey.length-1&&<HelpRoute/>}
    </div>)}</div>
   </div>
  </Card>
  <div className="help-content">
   <nav className="help-topics" aria-label="Help topics" style={{'--topic-index':activeIndex} as CSSProperties}>{helpTopics.map(topic=><button type="button" key={topic.id} className={selected===topic.id?'active':''} aria-current={selected===topic.id?'page':undefined} onClick={()=>select(topic.id)}><span className="help-topic-icon"><HelpIcon name={topic.icon}/></span><span className="help-topic-copy"><strong>{topic.label}</strong><span>{topic.summary}</span></span><span className="help-topic-chevron"><HelpIcon name="chevron-right"/></span></button>)}</nav>
   <article className="card help-article" key={selected} ref={article} tabIndex={-1} aria-labelledby={articleTitleId}>
    <div className="help-article-heading"><span className="help-heading-icon"><HelpIcon name={activeTopic.icon}/></span><h2 id={articleTitleId}>{activeTopic.label}</h2>
     <div className="help-topic-art" aria-hidden="true"><HelpIllustration name={activeTopic.art}/>{selected==='final-journey-booking'&&shell==='shared'&&<HelpIllustration name="payments" className="help-payments-art"/>}</div>
    </div>
    <Guide topic={selected} shell={shell}/>
   </article>
  </div>
 </div>;
}
