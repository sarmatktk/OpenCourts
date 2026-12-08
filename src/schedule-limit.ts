import {GameApiError} from './game-api';

// Compare civil dates using UTC arithmetic only as a calendar calculator.
// The cutoff comes from the server, so device time and DST cannot shift it.
export function weeksWithinCutoff(startLocal:string,weekdays:number[],cutoff:string):number|null {
    if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(startLocal)||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(cutoff)||!weekdays.length||
        weekdays.some(day=>!Number.isInteger(day)||day<1||day>7))return null;
    const origin=new Date(startLocal+'Z');
    if(!Number.isFinite(origin.getTime()))return null;
    let allowed=0;
    for(let week=0;week<26;week++) {
        for(let offset=0;offset<7;offset++) {
            const date=new Date(origin.getTime()+(week*7+offset)*86400000);
            const day=date.getUTCDay()||7;
            if(weekdays.includes(day)&&date.toISOString().slice(0,16)>cutoff)return allowed;
        }
        allowed++;
    }
    return allowed;
}

export function extensionWeeksAvailable(coverageEnd:string,startTime:string,weekdays:number[],cutoff:string):{weeks:number;lastDate:string|null}|null {
    if(!/^\d{4}-\d{2}-\d{2}$/.test(coverageEnd)||!/^\d{2}:\d{2}$/.test(startTime)||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(cutoff)||!weekdays.length||
        weekdays.some(day=>!Number.isInteger(day)||day<1||day>7))return null;
    const origin=new Date(`${coverageEnd}T${startTime}:00Z`);
    if(!Number.isFinite(origin.getTime()))return null;
    let lastDate:string|null=null;
    for(let week=0;week<26;week++) {
        let weekLast:string|null=lastDate;
        for(let offset=0;offset<7;offset++) {
            const date=new Date(origin.getTime()+(week*7+offset)*86400000);
            if(weekdays.includes(date.getUTCDay()||7)) {
                const local=date.toISOString().slice(0,16);
                if(local>cutoff)return {weeks:week,lastDate};
                weekLast=local.slice(0,10);
            }
        }
        lastDate=weekLast;
    }
    return {weeks:26,lastDate};
}

export function scheduleLimitMessage(error:unknown,startLocal:string,weekdays:number[],extension=false):string|null {
    if(!(error instanceof GameApiError)||error.code!=='outside_schedule_window')return null;
    const maximum=error.horizonLocal?weeksWithinCutoff(startLocal,weekdays,error.horizonLocal):null;
    if(maximum===null)return error.message;
    if(maximum===0)return extension?'No additional weeks fit within the current 26-week window. Extend later.':'No scheduled dates fit within the current 26-week window. Choose an earlier start date.';
    return extension?`Only ${maximum} additional ${maximum===1?'week fits':'weeks fit'} within the current 26-week window. Enter ${maximum} or fewer weeks, or extend later.`:
        `Only ${maximum} ${maximum===1?'week fits':'weeks fit'} from this start date within the current 26-week window. Enter ${maximum} or fewer weeks, or choose an earlier start date.`;
}

export function focusScheduleField(element:HTMLElement|null) {
    requestAnimationFrame(()=>{element?.focus({preventScroll:true});element?.scrollIntoView({block:'center',behavior:'instant'});});
}
