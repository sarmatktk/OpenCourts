import {useState} from 'react';
import {MessageCircle} from 'lucide-react';
import GameChat from './GameChat';
import type {FeedGame} from './PersonalFeed';

export default function GroupSeriesChats({games,hasMore}:{games:FeedGame[];hasMore:boolean}) {
    const [selected,setSelected]=useState<FeedGame|null>(null);
    const series=new Map<string,FeedGame>();
    for(const game of games) {
        if(game.seriesId&&game.status!=='cancelled'&&!series.has(game.seriesId))series.set(game.seriesId,game);
    }
    // Remove private conversation state as soon as its source leaves the feed.
    const current=selected&&games.find(game=>game.id===selected.id&&game.seriesId===selected.seriesId);
    if(!series.size)return null;
    return <section className="pt-group-series-chats" aria-label="Group series chats">
        <h3>Series chats</h3>
        <p className="pt-help">One shared conversation for each series. Existing chat access rules apply.</p>
        <ul>{[...series.values()].map(game=><li key={game.seriesId}>
            <span>{game.title}</span>
            <button type="button" className="pt-secondary" aria-label={`Open series chat for ${game.title}`} onClick={()=>setSelected(game)}><MessageCircle size={17} aria-hidden="true"/>Open series chat</button>
        </li>)}</ul>
        {hasMore&&<p className="pt-help">More games below may include additional series chats.</p>}
        {current&&<GameChat key={current.id} gameId={current.id} gameStatus={current.status} groupSeries privateGroup={current.groupVisibility==='private'} initiallyOpen onDismiss={()=>setSelected(null)}/>}
    </section>;
}
