import {expect,it} from 'vitest';
import {weeksWithinCutoff,scheduleLimitMessage} from '../src/schedule-limit';
import {GameApiError} from '../src/game-api';
it('reports two eligible additional weekly periods after 24 covered weeks',()=>{
 expect(weeksWithinCutoff('2027-06-22T10:00',[2],'2027-07-06T00:00:00.000')).toBe(2);
});
it('counts periods rather than limiting a daily series to 26 games',()=>{
 expect(weeksWithinCutoff('2027-01-05T10:00',[1,2,3,4,5,6,7],'2027-07-06T00:00:00.000')).toBe(26);
});
it('uses the last selected day, preserving the exact inclusive civil cutoff',()=>{
 expect(weeksWithinCutoff('2027-06-22T10:00',[2,3],'2027-06-30T10:00:00.000')).toBe(2);
 expect(weeksWithinCutoff('2027-06-22T10:00',[2,3],'2027-06-30T09:59:59.999')).toBe(1);
});
it('leaves device zone and DST out of server civil cutoff calculations',()=>{
 expect(weeksWithinCutoff('2027-03-09T10:00',[2],'2027-03-23T10:00:00.000')).toBe(3);
});
it('handles zero room and unstructured server errors without inventing a maximum',()=>{
 const error=new GameApiError(400,'Server limit','outside_schedule_window',undefined,'2027-06-21T10:00:00.000');
 expect(scheduleLimitMessage(error,'2027-06-22T10:00',[2],true)).toContain('No additional weeks fit');
 expect(scheduleLimitMessage(new GameApiError(400,'Server limit','outside_schedule_window'),'bad',[],true)).toBe('Server limit');
 expect(scheduleLimitMessage(new GameApiError(403,'Access denied'),'2027-06-22T10:00',[2],true)).toBeNull();
});
