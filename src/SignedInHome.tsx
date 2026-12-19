import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import type { TripSummary } from './backend';
import { HelpIcon } from './HelpArtwork';
import { DotField } from './LandingPage';
import { planStage } from './planningBackend';
import { SignedHomeArt } from './SignedHomeArt';
import { TripControls } from './TripControls';
import './signedInHome.css';

const buckets = [
  { id: 'active', label: 'Active' },
  { id: 'archived', label: 'Archived' },
  { id: 'deleted', label: 'Deleted trips' },
] as const;
export type TripBucket = (typeof buckets)[number]['id'];
const roles = [
  { id: 'all', label: 'All' },
  { id: 'organiser', label: 'Organiser' },
  { id: 'member', label: 'Member' },
] as const;
type Role = (typeof roles)[number]['id'];
type Sort = 'recent' | 'member' | 'alphabetical';
const initialLimit = 8;
const byName = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
const stageNames: Record<string, string> = {
  collecting: 'Collecting inputs', planning: 'Drafting itinerary', reviewing: 'Reviewing plan',
  agreed: 'Agreed · bookings', revise: 'Needs fresh review', postponed: 'Trip postponed',
};

function Pin() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>;
}

function TripRow({ trip, bucket, onOpen, onRefresh }: {
  trip: TripSummary; bucket: TripBucket; onOpen: (id: string) => void; onRefresh: () => Promise<void>;
}) {
  const organiser = trip.role === 'organiser';
  const { tentative_days: days } = trip;
  const stage = bucket === 'active' ? stageNames[trip.stage] ?? planStage(trip.stage) : bucket === 'archived' ? 'Archived' : 'Deleted';
  return <li className="home-trip-row" data-role={trip.role}>
    <span className="home-trip-pin"><Pin/></span>
    <div className="home-trip-details">
      <h3>{trip.name}</h3>
      <div className="home-trip-meta">
        <span className="home-role-pill">{organiser ? 'Organiser' : 'Invited · Member'}</span>
        <span className="home-stage-pill" data-stage={bucket === 'active' ? trip.stage : bucket}>{stage}</span>
        <span className="home-meta-value"><HelpIcon name="map"/>{trip.destination}</span>
        {typeof days === 'number' && days > 0 && <span className="home-meta-value"><HelpIcon name="calendar"/>{days} {days === 1 ? 'day' : 'days'}</span>}
      </div>
    </div>
    <div className="home-trip-tools">
      <button type="button" className="home-button home-open-trip" onClick={() => onOpen(trip.id)}>Open trip</button>
      {organiser ? <TripControls compact trip={trip} onDone={onRefresh}/> :
        <details className="home-trip-info" name="home-member-permissions"><summary aria-label={'Member permissions for ' + trip.name}>
          <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>
        </summary><p>{bucket === 'archived' ? 'You can read the saved trip and history. The organiser can restore it.' : 'You can open the trip and contribute as a member. Archive, delete and restore are organiser actions.'}</p></details>}
    </div>
  </li>;
}

function HomeSidebar({ onJoin, onWalkthrough }: { onJoin: () => void; onWalkthrough: () => void }) {
  const tips = [
    { icon: 'lock', title: 'Your limits stay private', text: 'Your raw budget limit and private notes stay private.' },
    { icon: 'check-circle', title: 'Everyone contributes as themselves', text: 'Each traveller verifies their email and responds to the same plan.' },
    { icon: 'route', title: 'One shared Planzo itinerary', text: 'Agree on a schedule together, then keep track of bookings.' },
  ] as const;
  return <aside className="home-sidebar">
    <section className="home-card home-guide">
      <SignedHomeArt className="home-guide-art" image="collage"/>
      <h2><HelpIcon name="users"/>From first idea to getting away</h2>
      <ul>{tips.map(tip => <li key={tip.icon}><span className="home-tip-icon"><HelpIcon name={tip.icon}/></span><div><strong>{tip.title}</strong><p>{tip.text}</p></div></li>)}</ul>
      <button className="home-text-button" type="button" onClick={onWalkthrough}>See the 3-step walkthrough <HelpIcon name="arrow-right"/></button>
    </section>
    <section className="home-card home-invite-card">
      <h2><HelpIcon name="link"/>Joining a friend’s trip?</h2>
      <p>Open your group’s trip with an invitation link or code.</p>
      <button className="home-button home-open-trip" type="button" onClick={onJoin}>Join with an invitation</button>
    </section>
  </aside>;
}

