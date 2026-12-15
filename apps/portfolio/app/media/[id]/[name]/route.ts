import {getMediaUrl} from '@portfolio/server';
export const runtime='nodejs';
// Uploaded files live in Convex storage; /media/<id>/<name> links stay stable and redirect there.
async function serve(_req:Request,{params}:{params:Promise<{id:string;name:string}>}){
  try{const {id}=await params;const url=await getMediaUrl(id);if(!url||new URL(url).protocol!=='https:')return new Response(null,{status:404});return new Response(null,{status:302,headers:{Location:url,'Cache-Control':'public, max-age=300'}});}
  catch{return Response.json({error:'File unavailable'},{status:503});}
}
export {serve as GET,serve as HEAD};
