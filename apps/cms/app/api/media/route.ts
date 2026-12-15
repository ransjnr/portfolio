import {NextResponse} from 'next/server';
import {describeError,media} from '@portfolio/server';
import {authenticated,sameOrigin} from '../../auth';
export const runtime='nodejs';
export const maxDuration=60;
const noStore={'Cache-Control':'no-store'};
const fail=(error:unknown)=>{const {status,body}=describeError(error);if(status>=500)console.error('Media request failed:',(error as Error)?.message);return NextResponse.json(body,{status,headers:noStore});};
export async function GET(){
  try{if(!(await authenticated()))return NextResponse.json({error:'Please sign in'},{status:401});return NextResponse.json(await media.list(),{headers:noStore});}catch(e){return fail(e)}
}
// Uploads go straight from the browser to Convex storage ({action:'upload-url'}), then this
// route processes and records the file ({action:'finalize'}). This avoids serverless body limits.
export async function POST(req:Request){
  try{
    if(!(await authenticated()))return NextResponse.json({error:'Please sign in'},{status:401});
    if(!sameOrigin(req))return NextResponse.json({error:'Invalid origin'},{status:403});
    const raw=await req.text();if(raw.length>16384)return NextResponse.json({error:'Request too large'},{status:413});
    let body:{action?:string;storageId?:string;name?:string};try{body=JSON.parse(raw)}catch{return NextResponse.json({error:'Invalid JSON'},{status:400})}
    if(body.action==='upload-url')return NextResponse.json({url:await media.uploadUrl()},{headers:noStore});
    if(body.action==='finalize')return NextResponse.json(await media.finalize(String(body.storageId||''),String(body.name||'upload')),{status:201,headers:noStore});
    return NextResponse.json({error:'Invalid upload action'},{status:400});
  }catch(e){return fail(e)}
}
