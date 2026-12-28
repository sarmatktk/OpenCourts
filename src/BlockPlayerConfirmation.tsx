import FocusedConfirmation from './FocusedConfirmation';

export default function BlockPlayerConfirmation({displayName,busy,onCancel,onConfirm}:{
    displayName:string;
    busy:boolean;
    onCancel:()=>void;
    onConfirm:()=>void;
}){
    return <FocusedConfirmation label={'Block '+displayName+'?'}>
        <h2>Block {displayName}?</h2>
        <p>You can unblock this player in player safety settings. Shared group memberships stay in place.</p>
        <button type="button" className="pt-danger-button" disabled={busy} onClick={onConfirm}>{busy?'Blocking…':'Block player'}</button>
        <button type="button" className="pt-secondary" disabled={busy} data-dialog-initial-focus onClick={onCancel}>Cancel</button>
    </FocusedConfirmation>;
}
