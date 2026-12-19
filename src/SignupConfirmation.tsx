import {Actions,Button,Field} from './ui';
import {ColorIcon} from './ColorIcon';

export function SignupConfirmation({email,onEmail,code,notice,busy,onCode,onVerify,onResend,onChangeEmail}:{
 email:string;onEmail?:(email:string)=>void;code:string;notice:string;busy:boolean;onCode:(code:string)=>void;
 onVerify:(e:React.SubmitEvent<HTMLFormElement>)=>void;onResend:()=>void;onChangeEmail:()=>void;
}){
 return <div className="stack signup-confirmation">
  <div className="signin-code-status">
   <ColorIcon name="envelope"/>
   <div><strong>Step 2 · Confirm your email</strong>
    <p>{onEmail?'Enter the address you signed up with and the code from Planzo.':<>Check the confirmation email sent to <strong>{email}</strong>. Enter its code below or open the confirmation link in this browser.</>}</p>
   </div>
  </div>
  {notice&&<p role="status">{notice}</p>}
  <form className="signup-form" onSubmit={onVerify}>
   {onEmail&&<Field label="Email address"><input type="email" maxLength={254} autoComplete="email" required value={email} disabled={busy} onChange={event=>onEmail(event.target.value)}/></Field>}
   <Field label="Email confirmation code" hint="Enter the 6–8 digit code from Planzo."><input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" minLength={6} maxLength={8} value={code} disabled={busy} onChange={e=>onCode(e.target.value.replace(/\D/g,''))}/></Field>
   <Button type="submit" disabled={busy||code.length<6}>{busy?'Confirming…':'Confirm email and continue'}</Button>
  </form>
  <Actions>
   <button type="button" className="signin-link" disabled={busy} onClick={onChangeEmail}>Change email</button>
   <button type="button" className="signin-link" disabled={busy||!email.trim()} onClick={onResend}>Resend confirmation email</button>
  </Actions>
 </div>;
}
