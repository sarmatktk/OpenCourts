import {Bell} from 'lucide-react';
import {useNotificationInbox} from './notification-inbox';
export default function NotificationBell(){
 const {account,notes,error}=useNotificationInbox();
 const signedIn=!!account?.player&&!error;
 const count=notes.filter(note=>!note.readAt&&!note.archived).length;
 if(!signedIn)return null;
 return <a className="pt-account-link pt-notification-bell" href="/play-together/notifications" aria-label={`Notifications, ${count} unread`}><Bell size={20} aria-hidden="true"/>{count>0&&<span className="pt-notification-count" aria-hidden="true">{count>=100?'99+':count}</span>}</a>;
}
