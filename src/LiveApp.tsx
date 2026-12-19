import { useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { Brief, Person, Trip } from './domain';
import { Actions, Badge, Button, Card, DestinationCover, Field, Icon, Note } from './ui';
import { TripSetup } from './TripSetup';
import {TripControls} from './TripControls';
import {TripDetailsEditor} from './TripDetailsEditor';
import {SignupConfirmation} from './SignupConfirmation';
import {SignInExperience,SignupExperience} from './SignupExperience';
import {LiveHistory} from './LiveHistory';
import { Preferences } from './preferences';
import { api, asTrip, callbackUrl, invitationToken, invitationUrl, readableError, serializeBrief, supabase } from './backend';
import type { Invite, TripSummary, Workspace } from './backend';
import { readAuthReturn, resolveAuthReturn } from './authReturn';
import {LivePlanning} from './LivePlanning';
import {LiveBookings,LiveMilestones} from './LiveBookings';
import {planStage} from './planningBackend';
import {interpretPreferences} from './aiBackend';
import {LivePrivatePlanning} from './LivePrivatePlanning';
import {AppHeader,ProfileAvatar} from './AppHeader';
import {SignedInHome} from './SignedInHome';
import type {TripBucket} from './SignedInHome';
import {Glyph,LandingPage,Logo} from './LandingPage';
import {HelpIcon, HelpIllustration} from './HelpArtwork';
import {ColorIcon} from './ColorIcon';
import {PageDots, RecoveryAside, RecoverySteps, UtilityAside, UtilityNote, UtilityPage, UtilityTitle} from './UtilityPages';
import panjimBanner from './panjim-destination-banner.svg';
import {InPlacePanel} from './InPlacePanel';
import {DeadlineAlerts} from './DeadlineAlerts';
import {TripPassport} from './TripPlanningProgress';
import {TripProgressPanel} from './TripProgressPanel';
import {TripWorkspaceHeader,TripWorkspaceNav} from './TripWorkspaceNav';
import {ContextHelpLink,HelpPage,helpHref} from './Help';
import {PrivacyPolicy} from './PrivacyPolicy';
import {MilestoneProvider,useMilestone} from './MilestoneCelebration';

const readRoute=()=>location.hash.replace(/^#\/?/,'').split('/');
function RememberInvite(token:string){try{sessionStorage.setItem('planzo.pending-invite',token);}catch{}}
function pendingInvite(){try{return sessionStorage.getItem('planzo.pending-invite')||'';}catch{return '';}}
const signupIntentKey='planzo.signup-create';
function rememberSignupIntent(email:string){
  try{
    if(email)sessionStorage.setItem(signupIntentKey,email.toLowerCase());
    else sessionStorage.removeItem(signupIntentKey);
  }catch{}
}
function signupTripRequested(email:string|undefined){
  try{return Boolean(email)&&sessionStorage.getItem(signupIntentKey)===email?.toLowerCase();}
  catch{return false;}
}

function ProfileSettings({person,email,verified,onCancel,onSave}:{
 person:Person;email?:string;verified:boolean;onCancel:()=>void;onSave:(name:string)=>Promise<void>;
}){
 const [name,setName]=useState(person.name),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const inFlight=useRef(false);
 const trimmed=name.trim();
 async function submit(){
  if(inFlight.current||!trimmed||trimmed===person.name)return;
  inFlight.current=true;
  setSaving(true);
  setError('');
  try{await onSave(trimmed);}
  catch(error){setError(readableError(error));}
  finally{inFlight.current=false;setSaving(false);}
 }
 return <UtilityPage title="Profile" accent="settings" intro="Manage the name your fellow travellers see across shared trips." back="Back to trips" onBack={onCancel}
  aside={<UtilityAside icon="shield" title="Account privacy" art="privacy-lock">
   <UtilityNote icon="lock" title="Private trip inputs">Your budget ceiling and starting city stay out of the shared itinerary.</UtilityNote>
   <UtilityNote icon="wallet" title="Shared ledger">Included travellers can see booking and expense updates.</UtilityNote>
   <a className="utility-back" href="#/privacy">Read privacy policy <HelpIcon name="arrow-right"/></a>
  </UtilityAside>}>
  <UtilityTitle icon="users" title="Traveller identity"/>
  {email&&verified&&<span className="utility-state-pill">Email verified</span>}
  <form className="stack" onSubmit={event=>{event.preventDefault();void submit();}}>
   <div className="profile-settings-preview"><ProfileAvatar name={trimmed||person.name}/><div><strong>{trimmed||person.name}</strong><p className="muted">This is the name your trip group sees.</p></div></div>
   <Field label="Display name"><input value={name} onChange={event=>setName(event.target.value)} required maxLength={50} autoComplete="name" disabled={saving}/></Field>
   {email&&<Field label="Sign-in email"><input value={email} type="email" readOnly/></Field>}
   {error&&<p className="form-error" role="alert">{error}</p>}
   <Actions><Button type="submit" disabled={saving||!trimmed||trimmed===person.name}>{saving?'Saving…':'Save changes'}</Button>{name!==person.name&&<Button variant="secondary" onClick={()=>{setName(person.name);setError('');}} disabled={saving}>Revert</Button>}<Button variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button></Actions>
  </form>
 </UtilityPage>;
}

export default function LiveApp(){
  return <MilestoneProvider><LiveAppWorkspace/></MilestoneProvider>;
}
function LiveAppWorkspace(){
  const celebrate=useMilestone(),priorStage=useRef<{id:string;stage:string;user:string}|null>(null);
  const [route,setRoute]=useState(readRoute),[session,setSession]=useState<Session|null>(null),[loadingAuth,setLoadingAuth]=useState(true);
  const [profile,setProfile]=useState<Person|null>(null),[trips,setTrips]=useState<TripSummary[]>([]),[workspace,setWorkspace]=useState<Workspace|null>(null);
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState('');
  const [tripBucket,setTripBucket]=useState<TripBucket>('active');
  const [tripListReady,setTripListReady]=useState(false);
  const [authMode,setAuthMode]=useState(''),[invites,setInvites]=useState<Invite[]>([]),[freshInvite,setFreshInvite]=useState<Invite|null>(null),[shareOpen,setShareOpen]=useState(false);
  const performing=useRef(false),profileReturn=useRef<string[]>(['home']);
  const activeUser=useRef<string|null>(null),createId=useRef(crypto.randomUUID());
  const authReturn=useRef(readAuthReturn(location.search,location.hash)),recoveryVerified=useRef(false);
  const uid=session?.user.id||null;
  const go=(...parts:string[])=>{setError('');setNotice('');location.hash='/'+parts.join('/');};
  useEffect(()=>{const change=()=>{setRoute(readRoute());window.scrollTo(0,0);};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change);},[]);
  useEffect(()=>{
    let cancelled=false;
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event,s)=>{
      if(cancelled)return;
      activeUser.current=s?.user.id||null;setSession(s);
      if(event==='PASSWORD_RECOVERY'){recoveryVerified.current=true;setAuthMode('reset');}
      if(event==='SIGNED_OUT'){recoveryVerified.current=false;setAuthMode('');setWorkspace(null);setProfile(null);setTrips([]);setInvites([]);setFreshInvite(null);}
    });
    supabase.auth.getSession().then(({data,error})=>{
      if(cancelled)return;
      activeUser.current=data.session?.user.id||null;setSession(data.session);setLoadingAuth(false);
      if(authReturn.current.callback){
        const result=resolveAuthReturn(authReturn.current,recoveryVerified.current,Boolean(error));
        setAuthMode(result.reset?'reset':'');if(result.message)setError(result.message);
        let nextRoute=result.route;
        const user=data.session?.user;
        if(!nextRoute&&!result.reset&&new URLSearchParams(location.search).get('auth')==='confirmed'&&
          user?.email_confirmed_at&&signupTripRequested(user.email)){
          const token=pendingInvite();
          nextRoute=token?'join/'+token:'setup';
          rememberSignupIntent('');
        }
        const hash=nextRoute?'#/'+nextRoute:location.hash.startsWith('#/')?location.hash:'';
        history.replaceState(null,'',location.pathname+hash);setRoute(readRoute());
      }else if(error)setError(error.message);
    }).catch(e=>{if(!cancelled){setError(readableError(e));setLoadingAuth(false);}});
    return()=>{cancelled=true;subscription.unsubscribe();};
  },[]);
  useEffect(()=>{
    setProfile(null);setTrips([]);setTripListReady(false);setWorkspace(null);setInvites([]);setFreshInvite(null);
    if(!uid)return;
    let cancelled=false;
    (async()=>{
      const data=await api<{profile:Person;trips:TripSummary[]}>('list');
      if(!cancelled){setProfile(data.profile);setTrips(data.trips);setTripListReady(true);}
    })().catch(e=>{if(!cancelled)setError(readableError(e));});
    return()=>{cancelled=true;};
  },[uid]);
  const tripId=route[0]==='trip'?route[1]:'';
  const activeTrip=useRef(tripId),workspaceRead=useRef(0);
  activeTrip.current=tripId;
  async function refreshTrip(id=tripId){
    const requestedUser=uid,sequence=++workspaceRead.current;
    const data=await api<Workspace>('workspace',{trip_id:id});
    if(activeUser.current===requestedUser&&activeTrip.current===id&&sequence===workspaceRead.current)setWorkspace(data);
    return data;
  }
  useEffect(()=>{
    setWorkspace(null);setInvites([]);setFreshInvite(null);
    if(!uid||!tripId)return;
    let cancelled=false;
    const refresh=()=>refreshTrip(tripId).catch(e=>{if(!cancelled)setError(readableError(e));});
    void refresh();
    // Focus/visibility refresh and periodic reads keep other devices current without private-data broadcast.
    const onFocus=()=>{if(document.visibilityState==='visible')void refresh();};
    window.addEventListener('focus',onFocus);document.addEventListener('visibilitychange',onFocus);
    const timer=window.setInterval(onFocus,15000);
    return()=>{cancelled=true;clearInterval(timer);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onFocus);};
  },[uid,tripId]);
  async function perform(fn:()=>Promise<void>){if(performing.current)return;performing.current=true;setBusy(true);setError('');try{await fn();}catch(e){setError(readableError(e));}finally{performing.current=false;setBusy(false);}}
  async function copyInvitationLink(token:string){
    let timeout:number|undefined;
    setNotice('If automatic copying is unavailable, select and copy the invitation link above.');
    try{
      if(!navigator.clipboard?.writeText)return;
      await Promise.race([navigator.clipboard.writeText(invitationUrl(token)),new Promise<never>((_,reject)=>{
        timeout=window.setTimeout(()=>reject(Error('Clipboard unavailable')),3000);
      })]);
      setNotice('Invitation link copied.');
    }catch{setNotice('Select and copy the invitation link above. Automatic copying is unavailable in this browser.');}
    finally{window.clearTimeout(timeout);}
  }
  async function loadInvites(){if(!tripId)return;const requestedTrip=tripId,requestedUser=uid;const data=await api<Invite[]>('list_invites',{trip_id:requestedTrip});const current=readRoute();if(activeUser.current===requestedUser&&current[0]==='trip'&&current[1]===requestedTrip)setInvites(data);}
  useEffect(()=>{if(tripId&&workspace?.trip.id===tripId&&workspace.members.find(m=>m.id===uid)?.role==='organiser')void loadInvites().catch(e=>setError(readableError(e)));},[tripId,workspace?.members.length,uid]);
  const view=route[0]||'home';
  const signedHome=view==='home'&&Boolean(session)&&authMode!=='reset'&&!loadingAuth;
  const signInView=(view==='signin'||view==='emailcode')&&authMode!=='reset'&&!loadingAuth;
  const accountView=signInView||(view==='signup'&&authMode!=='reset'&&!loadingAuth);
  const confirmationRoute=view==='signup'&&route[1]==='confirm';
  const startsTrip=view==='signup'&&(route[1]==='create'||confirmationRoute&&route[2]==='create');
  const utilityView=authMode==='reset'||['join','profile','recovery','reset'].includes(view);
  const person=profile||(session?{id:session.user.id,name:'Traveller'}:null);
  const ownMember=workspace?.members.find(m=>m.id===uid);
  useEffect(()=>{
    if(!workspace||!uid)return;
    const previous=priorStage.current;
    if(previous?.id===workspace.trip.id&&previous.user===uid&&previous.stage!=='agreed'&&workspace.trip.stage==='agreed'&&ownMember?.included)
      celebrate({kind:'locked',userId:uid,tripId:workspace.trip.id,version:workspace.trip.revision});
    priorStage.current={id:workspace.trip.id,stage:workspace.trip.stage,user:uid};
  },[workspace?.trip.id,workspace?.trip.stage,workspace?.trip.revision,uid]);
  const heading=view==='setup'?'A good trip starts here.':'Make room for everyone.';
  const lockedTrip=workspace?.trip.stage==='agreed';
  const instruction=authMode==='reset'?'Choose and confirm your new password.':view==='trip'&&workspace?.trip.removal_kind?.startsWith('deleted_')?'This trip is deleted. Its saved details are read-only. The organiser can restore it from Deleted trips.':view==='trip'&&workspace?.trip.stage==='archived'?'This trip is archived. Read its saved details or History; the organiser can restore it from Archived trips.':view==='trip'&&workspace?.trip.stage==='postponed'?'This trip is postponed. Read the saved plan and decisions in History.':view==='trip'?({preferences:ownMember?.confirmed?'Review your saved private answers. Reopen them only if they need to change.':'Choose your dates, enter your limits and confirm only after checking them.',plan:lockedTrip?'':'Check the itinerary and its missing steps before sharing it for review.',voting:lockedTrip?'Read the saved step decisions. This itinerary is locked.':'Compare the feasible choices and submit your own vote.',review:'Review your complete estimate and respond to the current plan.',payments:'',bookings:workspace?.trip.workflow_version===2?(lockedTrip?'':'Finish the itinerary to open Bookings.'):'Assign responsibilities, check providers and update only your own tasks.',journey:'',history:''}[route[2]]??(lockedTrip?'':ownMember?.confirmed?'Check group progress and review the itinerary when everyone is ready.':'Check the dates and group progress, then add your private input.')):
    view==='setup'?'Enter the trip basics. Apply date and time changes before creating the trip.':view==='join'?'Use your invitation and verify your email to join the group.':view==='recovery'?'Request and verify your recovery code to choose a new password.':'';
  async function reloadTripList(){
    const user=uid;
    const data=await api<{profile:Person;trips:TripSummary[]}>('list');
    if(activeUser.current!==user)return;
    setTrips(data.trips);setTripListReady(true);
  }
  useEffect(()=>{if(uid&&view==='home')void reloadTripList().catch(e=>setError(readableError(e)));},[uid,view]);
  async function saveBrief(brief:Brief,confirm:boolean,expectedRevision:number){
    if(!workspace)throw Error('Reload your trip before saving.');
    const result=await api<{revision:number}>('save_brief',{trip_id:tripId,brief:serializeBrief(brief),confirm,acknowledged:confirm,
      expected_revision:expectedRevision,request_id:crypto.randomUUID()});
    await refreshTrip();setNotice(confirm?'Your private input is confirmed and saved.':'Your private draft is saved. Confirm it when you are ready.');
    return result.revision;
  }
  const rememberHelpReturn=()=>{try{if(view!=='help')sessionStorage.setItem('planzo.help-return.shared',location.hash||'#/home');}catch{}};
  const openHelp=()=>{rememberHelpReturn();go('help','organise-trip');};
  const openWalkthrough=()=>{rememberHelpReturn();go('help','walkthrough');};
  const returnFromHelp=()=>{let target='#/home';try{target=sessionStorage.getItem('planzo.help-return.shared')||target;sessionStorage.removeItem('planzo.help-return.shared');}catch{}location.hash=target;};
  const showReminder = uid && session?.user.email_confirmed_at && view !== 'help' && view !== 'privacy';
  const signedSetup=view==='setup'&&Boolean(person);
  const tripWorkspace=view==='trip'&&Boolean(session);
  const header = <AppHeader brandMark={view==='help'||view==='privacy'||signedHome||signedSetup||tripWorkspace||utilityView?<Logo/>:undefined} name={session ? profile?.name || 'Signed in' : undefined} busy={busy}
    reminder={showReminder ? <DeadlineAlerts key={uid} userId={uid} tripId={tripId} revision={workspace?.trip.revision}/> : undefined}
    onHome={() => go('home')} onHelp={() => openHelp()} onSignIn={() => go('signin')}
    onProfile={() => {if(view!=='profile'){profileReturn.current=route[0]?[...route]:['home'];go('profile');}}}
    onSignOut={() => void perform(async () => {
      const {error} = await supabase.auth.signOut();
      if (error) throw error;
      go('home');
    })}/>;
  const skipLink = <a className="skip-link" href="#main" onClick={event => {
    event.preventDefault();
    document.getElementById('main')?.focus();
  }}>Skip to content</a>;
  if (view === 'help' || view === 'privacy') return <>
    {skipLink}
    {header}
    <main id="main" tabIndex={-1} className={'public-shell live-shell ' + (view === 'help' ? 'help-shell' : 'privacy-shell')}>
      {view === 'help' ? <HelpPage shell="shared" initialTopic={route[1]} onReturn={returnFromHelp}
        onSelect={topic => history.replaceState(null, '', helpHref(topic))}/> : <PrivacyPolicy section={route[1]}/>}
    </main>
    <PublicFooter/>
  </>;
  return <>
    {skipLink}
    {header}
    <main id="main" tabIndex={-1} className={'public-shell live-shell' + (view === 'home' && !session ? ' welcome-shell' : accountView ? ' signup-shell' : signedHome ? ' signed-home-shell' : signedSetup ? ' trip-setup-shell' : tripWorkspace ? ' trip-workspace-shell' : utilityView ? ' utility-shell' : '')}>{!signedHome&&!accountView&&!signedSetup&&!utilityView&&view!=='trip'&&!(view==='home'&&!session)&&<div className="page-heading"><h1>{heading}</h1>{instruction&&<p>{instruction}</p>}</div>}
      {tripWorkspace&&<PageDots surface=".trip-workspace-shell"/>}
      {error&&!signInView&&<div className="form-error" role="alert">{error}</div>}{notice&&<p className="notice" role="status">{notice}</p>}
      {loadingAuth?<Card title="Restoring your session…"><p>Please wait while Planzo checks your sign-in.</p></Card>:
      authMode==='reset'?<Auth mode="reset" onResetCancel={()=>void perform(async()=>{
        const {error}=await supabase.auth.signOut({scope:'local'});if(error)throw error;
        recoveryVerified.current=false;setAuthMode('');go('signin');
      })} onDone={()=>{recoveryVerified.current=false;setAuthMode('');go('home');setNotice('Your password is updated. You can sign out and sign in with your new password.');}} go={go}/>:
      view==='profile'?(session?(profile?<ProfileSettings key={uid} person={profile} email={session.user.email} verified={Boolean(session.user.email_confirmed_at)}
        onCancel={()=>go(...profileReturn.current)}
        onSave={async name=>{
          const saved=await api<Person>('profile',{name});
          if(activeUser.current===uid){
            setProfile(saved);
            if(readRoute()[0]==='profile'){go(...profileReturn.current);setNotice('Display name updated.');}
          }
        }}/>:<p role="status">Loading your profile…</p>):<Card title="Sign in to open your profile"><Button onClick={()=>go('signin')}>Sign in</Button></Card>):
      view==='join'?<GuestJoin key={route[1]||'join'} onHome={()=>go('home')} onSignIn={()=>go('signin')} session={session} signedInName={profile?.name} initialToken={route[1]||pendingInvite()} onJoined={id=>{go('trip',id);void api<{profile:Person;trips:TripSummary[]}>('list').then(d=>{setProfile(d.profile);setTrips(d.trips);});}}/>:
      (view==='recovery'||view==='reset')?<Recovery onVerified={()=>{recoveryVerified.current=true;setAuthMode('reset');go('reset');}} go={go}/>:
      (view==='signin'||view==='emailcode')?<SignInExperience method={view} onMethod={go} error={error} onHome={()=>go('home')}
        onHelp={openHelp} onJoin={()=>go('join')} onSignup={()=>go('signup')}>
        {view==='emailcode'?<EmailCodeSignIn onDone={()=>{const token=pendingInvite();token?go('join',token):go('home');}}/>:
          <Auth key={view} mode={view} go={go} onDone={()=>{const token=pendingInvite();token?go('join',token):go('home');}}/>}
      </SignInExperience>:
      view==='signup'?<Auth key={startsTrip?'signup-create':'signup'} mode={view} startsTrip={startsTrip} confirmationRoute={confirmationRoute} onHelp={openHelp} go={go}
        onDone={()=>{const token=pendingInvite();token?go('join',token):go(startsTrip?'setup':'home');}}/>:
      view==='setup'&&person?<TripSetup experience person={person} busy={busy} onCancel={()=>go('home')} onSave={details=>{void perform(async()=>{
        const name=details.name?.trim();if(!name)throw Error('Enter a trip name.');
        const result=await api<{trip_id:string}>('create_trip',{request_id:createId.current,name,destination:details.destination,
          minimum:details.minimum,tentative_days:details.tentativeDays,deadline:details.deadline+'T23:59:00+05:30',windows:details.windows?.map(w=>({...w,start:w.start+':00+05:30',end:w.end+':00+05:30'}))});
        if(activeUser.current!==person.id)return;
        createId.current=crypto.randomUUID();
        go('trip',result.trip_id);
        celebrate({kind:'created',userId:person.id,tripId:result.trip_id});
        const data=await api<{profile:Person;trips:TripSummary[]}>('list');
        if(activeUser.current===person.id)setTrips(data.trips);
      });}}/>:
      view==='trip'&&session?(workspace&&person?<div className={'shared-trip-workspace '+(['preferences','review','journey'].includes(route[2])?'focused':'')} data-workspace-view={route[2]||'overview'}>
        <TripWorkspaceNav workspace={workspace} tab={route[2]||''} busy={busy} go={tab=>tab==='all-trips'?go('home'):tab?go('trip',tripId,tab):go('trip',tripId)} onRefresh={()=>void perform(async()=>{await refreshTrip();setNotice('Showing the latest saved trip.');})}/>
        <div className="shared-trip-main"><TripWorkspaceHeader workspace={workspace} instruction={instruction}/>
        {workspace.trip.workflow_version===2&&['preferences','plan','voting','review','bookings','payments','journey','history'].includes(route[2])?<LivePrivatePlanning key={tripId+uid} workspace={workspace} userId={person.id} tab={route[2]} target={route[3]} onRefresh={()=>refreshTrip()} go={(tab,target)=>target?go('trip',tripId,tab,target):go('trip',tripId,tab)}/>:
        route[2]==='history'?<LiveHistory workspace={workspace}/>:
        route[2]==='preferences'?<Preferences key={tripId+uid} trip={asTrip(workspace,person)} personId={person.id} live readOnly={workspace.trip.stage==='archived'} savedRevision={workspace.own_brief?.revision||0} onSave={saveBrief} onInterpret={interpretPreferences} onDone={()=>go('trip',tripId)}/>:
        route[2]==='bookings'?<LiveBookings key={tripId+uid} workspace={workspace} userId={person.id} onRefresh={()=>refreshTrip()} go={tab=>go('trip',tripId,tab)}/>:
        ['plan','voting','review'].includes(route[2])?<LivePlanning key={tripId+uid} workspace={workspace} person={person} tab={route[2]} onRefresh={()=>refreshTrip()} go={tab=>go('trip',tripId,tab)}/>:
        <TripProgressPanel key={tripId+uid} workspace={workspace} userId={person.id} go={tab=>go('trip',tripId,tab)} tools={<>
          {ownMember?.role==='organiser'?<><section className="trip-share-card">
            <span><HelpIcon name="link"/></span>
            <div><h2>Share invite</h2><p>Bring your group into the trip.</p></div>
            <Button variant="secondary" onClick={()=>setShareOpen(true)}>Share</Button>
          </section>{shareOpen&&<InPlacePanel title="Invite your friends" onClose={()=>setShareOpen(false)}>{notice&&<p className="notice" role="status">{notice}</p>}<Card tone="mint"><p>Friends verify their email with a code. They do not need a password or a separate signup form.</p>
            <Button disabled={busy||workspace.trip.stage!=='collecting'} onClick={()=>perform(async()=>{const result=await api<Invite>('create_invite',{trip_id:tripId});setFreshInvite(result);await loadInvites();})}>Create invitation link</Button>
            {freshInvite?.token&&<><Field label="Invitation link"><input readOnly value={invitationUrl(freshInvite.token)}/></Field><Button variant="secondary" onClick={()=>void copyInvitationLink(freshInvite.token!)}>Copy invitation</Button><p className="caption">Expires {new Date(freshInvite.expires_at).toLocaleString('en-IN')}. Copy it now; only its secure hash is stored.</p></>}
            {invites.map(i=><div className="invite-row" key={i.id}><span>{i.revoked_at?'Revoked':new Date(i.expires_at)<new Date()?'Expired':'Active'} · {new Date(i.expires_at).toLocaleDateString('en-IN')}</span>
              {!i.revoked_at&&new Date(i.expires_at)>new Date()&&<Button variant="ghost" disabled={busy} onClick={()=>perform(async()=>{await api('revoke_invite',{trip_id:tripId,invite_id:i.id});if(freshInvite?.id===i.id)setFreshInvite(null);await loadInvites();})}>Revoke</Button>}</div>)}
          </Card></InPlacePanel>}</>:null}
          {workspace.trip.workflow_version===2?<TripPassport key={tripId+uid} workspace={workspace} userId={person.id} go={tab=>go('trip',tripId,tab)}/>:<LiveMilestones tripId={tripId} revision={workspace.trip.revision}/>}
        </>}>
          <Card title="Your group" titleIcon="people" className="trip-group-card" sub={workspace.members.length+' joined · minimum '+workspace.trip.minimum_group_size}>
          <dl className="trip-overview-meta">
            <div><dt>Response deadline</dt><dd>{new Date(workspace.trip.response_deadline).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</dd></div>
            <div><dt>Tentative duration</dt><dd>{workspace.trip.tentative_days??3} days</dd></div>
          </dl>
          <DestinationCover key={workspace.trip.id+":"+workspace.trip.destination} tripId={workspace.trip.id} destination={workspace.trip.destination} compact showLabel={false}/>
          {workspace.members.map(m=><div className="member-row" key={m.id}><strong className="trip-member-name"><ProfileAvatar name={m.name}/>{m.name}{m.id===uid?' · you':''}</strong>{m.role==='organiser'&&<span>Organiser</span>}{!m.included&&<span>Observer</span>}<Badge tone={m.confirmed?'positive':'pending'}>{m.confirmed?'Input confirmed':m.revision?'Draft saved':'Input pending'}</Badge></div>)}
          <Button onClick={()=>go('trip',tripId,'preferences')}>{workspace.trip.stage==='archived'?'View my saved input':ownMember?.confirmed?'Review my private input':'Add my private input'}</Button>
          {ownMember?.role==='organiser'&&workspace.trip.workflow_version===2&&!['archived','postponed'].includes(workspace.trip.stage)&&<TripDetailsEditor key={tripId+':'+workspace.trip.revision} workspace={workspace} person={person} onSaved={async()=>{await reloadTripList();await refreshTrip();}}/>}
          <TripControls trip={{...workspace.trip,role:ownMember?.role||'member'}} onDone={async()=>{await reloadTripList();go('home');}}/></Card>
        </TripProgressPanel>}
      </div></div>:<Card title="Opening your shared trip…"><p>If this takes longer than expected, use Home and reopen the trip.</p><Button onClick={()=>go('home')}>Home</Button></Card>):
      session?<SignedInHome key={uid} trips={trips} bucket={tripBucket} loading={!tripListReady&&!error}
        loadFailed={Boolean(!tripListReady&&error)} onBucket={setTripBucket} onCreate={()=>go('setup')}
        onJoin={()=>go('join')} onOpen={id=>go('trip',id)} onRefresh={reloadTripList} onWalkthrough={openWalkthrough}/>:
      <LandingPage onCreate={()=>go('signup','create')} onJoin={()=>go('join')} onSignIn={()=>go('signin')} onWalkthrough={openWalkthrough}/>}
      {busy&&<p role="status">Saving your request…</p>}
    </main><PublicFooter onWalkthrough={signedHome||signedSetup||tripWorkspace||utilityView?openWalkthrough:undefined}/>
  </>;
}

