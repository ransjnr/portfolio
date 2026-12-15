// Run with the same ADMIN_API_TOKEN configured on the target Convex deployment.
import {readFile,readdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createConvexStore} from "../packages/server/convex-store.mjs";
import {schema} from "../packages/server/schema.mjs";
const {CONVEX_URL,ADMIN_API_TOKEN}=process.env;
if(!CONVEX_URL||!ADMIN_API_TOKEN)throw Error('Set CONVEX_URL and ADMIN_API_TOKEN');
const cloud=createConvexStore(CONVEX_URL,ADMIN_API_TOKEN);
const data=resolve(process.env.DATA_FILE||'services/content-api/data/content.json');
const state=JSON.parse(await readFile(data,'utf8'));
schema.parse(state.draft);schema.parse(state.published);
const directory=resolve(process.env.MEDIA_DIR||'services/content-api/data/media');
// UUIDs and both snapshots are preserved. Existing assets are skipped for restartable imports.
let imported=0;
for(const name of await readdir(directory)){
 if(!/^[a-f0-9-]{36}\.json$/.test(name))continue;
 const record=JSON.parse(await readFile(join(directory,name),'utf8'));
 if(await cloud.query('getMedia',{uuid:record.id}))continue;
 const storageId=await cloud.upload(await readFile(join(directory,record.id+'.bin')),record.mime);
 try{await cloud.mutation('putMedia',{uuid:record.id,json:JSON.stringify({...record,url:`/media/${record.id}/${encodeURIComponent(record.name)}`}),storageId});}catch(e){await cloud.mutation('removeStored',{storageId});throw e;}
 imported++;
}
if(await cloud.state())console.log('Content already exists; snapshots left unchanged.');
else await cloud.mutation('initialize',{draft:JSON.stringify(state.draft),published:JSON.stringify(state.published),updatedAt:state.updatedAt||null,publishedAt:state.publishedAt||null});
console.log(`Migration complete: ${imported} files imported. Local source files retained.`);
