// Server-only access to portfolio content and media in Convex.
// The CMS uses the admin functions (ADMIN_API_TOKEN must match the Convex deployment's);
// the public portfolio only needs CONVEX_URL, because reading published content and media is public.
import {createConvexStore} from './convex-store.mjs';
import {createMediaStore,MediaError,MAX_UPLOAD} from './media.mjs';
import {schema} from './schema.mjs';
export {schema,MediaError,MAX_UPLOAD};

/** Convex documents are limited to 1 MB; the backend refuses content snapshots over 900 KB. */
export const MAX_CONTENT_BYTES=900000;

export class ContentError extends Error{constructor(status,message,details){super(message);this.status=status;this.details=details;}}

function convexUrl(){
  const url=process.env.CONVEX_URL;
  if(!url)throw new ContentError(503,'Content storage is not configured. Set CONVEX_URL to your Convex deployment (https://…convex.cloud).');
  return url;
}
function adminToken(){
  const token=process.env.ADMIN_API_TOKEN;
  if(!token||token.length<32)throw new ContentError(503,'Set ADMIN_API_TOKEN (32+ characters, the same value as on your Convex deployment).');
  return token;
}
function admin(){
  const cloud=createConvexStore(convexUrl(),adminToken());
  cloud.media.owner=cloud;
  // The directory is unused: every media operation goes through the Convex adapter.
  return {cloud,media:createMediaStore('/unused',cloud.media)};
}
const publicClient=()=>createConvexStore(convexUrl(),'');

/** Published content for the public site, or null when nothing has been imported yet. */
export async function getPublished(){return publicClient().published();}

/** Public URL of an uploaded file, or null when it does not exist. */
export async function getMediaUrl(id){
  if(!/^[a-f0-9-]{36}$/.test(id))return null;
  const data=await publicClient().query('getMedia',{uuid:id});
  return data?.url||null;
}

async function state(cloud){
  const value=await cloud.state();
  if(!value)throw new ContentError(503,'No content found in Convex. Import it first with `npm run convex:migrate`.');
  return value;
}

/** Draft, published, and timestamps for the CMS. */
export async function getState(){return state(admin().cloud);}

/** Validate and save a draft. Returns the new state. */
export async function saveDraft(input){
  const result=schema.safeParse(input);
  if(!result.success)throw new ContentError(400,'Invalid content',result.error.flatten());
  const json=JSON.stringify(result.data);
  if(Buffer.byteLength(json)>MAX_CONTENT_BYTES)throw new ContentError(413,`Your content is ${Math.round(Buffer.byteLength(json)/1024)} KB; the limit is ${MAX_CONTENT_BYTES/1000} KB. Shorten long articles or split them, then save again.`);
  const {cloud}=admin();
  await cloud.mutation('save',{json});
  return state(cloud);
}

/** Copy the saved draft to the live site. Returns the new state. */
export async function publishDraft(){const {cloud}=admin();await cloud.mutation('publish');return state(cloud);}

export const media={
  list:()=>admin().media.list(),
  /** A one-time URL the browser uploads the original file to (bypasses serverless body limits). */
  uploadUrl:()=>admin().cloud.mutation('uploadUrl'),
  /** Process an uploaded original (WebP, EXIF stripped, type checks), store it, and discard the original. */
  async finalize(storageId,name){
    if(typeof storageId!=='string'||!storageId)throw new MediaError(400,'Missing upload');
    const {cloud,media}=admin();
    const {buffer,mime}=await cloud.download(storageId);
    try{return await media.upload(buffer,name,mime);}
    finally{await cloud.mutation('removeStored',{storageId}).catch(()=>{});}
  },
  crop:(id,area)=>admin().media.crop(id,area),
  rename:(id,name)=>admin().media.rename(id,name),
};

/** HTTP status and safe message for an error thrown by this module. */
export function describeError(error){
  if(error instanceof ContentError)return {status:error.status,body:{error:error.message,...(error.details?{details:error.details}:{})}};
  if(error instanceof MediaError)return {status:error.status,body:{error:error.message}};
  if(typeof error?.status==='number')return {status:error.status,body:{error:error.message}};
  const message=String(error?.message||'');
  if(/Unauthorized/.test(message))return {status:503,body:{error:'Convex rejected the admin token. Make sure ADMIN_API_TOKEN matches the value set on your Convex deployment.'}};
  if(/900 KB/.test(message))return {status:413,body:{error:'Your content is larger than the 900 KB storage limit.'}};
  return {status:500,body:{error:'Unable to reach content storage. Please try again.'}};
}
