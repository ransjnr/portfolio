import {ConvexHttpClient} from 'convex/browser';
import {makeFunctionReference} from 'convex/server';
import {randomUUID} from 'node:crypto';
export function createConvexStore(url,token){
 const client=new ConvexHttpClient(url);
 const query=(name,args={})=>client.query(makeFunctionReference('backend:'+name),args);
 const mutation=(name,args={})=>client.mutation(makeFunctionReference('backend:'+name),{token,...args});
 return {query,mutation,
  async state(){return query('state',{token});},
  async published(){return query('published');},
  async upload(buffer,mime){const url=await mutation('uploadUrl');const r=await fetch(url,{method:'POST',headers:{'Content-Type':mime},body:buffer});if(!r.ok)throw Error('Storage upload failed');return (await r.json()).storageId;},
  async download(storageId){const result=await query('stored',{token,storageId});if(!result.url||!result.metadata||result.metadata.size>20*1024*1024)throw Error('Invalid uploaded file');const r=await fetch(result.url);if(!r.ok)throw Error('File unavailable');return {buffer:Buffer.from(await r.arrayBuffer()),mime:result.metadata.contentType};},
  media:{
   async list(){return query('listMedia',{token});},
   async get(id){const data=await query('getMedia',{uuid:id});if(!data)throw Object.assign(Error('File not found'),{status:404});const r=await fetch(data.url);if(!r.ok)throw Error('File unavailable');return {record:data.record,buffer:Buffer.from(await r.arrayBuffer())};},
   async store(buffer,info){const id=randomUUID(),record={id,...info,size:buffer.length,createdAt:new Date().toISOString()};record.url=`/media/${id}/${encodeURIComponent(record.name)}`;const storageId=await this.owner.upload(buffer,record.mime);try{await mutation('putMedia',{uuid:id,json:JSON.stringify(record),storageId});}catch(e){await mutation('removeStored',{storageId});throw e;}return record;},
   async metadata(id){const data=await query('getMedia',{uuid:id});if(!data)throw Object.assign(Error('File not found'),{status:404});return data.record;},
   async renameRecord(id,record){await mutation('renameMedia',{uuid:id,json:JSON.stringify(record)});return record;}
  }
 };
}