function PublicFooter({onWalkthrough}:{onWalkthrough?:()=>void}={}){
  return <footer className="app-footer">
    <span>{onWalkthrough?'Planzo · Collaborative group trip planning':'Planzo'}</span>
    {onWalkthrough?<div><button type="button" onClick={onWalkthrough}>Help &amp; walkthrough</button><a href="#/privacy">Privacy policy</a></div>:<a href="#/privacy">Privacy policy</a>}
  </footer>;
}

function Auth({mode,onDone,go,startsTrip=false,confirmationRoute=false,onHelp,onResetCancel}:{
  mode:string;onDone:()=>void;go:(...parts:string[])=>void;startsTrip?:boolean;confirmationRoute?:boolean;onHelp?:()=>void;onResetCancel?:()=>void;
}){
  const [signupCode,setSignupCode]=useState(''),[confirmationNote,setConfirmationNote]=useState('');
  const [name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[repeat,setRepeat]=useState('');
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[sent,setSent]=useState(false);
  const [showPassword,setShowPassword]=useState(false);
  async function submit(e:React.SubmitEvent<HTMLFormElement>){e.preventDefault();setError('');setBusy(true);try{
    if(mode==='signup'){
      if(!name.trim())throw Error('Enter your name.');
      const {error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{display_name:name.trim()},emailRedirectTo:callbackUrl('confirmed')}});if(error)throw error;rememberSignupIntent(startsTrip?email.trim():'');setShowPassword(false);setSignupCode('');setConfirmationNote('');setSent(true);go('signup','confirm',...(startsTrip?['create']:[]));
    }else if(mode==='reset'){
      if(password!==repeat)throw Error('The passwords do not match.');
      const {error}=await supabase.auth.updateUser({password});if(error)throw error;onDone();
    }else{
      const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;onDone();
    }
  }catch(e){setError(readableError(e));}finally{setBusy(false);}}
  async function confirmSignup(e:React.SubmitEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');try{const {data,error}=await supabase.auth.verifyOtp({email:email.trim(),token:signupCode,type:'email'});if(error)throw error;if(!data.session||!data.user?.email_confirmed_at)throw Error('Email confirmation is not complete. Use the newest confirmation code.');setSignupCode('');rememberSignupIntent('');onDone();}catch(e){setError(readableError(e));}finally{setBusy(false)}}
  async function resendSignup(){setBusy(true);setError('');try{if(!email.trim())throw Error('Enter your email address first.');const {error}=await supabase.auth.resend({type:'signup',email:email.trim(),options:{emailRedirectTo:callbackUrl('confirmed')}});if(error)throw error;setSignupCode('');setConfirmationNote('A new confirmation email was requested. Use its newest code.');}catch(e){setError(readableError(e));}finally{setBusy(false)}}
  if(mode==='signup')return <SignupExperience startsTrip={startsTrip} verifying={confirmationRoute} onHome={()=>go('home')}
    onSignIn={()=>go('signin')} onJoin={()=>go('join')} onHelp={onHelp??(()=>go('help','organise-trip'))}>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {confirmationRoute?<SignupConfirmation email={email} onEmail={sent?undefined:setEmail} code={signupCode} notice={confirmationNote} busy={busy}
      onCode={setSignupCode} onVerify={e=>void confirmSignup(e)} onResend={()=>void resendSignup()}
      onChangeEmail={()=>{setSent(false);setSignupCode('');setConfirmationNote('');setError('');rememberSignupIntent('');go('signup',...(startsTrip?['create']:[]));}}/>:
      <form onSubmit={submit}>
        <fieldset disabled={busy} className="auth-fields signup-form">
          <Field label="Your name"><input required maxLength={50} autoComplete="given-name" placeholder="e.g. Maya" value={name} onChange={e=>setName(e.target.value)}/></Field>
          <Field label="Email address"><input type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></Field>
          <div className="signup-password">
            <Field label="Password" hint="Use at least 12 characters."><input type={showPassword?'text':'password'} required minLength={12} maxLength={128} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></Field>
            <button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(value=>!value)}>{showPassword?'Hide':'Show'}</button>
          </div>
          <Button type="submit" disabled={busy}>{busy?'Creating account…':'Create account'}<Glyph name="arrow"/></Button>
        </fieldset>
      </form>}
  </SignupExperience>;
  if(mode==='signin')return <div className="signin-panel">
    {error&&<p className="form-error" role="alert">{error}</p>}
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="auth-fields signup-form">
        <Field label="Email address"><input type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></Field>
        <div className="signup-password">
          <Field label="Password"><input type={showPassword?'text':'password'} required minLength={1} maxLength={128} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></Field>
          <button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(value=>!value)}>{showPassword?'Hide':'Show'}</button>
        </div>
        <button type="button" className="signin-link signin-recovery" onClick={()=>go('recovery')}>Forgot password?</button>
        <Button type="submit" disabled={busy}>{busy?'Signing in…':'Sign in'}<Glyph name="arrow"/></Button>
      </fieldset>
    </form>
  </div>;
  return <UtilityPage title="Choose a new" accent="password." intro="Use a password you haven’t used for Planzo before." back="Back to sign in" onBack={onResetCancel??(()=>go('signin'))} aside={<RecoveryAside/>}>
    <RecoverySteps step={2}/>
    <UtilityTitle icon="key" title="Choose your new password" hint="Use at least 12 characters."/>
    {error&&<p className="form-error" role="alert">{error}</p>}
    <form onSubmit={submit} className="stack"><fieldset disabled={busy} className="auth-fields">
      <div className="signup-password">
        <Field label="New password"><input type={showPassword?'text':'password'} required minLength={12} maxLength={128} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></Field>
        <button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(value=>!value)}>{showPassword?'Hide':'Show'}</button>
      </div>
      <label className="utility-password-progress">Password length · {password.length>=12?'Minimum met':password.length+' of 12'}
        <progress max={12} value={Math.min(12,password.length)}/>
      </label>
      <Field label="Confirm new password"><input type={showPassword?'text':'password'} required minLength={12} maxLength={128} autoComplete="new-password" value={repeat} onChange={e=>setRepeat(e.target.value)}/></Field>
      <Button type="submit" disabled={busy}>{busy?'Please wait…':'Save new password'}</Button>
    </fieldset></form>
  </UtilityPage>;
}

