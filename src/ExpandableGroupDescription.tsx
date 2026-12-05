import {useId,useLayoutEffect,useRef,useState} from 'react';

export default function ExpandableGroupDescription({text}:{text:string}) {
    const [expanded,setExpanded]=useState(false),[overflow,setOverflow]=useState(false);
    const paragraph=useRef<HTMLParagraphElement>(null),id=useId();
    useLayoutEffect(()=>{setExpanded(false);},[text]);
    useLayoutEffect(()=>{
        const node=paragraph.current;
        if(!node||expanded)return;
        const measure=()=>setOverflow(node.scrollHeight>node.clientHeight+1);
        measure();
        const observer=new ResizeObserver(measure);observer.observe(node);
        void document.fonts.ready.then(measure);
        return()=>observer.disconnect();
    },[text,expanded]);
    if(!text)return null;
    return <div className="pt-group-description">
        <p id={id} ref={paragraph} className={'pt-group-description-text'+(expanded?'':' pt-group-description-collapsed')}>{text}</p>
        {(overflow||expanded)&&<button type="button" className="pt-text-button" aria-expanded={expanded} aria-controls={id} onClick={()=>setExpanded(value=>!value)}>{expanded?'Show less':'Show more'}</button>}
    </div>;
}
