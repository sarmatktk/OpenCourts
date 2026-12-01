/** Keep each category's access/order/limit query authoritative for both projections.
 * SQLite can omit unused display expressions; D1 returns only badge fields.
 * All SQL/column names here are source-controlled, never request input.
 */
export function inboxProjection(sql:string,badgeOnly=false,invitation=false){
 return badgeOnly?`SELECT id,kind,createdAt,readAt${invitation?',invitationStatus':''} FROM (${sql})`:sql;
}
