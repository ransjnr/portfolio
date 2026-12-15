import {NextResponse} from 'next/server';
import {describeError,getState,publishDraft,saveDraft} from '@portfolio/server';
import {authenticated,sameOrigin} from '../../auth';
export const runtime='nodejs';
const noStore={'Cache-Control':'no-store'};
async function handle(req:Request,action:()=>Promise<unknown>){
  try{
    if(!(await authenticated()))return NextResponse.json({error:'Please sign in'},{status:401});
    if(req.method!=='GET'&&!sameOrigin(req))return NextResponse.json({error:'Invalid origin'},{status:403});
    return NextResponse.json(await action(),{headers:noStore});
  }catch(error){
    const {status,body}=describeError(error);if(status>=500)console.error('Content request failed:',(error as Error)?.message);
    return NextResponse.json(body,{status,headers:noStore});
  }
}
export const GET=(req:Request)=>handle(req,getState);
export const PUT=(req:Request)=>handle(req,async()=>{const text=await req.text();if(text.length>2_000_000)return Promise.reject(Object.assign(Error('Content is too large'),{status:413}));let body:unknown;try{body=JSON.parse(text)}catch{return Promise.reject(Object.assign(Error('Invalid JSON'),{status:400}))}return saveDraft(body);});
export const POST=(req:Request)=>handle(req,publishDraft);
