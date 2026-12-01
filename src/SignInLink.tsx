import {LogIn} from 'lucide-react';

// Shared community entry point; pt-primary inherits the active light/dark theme.
// Keep this wording aligned with the native CommunitySignInCard.
export default function SignInLink(){
 return <a className="pt-primary" href="/account"><LogIn size={17} aria-hidden="true"/>Sign in or create account</a>;
}
