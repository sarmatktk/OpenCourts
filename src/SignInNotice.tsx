import SignInLink from './SignInLink';

// Players, Inbox and My Games share the same account-recovery presentation.
export default function SignInNotice({message}:{message:string}){
 return <div role="alert" className="pt-message pt-error pt-recovery-message"><p>{message}</p><SignInLink/></div>;
}
