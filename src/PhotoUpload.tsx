import PhotoVisibility from './PhotoVisibility';
import {savePhotoRequest} from './photo-request';
import AvatarCrop,{type CropExport} from './AvatarCrop';
import {useEffect,useRef,useState} from 'react';
import {Pencil,Upload,Trash2,UserRound,Image as ImageIcon,X} from 'lucide-react';
export default function PhotoUpload({kind,id,csrf,editable=true,compact=false}:{kind:'player'|'group';id:string;csrf:string;editable?:boolean;compact?:boolean}){
 const [controlsOpen,setControlsOpen]=useState(false);
 const [url,setUrl]=useState('/api/media/'+kind+'/'+id),[missing,setMissing]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[file,setFile]=useState<File|null>(null),[preview,setPreview]=useState('');const input=useRef<HTMLInputElement>(null);const cropExport=useRef<CropExport>(null);
 useEffect(()=>{cropExport.current=null;if(!file){setPreview('');return;}const u=URL.createObjectURL(file);setPreview(u);return()=>URL.revokeObjectURL(u);},[file]);
 function clear(){setFile(null);if(input.current)input.current.value='';setError('');}
 async function save(remove=false){setBusy(true);setError('');setNotice('');try{let upload:Blob|null=file;if(!remove&&kind==='player'&&file){if(!cropExport.current)throw new Error('Wait for the photo preview to load.');upload=await cropExport.current();}const d=await savePhotoRequest(kind,id,csrf,remove?null:upload);setMissing(remove);if(d.url)setUrl(d.url);setFile(null);if(input.current)input.current.value='';setNotice(remove?'Photo removed.':'Photo saved.');window.dispatchEvent(new CustomEvent('opencourts-photo-changed',{detail:{kind,id}}));}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 if(!editable&&missing)return null;
 return <section className={'pt-photo pt-photo-'+kind+(editable&&(!compact||controlsOpen||file)?' pt-photo-editor':'')+(compact?' pt-photo-compact':'')+(kind==='player'&&file?' pt-photo-cropping':'')} aria-label={kind==='player'?'Player photo':'Group cover'}>
 {kind==='player'&&preview?<AvatarCrop key={preview} src={preview} exportRef={cropExport} disabled={busy}/>:<div className="pt-photo-preview"><div className="pt-photo-image">{preview||!missing?<img src={preview||url} alt={kind==='player'?'Player photo':'Group cover'} onError={()=>{if(!preview)setMissing(true);}}/>:<div className="pt-photo-placeholder">{kind==='player'?<UserRound size={28} aria-hidden="true"/>:<ImageIcon size={28} aria-hidden="true"/>}<span>{kind==='player'?'Add your photo':'Add a group cover'}</span></div>}</div>{editable&&<button type="button" className="pt-photo-edit" disabled={busy} onClick={()=>{setControlsOpen(true);if(!(compact&&kind==='group'))input.current?.click();}} aria-label={kind==='player'?'Add or change player photo':'Manage group cover'} title="Manage photo"><Pencil size={16} aria-hidden="true"/></button>}</div>}
 {editable&&<div className="pt-photo-controls" hidden={compact&&!controlsOpen&&!file}><div className="pt-photo-heading"><h3>{kind==='player'?'Your photo':'Group cover'}</h3>{file&&<span className="pt-coming">Unsaved preview</span>}</div>
 <p className="pt-help">{kind==='group'?'Publicly visible, including for private groups. Owners and Co-owners can update it.':'Your photo stays private until you turn on sharing below.'}</p>
 {kind==='player'&&<PhotoVisibility id={id} csrf={csrf} pendingPhoto={!!file} disabled={busy} onChoosePhoto={()=>input.current?.click()}/>}
 <p className="pt-photo-spec">JPEG, PNG or WebP - Up to 5 MB</p>
 {compact&&kind==='group'&&!file&&<button type="button" className="pt-secondary pt-photo-choose" disabled={busy} onClick={()=>input.current?.click()}><Upload size={16} aria-hidden="true"/>{missing?'Add cover photo':'Change cover photo'}</button>}
 <input className="pt-photo-input" aria-label={kind==='player'?'Choose player photo':'Choose group cover'} ref={input} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0]??null;setError('');setNotice('');if(f&&(f.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(f.type))){clear();setError('Choose a JPEG, PNG or WebP smaller than 5 MB.');return;}setFile(f);}}/>
 {file&&kind==='player'&&<button type="button" className="pt-text-button" disabled={busy} onClick={()=>input.current?.click()} aria-label="Add or change player photo">Choose another photo</button>}
 {file&&<p className="pt-photo-filename" title={file.name}>{file.name}</p>}
 <div className="pt-photo-actions" key={file?'editing':'saved'}>
 {file?<><button key="save-photo" type="button" className="pt-primary" disabled={busy} onClick={()=>void save()}><Upload size={16} aria-hidden="true"/>{busy?'Saving photo...':'Save photo'}</button><button key="discard-photo" type="button" className="pt-secondary" disabled={busy} onClick={clear}><X size={16} aria-hidden="true"/>Discard selection</button></>:!missing&&<button key="remove-photo" type="button" className="pt-secondary" disabled={busy} onClick={()=>void save(true)}><Trash2 size={16} aria-hidden="true"/>Remove photo</button>}</div>
 {compact&&!file&&<button type="button" className="pt-text-button" disabled={busy} onClick={()=>setControlsOpen(false)}>Hide photo controls</button>}
 {error&&<p className="pt-message pt-error" role="alert">{error}</p>}{notice&&<p className="pt-photo-notice" role="status">{notice}</p>}</div>}</section>;
}