function Recovery({onVerified,go}:{onVerified:()=>void;go:(...parts:string[])=>void}){
  const [email,setEmail]=useState(''),[code,setCode]=useState(''),[verify,setVerify]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  async function submit(e:React.SubmitEvent<HTMLFormElement>){e.preventDefault();setError('');setBusy(true);try{
    if(verify){
      const {data,error}=await supabase.auth.verifyOtp({email:email.trim(),token:code,type:'recovery'});
      if(error)throw error;if(!data.session)throw Error('Recovery could not be verified. Request a new email and try its code.');
      onVerified();
    }else{
      const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:callbackUrl('recovery')});
      if(error)throw error;setVerify(true);setCode('');
    }
  }catch(e){setError(readableError(e));}finally{setBusy(false);}}
  return <UtilityPage title="Let’s get you back" accent="in." intro="Request a recovery code by email and verify it to choose a new password." back="Back to sign in" onBack={()=>go('signin')} aside={<RecoveryAside/>}>
    <RecoverySteps step={verify?1:0}/>
    <UtilityTitle icon="key" title={verify?'Enter your recovery code':'Reset your password'}/>
      {error&&<p className="form-error" role="alert">{error}</p>}
      {verify&&<Note title="Check your newest email">If an account exists for this address, a recovery email has been requested. Enter its code below. You do not need to click an email link.</Note>}
      <form onSubmit={submit} className="stack"><fieldset disabled={busy} className="auth-fields">
        <Field label="Email address"><input type="email" required autoComplete="email" maxLength={254} value={email} onChange={e=>{setEmail(e.target.value);setCode('');}}/></Field>
        {verify&&<Field label="Recovery code"><input required inputMode="numeric" pattern="[0-9]{6,8}" minLength={6} maxLength={8} autoComplete="one-time-code" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))}/></Field>}
        <Button type="submit" disabled={busy}>{busy?'Please wait…':verify?'Verify recovery code':'Send recovery email'}</Button>
        <Button variant="ghost" onClick={()=>{setVerify(!verify);setCode('');setError('');}}>{verify?'Request a new recovery email':'I already have a recovery code'}</Button>
      </fieldset></form>
  </UtilityPage>;
}

