import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Globe } from './Globe';
import { DotField, Glyph, Logo } from './LandingPage';
import { Icon } from './ui';
import { ColorIcon } from './ColorIcon';
import './signupExperience.css';

type SignInMethod = 'signin' | 'emailcode';
type AccountScene = 'signup' | 'confirm' | SignInMethod;
type Navigation = { onHome: () => void; onHelp: () => void; onJoin: () => void };

export function useTripSceneMotion() {
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const paused = motionOverride ?? reduced;

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  return { paused, reduced, toggle: () => setMotionOverride(!paused) };
}

function AccountPage({ scene, children, onHome, onHelp, accountAction }: Navigation & {
  scene: AccountScene; children: ReactNode; accountAction: { label: string; onClick: () => void };
}) {
  const { paused, reduced, toggle } = useTripSceneMotion();
  return <div className="signup-page" data-account-scene={scene}>
    <DotField stopped={paused || reduced}/>
    <nav className="signup-nav" aria-label="Planzo">
      <button type="button" className="signup-brand" aria-label="Planzo home" onClick={onHome}><Logo/></button>
      <div className="signup-nav-links">
        <button type="button" onClick={onHelp}>Help</button>
        <button className="signup-nav-signin" type="button" onClick={accountAction.onClick}>{accountAction.label}</button>
      </div>
    </nav>
    <div className="signup-layout">
      {children}
      <TripScene scene={scene} paused={paused} onToggleMotion={toggle}/>
    </div>
    <footer className="signup-footer"><a href="#/privacy">Privacy policy</a></footer>
  </div>;
}

export function TripScene({ scene, paused, onToggleMotion, destination }: {
  scene: AccountScene | 'setup'; paused: boolean; onToggleMotion: () => void; destination?: string;
}) {
  const isSetup = scene === 'setup';
  const isCode = scene === 'emailcode' || scene === 'confirm';
  return <aside className={'signup-scene' + (isSetup ? ' setup-scene' : '')} data-paused={paused}>
    <div className="signup-sample-label">{isSetup ? destination?.trim() || 'Trip route' : isCode ? (scene==='confirm'?'Confirm your email':'Sign in by email') : <>Sample trip <span>·</span> Goa, India</>}</div>
    <button className="signup-motion" type="button" onClick={onToggleMotion}>
      <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>{paused ? 'Play animation' : 'Pause animation'}
    </button>
    <div className="signup-orbit" aria-hidden="true">
      <div className="signup-cloud signup-cloud-back" />
      <div className="signup-world"><Globe variant="sphere" stopped={paused}/></div>
      <div className="signup-cloud signup-cloud-front" />
      <svg className="signup-flight" viewBox="0 0 600 475" fill="none" aria-hidden="true">
        <path className="signup-flight-halo" d="M60 298C81 169 187 143 272 188S465 220 519 111" />
        <path className="signup-flight-line" d="M60 298C81 169 187 143 272 188S465 220 519 111" />
        <path className="signup-flight-local" d="M194 116C242 72 328 75 372 119M295 342C399 363 472 316 481 255" />
        <circle className="signup-flight-start" cx="60" cy="298" r="5" />
        <g transform="translate(507 94)">
          <path d="M12 28S1 17 1 10a11 11 0 0 1 22 0c0 7-11 18-11 18Z" fill="#d4f568" stroke="#23347d" strokeWidth="1.3"/>
          <circle cx="12" cy="10" r="3.4" fill="#253771"/>
        </g>
        <g className="signup-plane">
          <circle r="19" fill="white" stroke="#dce4ff"/>
          <path d="M9-9-9-2l7 4 3 8 8-19ZM-2 2 9-9" stroke="#3455ff" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"/>
        </g>
      </svg>
      {!isSetup && <div className="signup-scene-cues" key={scene}>
        {scene === 'signup' ? <>
          <div className="signup-preference signup-beach"><span className="signup-portrait signup-portrait-maya"/><span><strong>Maya</strong><small>Slow mornings</small></span><Glyph name="sun"/></div>
          <div className="signup-preference signup-food"><span className="signup-portrait signup-portrait-arjun"/><span><strong>Arjun</strong><small>Local food</small></span><Glyph name="cafe"/></div>
        </> : isCode ? <>
          <div className="signup-preference signup-beach"><span className="signup-cue-icon"><ColorIcon name="envelope"/></span><span><strong>Your inbox</strong><small>Receive a code</small></span></div>
          <div className="signup-preference signup-food"><span className="signup-cue-icon signup-cue-lime"><ColorIcon name="lock"/></span><span><strong>One-time code</strong><small>Verify to sign in</small></span></div>
        </> : <>
          <div className="signup-preference signup-beach"><span className="signup-cue-icon"><Icon name="ticket"/></span><span><strong>Bookings</strong><small>See what’s booked</small></span></div>
          <div className="signup-preference signup-food"><span className="signup-cue-icon signup-cue-lime"><Icon name="payments"/></span><span><strong>Expenses</strong><small>See who owes what</small></span></div>
        </>}
      </div>}
    </div>
    {!isSetup && <div className="signup-itinerary" key={isCode ? 'code' : 'trip'}>
      <span className="signup-photo" aria-hidden="true"/>
      {isCode ? <div><span className="signup-itinerary-label">{scene==='confirm'?'Account confirmation':'Email sign-in'}</span><strong>{scene==='confirm'?'Ready to plan together':'Back to your trips'}</strong><span className="signup-itinerary-stops">{scene==='confirm'?'Verify the email you signed up with':'Use the email you joined with'}</span></div> :
        <div><span className="signup-itinerary-label">Example itinerary</span><strong>Three days in Goa</strong><span className="signup-itinerary-stops">Fontainhas · Fort Aguada · Anjuna</span></div>}
      <span className="signup-trip-mark">{isCode ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/></svg> : <Glyph name="check"/>}</span>
    </div>}
  </aside>;
}

