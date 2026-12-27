import {DatabaseSync} from 'node:sqlite';
import {token,digest,mergeEvents,canonical} from '../../packages/platform/core.mjs';
import {validateEvidence} from '../../dist/packages/learning-runtime/src/index.js';

const bearerPattern=/^Bearer ([A-Za-z0-9_-]{43})$/;
const tokenPattern=/^[A-Za-z0-9_-]{43}$/;
const evidenceFields=new Set(['id','packId','packVersion','exerciseId','at','correct','hintsUsed','durationMs','policyVersion','confidence','errorIds','observedModality','responseForm','humanReview']);
const reviewBodyFields=new Set(['learnerId','eventId','correct']);

/**
 * The optional reviewerTokens are provisioned by the operator, out-of-band.
 * They are not accepted from a learner account-creation request. Reviewer
 * decisions are stored separately and attached to an event only by the
 * reviewer-only endpoint below.
 */
export function platform(path,pack,options={}){
 const db=new DatabaseSync(path);
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
  CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, secret TEXT UNIQUE NOT NULL);
  CREATE TABLE IF NOT EXISTS reviewers (account TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE);
  CREATE TABLE IF NOT EXISTS events (account TEXT REFERENCES accounts(id) ON DELETE CASCADE, id TEXT, body TEXT NOT NULL, PRIMARY KEY(account,id));
  CREATE TABLE IF NOT EXISTS reviews (
   account TEXT NOT NULL, event TEXT NOT NULL, reviewer TEXT NOT NULL,
   reviewed_at INTEGER NOT NULL, correct INTEGER NOT NULL,
   PRIMARY KEY(account,event),
   FOREIGN KEY(account,event) REFERENCES events(account,id) ON DELETE CASCADE
  );`);
 const counts={requests:0,errors:0};
 const isReviewer=id=>!!db.prepare('SELECT 1 FROM reviewers WHERE account=?').get(id);
 const provisionReviewer=secret=>{
  if(typeof secret!=='string'||!tokenPattern.test(secret))throw Error('invalid reviewer token');
  const existing=db.prepare('SELECT id FROM accounts WHERE secret=?').get(digest(secret));
  if(existing){
   if(!isReviewer(existing.id))throw Error('reviewer token collides with a learner account');
   return;
  }
  const id=token();
  db.prepare('INSERT INTO accounts(id,secret) VALUES (?,?)').run(id,digest(secret));
  db.prepare('INSERT INTO reviewers(account) VALUES (?)').run(id);
 };
 for(const secret of options.reviewerTokens??[])provisionReviewer(secret);
 const list=account=>db.prepare('SELECT body FROM events WHERE account=? ORDER BY id').all(account).map(row=>JSON.parse(row.body));
 const reviewFor=(account,event)=>db.prepare('SELECT reviewer,reviewed_at,correct FROM reviews WHERE account=? AND event=?').get(account,event);
 const valid=(e,account)=>{
  if(!e||typeof e!=='object'||Array.isArray(e)||Object.keys(e).some(k=>!evidenceFields.has(k)))return false;
  if(!validateEvidence(e,pack)||e.id.length>128||e.at>Date.now()+86400000||e.durationMs>120000||e.hintsUsed>1)return false;
  const review=e.humanReview;
  if(!review)return true;
  // A review is valid only when it belongs to this learner/event and exactly
  // matches a record created by an authenticated reviewer endpoint call.
  if(review.learnerId!==account||review.eventId!==e.id||e.observedModality!=='pronunciation')return false;
  const stored=reviewFor(account,e.id);
  return !!stored&&stored.reviewer===review.reviewerId&&stored.reviewed_at===review.reviewedAt&&!!stored.correct===review.correct;
 };
 const validFor=account=>e=>valid(e,account);
 const rollback=()=>{try{db.exec('ROLLBACK')}catch{}};
 function handle(method,path,authorization,body){
  counts.requests++;
  const result=(status,data)=>({status,data});
  if(path==='/api/health'&&method==='GET')return result(200,{status:'ok'});
  if(path==='/api/account'&&method==='POST'){
   if(body?.consent!==true)return result(400,{error:'explicit consent required'});
   const secret=token(),id=token();
   db.prepare('INSERT INTO accounts(id,secret) VALUES (?,?)').run(id,digest(secret));
   return result(201,{id,token:secret});
  }
  const secret=bearerPattern.exec(authorization??'')?.[1];
  const account=secret&&db.prepare('SELECT id FROM accounts WHERE secret=?').get(digest(secret));
  if(!account)return result(401,{error:'unauthorized'});
  if(path==='/api/account'&&method==='DELETE'){
   db.prepare('DELETE FROM accounts WHERE id=?').run(account.id);
   return result(200,{deleted:true});
  }
  if(path==='/api/reviews'&&method==='POST'){
   if(!isReviewer(account.id))return result(403,{error:'reviewer role required'});
   const input=body&&typeof body==='object'&&!Array.isArray(body)?body:null;
   const learnerId=input?.learnerId,eventId=input?.eventId,correct=input?.correct;
   if(!input||Object.keys(input).some(k=>!reviewBodyFields.has(k))||typeof learnerId!=='string'||!learnerId||learnerId.length>128||typeof eventId!=='string'||!eventId||eventId.length>128||typeof correct!=='boolean')return result(400,{error:'invalid review'});
   if(learnerId===account.id)return result(403,{error:'reviewers cannot review their own events'});
   try{
    db.exec('BEGIN IMMEDIATE');
    const row=db.prepare('SELECT body FROM events WHERE account=? AND id=?').get(learnerId,eventId);
    if(!row){const error=new Error('event not found');error.status=404;throw error}
    const event=JSON.parse(row.body);
    if(event.humanReview)throw Error('event already reviewed');
    if(!valid(event,learnerId))throw Error('invalid event');
    if(event.observedModality!=='pronunciation')throw Error('review requires pronunciation evidence');
    const exercise=pack.exercises.find(e=>e.id===event.exerciseId);
    const hasPronunciation=exercise?.competencyIds.some(id=>pack.competencies.find(c=>c.id===id)?.modality==='pronunciation');
    if(!exercise||!hasPronunciation)throw Error('event has no pronunciation competency');
    if(exercise.partition!=='practice'||exercise.probeFor?.length)throw Error('review requires an authored practice exercise');
    const reviewedAt=Date.now();
    if(reviewedAt<event.at)throw Error('review predates the attempt');
    const humanReview={learnerId,eventId,reviewerId:account.id,reviewedAt,correct};
    const reviewed={...event,humanReview};
    db.prepare('INSERT INTO reviews(account,event,reviewer,reviewed_at,correct) VALUES (?,?,?,?,?)').run(learnerId,eventId,account.id,reviewedAt,correct?1:0);
    if(!valid(reviewed,learnerId))throw Error('invalid review attestation');
    db.prepare('UPDATE events SET body=? WHERE account=? AND id=?').run(JSON.stringify(reviewed),learnerId,eventId);
    db.exec('COMMIT');
    return result(201,{event:reviewed,reviewerId:account.id});
   }catch(error){rollback();return result(error.status??409,{error:error.message})}
  }
  if(path==='/api/events/inventory'&&method==='GET')return result(200,{items:list(account.id).map(e=>({id:e.id,hash:digest(canonical(e))}))});
  if(path==='/api/events/pull'&&method==='POST'){
   const ids=body?.ids;
   if(!Array.isArray(ids)||ids.length>500||ids.some(id=>typeof id!=='string'||id.length>128))return result(400,{error:'invalid ids'});
   const get=db.prepare('SELECT body FROM events WHERE account=? AND id=?');
   return result(200,{events:[...new Set(ids)].flatMap(id=>{const row=get.get(account.id,id);return row?[JSON.parse(row.body)]:[]})});
  }
  if(path==='/api/events/push'&&method==='POST'){
   try{
    db.exec('BEGIN IMMEDIATE');
    const incoming=body?.events;
    if(!Array.isArray(incoming)||incoming.length>500)throw Error('invalid batch');
    const get=db.prepare('SELECT body FROM events WHERE account=? AND id=?');
    const put=db.prepare('INSERT OR IGNORE INTO events VALUES (?,?,?)');
    for(const e of incoming){
     mergeEvents([], [e],validFor(account.id));
     const old=get.get(account.id,e.id);
     if(old&&canonical(JSON.parse(old.body))!==canonical(e))throw Error('event conflict');
     put.run(account.id,e.id,JSON.stringify(e));
    }
    if(db.prepare('SELECT count(*) AS n FROM events WHERE account=?').get(account.id).n>20000)throw Error('quota exceeded');
    db.exec('COMMIT');
    return result(200,{accepted:incoming.length});
   }catch(error){rollback();return result(409,{error:error.message})}
  }
  if(path==='/api/events'&&method==='GET')return result(200,{events:list(account.id)});
  if(path==='/api/events'&&method==='POST'){
   try{
    db.exec('BEGIN IMMEDIATE');
    const merged=mergeEvents(list(account.id),body?.events,validFor(account.id));
    if(merged.length>20000)throw Error('quota exceeded');
    const put=db.prepare('INSERT OR IGNORE INTO events VALUES (?,?,?)');
    for(const e of body.events)put.run(account.id,e.id,JSON.stringify(e));
    db.exec('COMMIT');
    return result(200,{events:merged});
   }catch(error){rollback();counts.errors++;return result(409,{error:error.message})}
  }
  return result(404,{error:'not found'});
 }
 return {
  handle,
  close:()=>db.close(),
  counts,
  // Server-side trust adapter for projections. It never treats an arbitrary
  // transported review object as verified without the matching DB record.
  verifyReview:(learnerId,e)=>!!e?.humanReview&&valid(e,learnerId),
 };
}