function EmailCodeSignIn({onDone}:{onDone:()=>void}){
  const [email,setEmail]=useState(''),[code,setCode]=useState(''),[sent,setSent]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
  const codeInput=useRef<HTMLInputElement>(null),emailInput=useRef<HTMLInputElement>(null);
  const returnToEmail=useRef(false);
  useEffect(()=>{
    if(sent)codeInput.current?.focus();
    else if(returnToEmail.current){returnToEmail.current=false;emailInput.current?.focus();}
  },[sent]);

  async function requestCode(resend:boolean){
    setBusy(true);setError('');setNotice('');
    try{
      const {error}=await supabase.auth.signInWithOtp({email:email.trim(),options:{shouldCreateUser:false,emailRedirectTo:callbackUrl('guest')}});
      if(error)throw error;
      setCode('');setSent(true);setNotice(resend?'New code sent. Use the most recent email.':'Code sent. Check your inbox.');
    }catch(e){setError(readableError(e));}finally{setBusy(false);}
  }
  async function submit(event:React.SubmitEvent<HTMLFormElement>){
    event.preventDefault();
    if(!sent){await requestCode(false);return;}
    setError('');setBusy(true);
    try{
      const {error}=await supabase.auth.verifyOtp({email:email.trim(),token:code,type:'email'});
      if(error)throw error;
      onDone();
    }catch(e){setError(readableError(e));}finally{setBusy(false);}
  }
  function changeEmail(){
    returnToEmail.current=true;
    setSent(false);setCode('');setError('');setNotice('');
  }

  return <div className="signin-panel">
    {error&&<p className="form-error" role="alert">{error}</p>}
    {!sent&&<p className="signin-hint">Use the email tied to your Planzo account or trip invitation.</p>}
    {sent&&<div key={notice} className="signin-code-status" role="status"><ColorIcon name="envelope"/><div><strong>{notice||'Enter your sign-in code.'}</strong><p>Sent to {email.trim()}</p></div></div>}
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="auth-fields signup-form">
        {sent?<Field label="Email verification code" hint="Enter the 6–8 digit code from Planzo.">
          <input ref={codeInput} required inputMode="numeric" pattern="[0-9]{6,8}" minLength={6} maxLength={8} autoComplete="one-time-code" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))}/>
        </Field>:<Field label="Email address">
          <input ref={emailInput} type="email" required autoComplete="email" maxLength={254} placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/>
        </Field>}
        <Button type="submit" disabled={busy||(sent&&code.length<6)}>{busy?'Please wait…':sent?'Verify code and sign in':'Send sign-in code'}<Glyph name="arrow"/></Button>
        {sent&&<div className="signin-code-actions">
          <button type="button" className="signin-link" onClick={changeEmail}>Change email</button>
          <button type="button" className="signin-link" onClick={()=>void requestCode(true)}>Resend code</button>
        </div>}
      </fieldset>
    </form>
  </div>;
}

