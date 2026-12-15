// Fill missing CV-derived entries without overwriting existing edits or media.
import {readFile,writeFile,mkdir} from 'node:fs/promises';import {resolve} from 'node:path';
const seed=JSON.parse(await readFile('packages/content/seed.json','utf8'));
// Run with `npm run sync:cv` (reads CONVEX_URL and ADMIN_API_TOKEN from apps/cms/.env.local).
const {getState,saveDraft,publishDraft}=await import('../packages/server/index.mjs');
const state=await getState();const draft=structuredClone(state.draft);let added=0;
for(const [key,value] of Object.entries(seed.profile))if(draft.profile[key]===undefined){draft.profile[key]=value;added++;}
function matches(a,b){if(typeof a==='string'||typeof b==='string')return a===b;return (a.id&&b.id&&a.id===b.id)||(a.title===b.title&&(!a.organization||!b.organization||a.organization===b.organization));}
const summary=[];
for(const [key,expected] of Object.entries(seed)){if(!Array.isArray(expected))continue;if(!Array.isArray(draft[key]))draft[key]=[];let count=0;for(const entry of expected){const existing=draft[key].find(item=>matches(item,entry));if(existing===undefined){draft[key].push(structuredClone(entry));count++;added++;}}
 summary.push({section:key,cv:expected.length,cmsDraft:draft[key].length,published:state.published[key]?.length||0,added:count});}
if(added){await mkdir('.backups',{recursive:true});await writeFile(resolve('.backups',`before-cv-sync-${Date.now()}.json`),JSON.stringify(state,null,2));await saveDraft(draft);if(JSON.stringify(state.draft)===JSON.stringify(state.published))await publishDraft();else console.log('Filled missing draft entries; retained your separate unpublished changes.');}
console.table(summary);console.log(added?`Filled ${added} missing CV entries/fields.`:'Verified: all CV-derived website content is already present in the saved CMS.');
