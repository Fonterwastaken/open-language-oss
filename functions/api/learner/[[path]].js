import {cloudHandler} from '../../../apps/server/learner-cloud.mjs';
import {readBackup} from '../../../dist/packages/learner-experience/src/backup.js';
import {validateActivityRecord} from '../../../dist/packages/learner-experience/src/activity-sync.js';
import activityLab from '../../../dist/cloud-activity-lab.json';
import pack from '../../../public-beta/packs/mandarin.json';
export const onRequest=({request,env})=>cloudHandler({db:env.LEARNER_DB,pack,readBackup,validateActivity:(r,now)=>validateActivityRecord(pack,activityLab,r,now)})(request);