function GuestJoin({session,signedInName,initialToken,onHome,onSignIn,onJoined}:{session:Session|null;signedInName?:string;initialToken:string;onHome:()=>void;onSignIn:()=>void;onJoined:(id:string)=>void}){
  const celebrate=useMilestone();
  const [inviteInput,setInviteInput]=useState(initialToken),[name,setName]=useState(''),[email,setEmail]=useState(''),[code,setCode]=useState('');
  const [sent,setSent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const [invitation,setPreview]=useState<{name:string;destination:string;token:string}|null>(null);
  const token=invitationToken(inviteInput);
  const preview=invitation?.token===token?invitation:null;
  const coastalPreview=Boolean(preview&&/\b(goa|panjim|panaji|fontainhas)\b/i.test(preview.destination));
  useEffect(()=>{setPreview(null);if(!token)return;let cancelled=false;
    supabase.rpc('planzo_invite_preview',{p_token:token}).then(({data,error})=>{if(cancelled)return;if(error)setError(error.message);else{setError('');setPreview({...data,token});RememberInvite(token);}});
    return()=>{cancelled=true;};
  },[token]);
  async function join(actorId=session?.user.id){const result=await api<{trip_id:string}>('join',{token,name:session?(signedInName||session.user.user_metadata?.display_name||'Traveller'):name.trim()});try{sessionStorage.removeItem('planzo.pending-invite');}catch{}if(actorId)celebrate({kind:'joined',userId:actorId,tripId:result.trip_id});onJoined(result.trip_id);}
  async function submit(e:React.SubmitEvent<HTMLFormElement>){e.preventDefault();setError('');setBusy(true);try{
    if(!token||!preview)throw Error('Open a valid invitation link first.');
    if(session&&!signedInName)throw Error('Wait for your account name to load, then try again.');
    if(!session&&!name.trim())throw Error('Enter your name.');
    RememberInvite(token);
    if(session){await join();}
    else if(sent){
      const {data,error}=await supabase.auth.verifyOtp({email:email.trim(),token:code,type:'email'});if(error)throw error;await join(data.user?.id);
    }else{
      const {error}=await supabase.auth.signInWithOtp({email:email.trim(),options:{shouldCreateUser:true,data:{display_name:name.trim()},emailRedirectTo:callbackUrl('guest')}});if(error)throw error;setSent(true);
    }
  }catch(e){setError(readableError(e));}finally{setBusy(false);}}
  return <UtilityPage title="Your friends are planning a" accent="trip." intro="Use the invitation your organiser shared to join their workspace." back="Back to home" onBack={onHome}
    aside={<UtilityAside icon="route" title={session?'Join with your Planzo account':'Join with an email code'}>
      {coastalPreview?<img className="utility-coast" src={panjimBanner} alt=""/>:<HelpIllustration name="folded-map" className="utility-illustration"/>}
      <UtilityNote icon="lock" title="Your preferences stay yours">The group can see your progress. Your budget ceiling stays private.</UtilityNote>
      {!session&&<UtilityNote icon="envelope" title="No separate signup">Use the same email to return to the trip on another device.</UtilityNote>}
    </UtilityAside>}>
    <UtilityTitle icon="ticket" title={preview?'Join '+preview.name:'Join your friends'} hint={preview?.destination}/>
    {preview&&<span className="utility-state-pill">Invitation ready</span>}
    {error&&<p className="form-error" role="alert">{error}</p>}
    <form onSubmit={submit} className="stack"><fieldset disabled={busy} className="auth-fields">
      <Field label="Invitation link or code"><input required placeholder="Paste an invitation link or enter a code" value={inviteInput} onChange={e=>{setInviteInput(e.target.value);setSent(false);setCode('');}} autoComplete="off" spellCheck={false}/></Field>
      <ContextHelpLink topic="join-trip">Didn’t get your code?</ContextHelpLink>
      {!session&&<Field label="Your name"><input required readOnly={sent} maxLength={50} autoComplete="given-name" value={name} onChange={e=>setName(e.target.value)}/></Field>}
      {session?<Note title={session.user.email_confirmed_at?'Email verified':'Signed in'}>Joining as {session.user.email}. To use another email, sign out first.</Note>:<>
      <Field label="Email address"><input type="email" required readOnly={sent} autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></Field>
      {sent&&<><Note title="Check your email">Enter the sign-in code from Planzo. No password is needed.</Note><Field label="Email verification code"><input required inputMode="numeric" pattern="[0-9]{6,8}" minLength={6} maxLength={8} autoComplete="one-time-code" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))}/></Field><Button variant="ghost" onClick={()=>{setSent(false);setCode('');}}>Change email or request a new code</Button></>}
      </>}
      <Button type="submit" disabled={busy||!preview||Boolean(session&&!signedInName)}>{busy?'Please wait…':session?'Join this trip':sent?'Verify email and join':'Send email code'}</Button>
    </fieldset></form>
    {!session&&!sent&&<p className="utility-signin">Already have a Planzo account? <button type="button" className="utility-back" onClick={onSignIn}>Sign in</button></p>}
  </UtilityPage>;
}