export function SignedInHome({ trips, bucket, loading, loadFailed, onBucket, onCreate, onJoin, onOpen, onRefresh, onWalkthrough }: {
  trips: TripSummary[]; bucket: TripBucket; loading: boolean; loadFailed: boolean; onBucket: (value: TripBucket) => void;
  onCreate: () => void; onJoin: () => void; onOpen: (id: string) => void; onRefresh: () => Promise<void>; onWalkthrough: () => void;
}) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<Role>('all');
  const [sort, setSort] = useState<Sort>('recent');
  const [limit, setLimit] = useState(initialLimit);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const tabId = useId();
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  const grouped: Record<TripBucket, TripSummary[]> = { active: [], archived: [], deleted: [] };
  for (const trip of trips) {
    const list = trip.removal_kind?.startsWith('deleted_') ? 'deleted' : trip.stage === 'archived' ? 'archived' : 'active';
    grouped[list].push(trip);
  }
  const current = grouped[bucket];
  const term = query.trim().toLocaleLowerCase();
  const filtered = current.filter(trip => (role === 'all' || role === trip.role) &&
    (!term || trip.name.toLocaleLowerCase().includes(term) || trip.destination.toLocaleLowerCase().includes(term)));
  // The server's list already arrives in creation order, newest first.
  if (sort === 'member') filtered.sort((a, b) => Number(b.role === 'member') - Number(a.role === 'member'));
  if (sort === 'alphabetical') filtered.sort((a, b) => byName.compare(a.name, b.name));
  const visible = filtered.slice(0, limit);
  const remaining = filtered.length - visible.length;
  const activeIndex = buckets.findIndex(tab => tab.id === bucket);
  const roleCount = (value: Role) => value === 'all' ? current.length : current.filter(trip => trip.role === value).length;

  function selectBucket(value: TripBucket) {
    if (value === bucket) return;
    onBucket(value);
    setRole('all');
    setQuery('');
    setLimit(initialLimit);
  }
  function tabKey(event: KeyboardEvent<HTMLButtonElement>) {
    let next: number;
    switch (event.key) {
      case 'ArrowLeft': next = (activeIndex + buckets.length - 1) % buckets.length; break;
      case 'ArrowRight': next = (activeIndex + 1) % buckets.length; break;
      case 'Home': next = 0; break;
      case 'End': next = buckets.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectBucket(buckets[next].id);
    tabButtons.current[next]?.focus();
  }
  const archiveMessage = 'Archived trips are read-only. You can open their saved details and history, and the organiser can restore them.';
  const deletedMessage = 'Deleted trips keep their saved history. Their invitations stop working, and the organiser can restore the trip.';

  return <div className="signed-home">
    <DotField surface=".signed-home" stopped={reduced}/>
    <div className="home-inner">
      <section className="home-hero" aria-labelledby="signed-home-title">
        <div><h1 id="signed-home-title">Make room for <span>everyone.</span></h1><p>Pick up where your group left off, create a shared trip, or join with an invitation.</p></div>
        <div className="home-hero-actions">
          <button className="home-button" type="button" onClick={onJoin}><HelpIcon name="link"/>Join with an invitation</button>
          <button className="home-button home-primary" type="button" onClick={onCreate}>Create a trip <HelpIcon name="arrow-right"/></button>
        </div>
      </section>
      <div className="home-workspace">
        <section className="home-card home-trip-list" aria-labelledby="home-your-trips">
          <div className="home-list-heading"><h2 id="home-your-trips">Your trips</h2>{!loading && !loadFailed && <span>{trips.length} total</span>}</div>
          <div className="home-tabs" role="tablist" aria-label="Trip lists" style={{ '--tab-index': activeIndex } as CSSProperties}>
            {buckets.map(({ id, label }, index) => <button key={id} type="button" role="tab" id={`${tabId}-${id}`} aria-controls={`${tabId}-panel`} aria-selected={bucket === id} tabIndex={bucket === id ? 0 : -1}
              ref={node => { tabButtons.current[index] = node; }} onKeyDown={tabKey} onClick={() => selectBucket(id)}>
              {label}{!loading && !loadFailed && <span className="home-tab-count">{grouped[id].length}</span>}
            </button>)}
          </div>
          <div role="tabpanel" id={`${tabId}-panel`} aria-labelledby={`${tabId}-${bucket}`} className="home-list-panel">
            {bucket === 'archived' && <p className="home-archive-note"><HelpIcon name="clock"/>{archiveMessage}</p>}
            {bucket === 'deleted' && current.length > 0 && <p className="home-archive-note"><HelpIcon name="clock"/>{deletedMessage}</p>}
            {current.length > 0 && <div className="home-filters">
              <label className="home-search"><HelpIcon name="search"/><input type="search" aria-label="Search trips or destinations" placeholder="Search trips or destinations…" value={query} onChange={event => { setQuery(event.target.value); setLimit(initialLimit); }}/></label>
              <div className="home-roles" role="group" aria-label="Filter by role">{roles.map(({ id, label }) => <button type="button" key={id} aria-pressed={role === id} onClick={() => { setRole(id); setLimit(initialLimit); }}>{label} ({roleCount(id)})</button>)}</div>
              <label className="home-sort"><select aria-label="Sort trips" value={sort} onChange={event => { setSort(event.target.value as Sort); setLimit(initialLimit); }}>
                <option value="recent">Sort: Recent</option><option value="member">Sort: Member first</option><option value="alphabetical">Sort: A → Z</option>
              </select><span aria-hidden="true"/></label>
            </div>}
            {loading ? <p className="home-list-message" role="status">Loading your trips…</p> : loadFailed ? <p className="home-list-message">Your trips could not be loaded.</p> : visible.length > 0 ? <>
              <ul className="home-trip-rows">{visible.map(trip => <TripRow key={trip.id} trip={trip} bucket={bucket} onOpen={onOpen} onRefresh={onRefresh}/>)}</ul>
              <div className="home-list-count"><p role="status">Showing {visible.length} of {filtered.length} {filtered.length === 1 ? 'trip' : 'trips'}</p>{remaining > 0 && <button className="home-button" type="button" onClick={() => setLimit(filtered.length)}>Show {remaining} more {remaining === 1 ? 'trip' : 'trips'}</button>}</div>
            </> : current.length > 0 ? <div className="home-empty home-empty-compact"><p role="status">No trips match your search and filters.</p><button type="button" className="home-button" onClick={() => { setRole('all'); setQuery(''); setLimit(initialLimit); }}>Clear filters</button></div> :
              <div className="home-empty">
                {bucket !== 'active' && <SignedHomeArt image={bucket}/>}
                <h3>{bucket === 'active' ? 'No active trips yet' : bucket === 'archived' ? 'No archived trips yet' : 'No deleted trips'}</h3>
                <p>{bucket === 'active' ? 'Create a trip or use an invitation to join your group.' : bucket === 'archived' ? 'Trips you archive appear here.' : deletedMessage}</p>
                <button className="home-button" type="button" onClick={bucket === 'active' ? onCreate : () => selectBucket('active')}>{bucket === 'active' ? 'Create a trip' : 'Back to Active trips'}</button>
              </div>}
          </div>
        </section>
        <HomeSidebar onJoin={onJoin} onWalkthrough={onWalkthrough}/>
      </div>
    </div>
  </div>;
}