function InvitationLink({ onJoin }: { onJoin: () => void }) {
  return <div className="signup-join">Have an invite from a friend? <button type="button" onClick={onJoin}>Join a trip <Glyph name="arrow"/></button></div>;
}

export function SignupExperience({ children, verifying, startsTrip, onSignIn, ...navigation }: Navigation & {
  children: ReactNode; verifying: boolean; startsTrip: boolean; onSignIn: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (verifying) heading.current?.focus();
  }, [verifying]);

  return <AccountPage scene={verifying?'confirm':'signup'} accountAction={{label:'Sign in',onClick:onSignIn}} {...navigation}>
    <section className="signup-intro" aria-labelledby="signup-title">
      <div className="signup-copy">
        <h1 id="signup-title">{verifying?'Check your inbox.':startsTrip ? 'Create a trip.' : 'Plan together.'}</h1>
        <p>{verifying?'Verify your email to continue planning.':startsTrip ? 'Create an account and verify your email to pick your destination, set dates and invite your group.' : 'Create a Planzo account to start planning with your group.'}</p>
      </div>
      <div className="signup-card">
        <div className="signup-card-heading">
          <span className="signup-card-icon">{verifying ? <ColorIcon name="envelope"/> : <Glyph name="plane"/>}</span>
          <h2 tabIndex={-1} ref={heading}>{verifying ? 'Verify your email' : 'Create your Planzo account'}</h2>
        </div>
        {children}
        {!verifying && <div className="signup-signin">Already have an account? <button type="button" onClick={onSignIn}>Sign in</button></div>}
      </div>
      <InvitationLink onJoin={navigation.onJoin}/>
    </section>
  </AccountPage>;
}

const signInMethods = [
  {key:'signin', label:'Password'},
  {key:'emailcode', label:'Email code'},
] as const;

export function SignInExperience({ method, children, onMethod, onSignup, error, ...navigation }: Navigation & {
  method: SignInMethod; children: ReactNode; onMethod: (method: SignInMethod) => void; onSignup: () => void; error: string;
}) {
  function useTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    const other = method === 'signin' ? 'emailcode' : 'signin';
    const next = {ArrowLeft:other, ArrowRight:other, Home:'signin', End:'emailcode'}[event.key] as SignInMethod | undefined;
    if (!next) return;
    event.preventDefault();
    const tab = event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#auth-tab-${next}`);
    tab?.focus();
    if (next !== method) onMethod(next);
  }

  return <AccountPage scene={method} accountAction={{label:'Create account',onClick:onSignup}} {...navigation}>
    <section className="signup-intro" aria-labelledby="signin-title">
      <div className="signup-copy">
        <h1 id="signin-title">Welcome back.</h1>
        <p>Sign in to pick up where you left off.</p>
      </div>
      <div className="signup-card signin-card">
        <div className="signin-methods" data-method={method} role="tablist" aria-label="Sign-in method">
          {signInMethods.map(({key,label}) => <button type="button" role="tab" id={`auth-tab-${key}`} key={key}
            aria-selected={method===key} aria-controls={`auth-panel-${key}`} tabIndex={method===key?0:-1}
            onKeyDown={useTabKey} onClick={()=>{if(method!==key)onMethod(key);}}>
            {key==='signin'?<ColorIcon name="lock"/>:<ColorIcon name="envelope"/>}{label}
          </button>)}
        </div>
        {error&&<p className="form-error" role="alert">{error}</p>}
        {signInMethods.map(({key})=><div key={key} id={`auth-panel-${key}`} role="tabpanel" aria-labelledby={`auth-tab-${key}`} hidden={method!==key}>
          {method===key?children:null}
        </div>)}
        <div className="signup-signin">New to Planzo? <button type="button" onClick={onSignup}>Create an account</button></div>
      </div>
      <InvitationLink onJoin={navigation.onJoin}/>
    </section>
  </AccountPage>;
}
