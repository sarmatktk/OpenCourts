import {courtBallIconUrl} from './court-ball-artwork';
import type {Sport} from "./sport";
// Trusted static artwork shared by React controls and DOM map markers.
export function sportArtwork(sport:Sport){return sport === "tennis" ? `<image href="${courtBallIconUrl()}" x="0" y="0" width="24" height="24"/>` : '<g stroke="currentColor" stroke-width="1.65"><g transform="rotate(-28 10 11)"><path d="M7.5 2.5h5A3.5 3.5 0 0 1 16 6v4.5a4.5 4.5 0 0 1-4.5 4.5h-3A4.5 4.5 0 0 1 4 10.5V6a3.5 3.5 0 0 1 3.5-3.5Z"/><path d="M8.5 15v5a1.5 1.5 0 0 0 3 0v-5M8.5 18h3"/></g><circle cx="19" cy="16.5" r="3"/><g fill="currentColor" stroke="none"><circle cx="18.4" cy="15.5" r=".4"/><circle cx="20" cy="16.3" r=".4"/><circle cx="18.6" cy="17.6" r=".4"/></g></g>';}
