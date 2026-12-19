import type { ReactNode } from 'react';
import { ColorIcon } from './ColorIcon';
import type { ColorIconName } from './ColorIcon';
import { HelpIcon, HelpIllustration } from './HelpArtwork';
import type { HelpIllustrationName } from './HelpArtwork';
import { DotField } from './LandingPage';
import { useTripSceneMotion } from './SignupExperience';
import './utilityPages.css';

export function PageDots({surface}: {surface: string}) {
  const {reduced} = useTripSceneMotion();
  return <DotField stopped={reduced} surface={surface}/>;
}

export function UtilityPage({title, accent, intro, back, onBack, children, aside}: {
  title: string;
  accent: string;
  intro: string;
  back: string;
  onBack: () => void;
  children: ReactNode;
  aside: ReactNode;
}) {
  return <div className="utility-page">
    <PageDots surface=".utility-page"/>
    <div className="utility-content">
      <header className="utility-heading">
        <button type="button" className="utility-back" onClick={onBack}><HelpIcon name="arrow-left"/>{back}</button>
        <h1>{title} <em>{accent}</em></h1>
        <p>{intro}</p>
      </header>
      <div className="utility-grid">
        <div className="utility-form">{children}</div>
        <aside className="utility-aside">{aside}</aside>
      </div>
    </div>
  </div>;
}

export function UtilityTitle({icon, title, hint, level=2}: {icon: ColorIconName; title: ReactNode; hint?: string; level?: 2 | 3}) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return <div className="utility-title">
    <ColorIcon name={icon}/>
    <div><Heading>{title}</Heading>{hint&&<p>{hint}</p>}</div>
  </div>;
}

export function UtilityAside({icon, title, art, children}: {
  icon: ColorIconName; title: string; art?: HelpIllustrationName; children: ReactNode;
}) {
  return <>
    <UtilityTitle icon={icon} title={title}/>
    {art&&<HelpIllustration name={art} className="utility-illustration"/>}
    <div className="utility-aside-notes">{children}</div>
  </>;
}

export function RecoverySteps({step}: {step: 0 | 1 | 2}) {
  return <ol className="recovery-steps" aria-label="Password recovery steps">
    {['Request code','Enter code','New password'].map((label,i)=><li key={label} aria-current={i===step?'step':undefined} data-complete={i<step}>
      <span aria-hidden="true">{i<step?'✓':i+1}</span>{label}
    </li>)}
  </ol>;
}

export function UtilityNote({icon, title, children}: {icon: ColorIconName; title: string; children: ReactNode}) {
  return <div className="utility-note"><ColorIcon name={icon}/><div><strong>{title}</strong><p>{children}</p></div></div>;
}

export function RecoveryAside() {
  return <UtilityAside icon="shield" title="Get back to your plans" art="troubleshooting">
    <UtilityNote icon="lock" title="Verify your email first">Enter the code from your newest recovery email to choose a new password.</UtilityNote>
    <UtilityNote icon="envelope" title="Use the browser you prefer">Your email can open elsewhere. Return here to enter the code.</UtilityNote>
  </UtilityAside>;
}
