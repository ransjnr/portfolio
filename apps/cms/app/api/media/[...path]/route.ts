import {NextResponse} from 'next/server';
import {describeError,media} from '@portfolio/server';
import {authenticated,sameOrigin} from '../../../auth';
export const runtime='nodejs';
export const maxDuration=60;
type Params={params:Promise<{path:string[]}>};
async function handle(req:Request,{params}:Params){
  try{
    if(!(await authenticated()))return NextResponse.json({error:'Please sign in'},{status:401});
    if(!sameOrigin(req))return NextResponse.json({error:'Invalid origin'},{status:403});
    const {path}=await params;const [id,action]=path;
    if(!/^[a-f0-9-]{36}$/.test(id||'')||path.length>2||(action&&action!=='crop'))return NextResponse.json({error:'Not found'},{status:404});
    const text=await req.text();if(text.length>16384)return NextResponse.json({error:'Request too large'},{status:413});
    let data:Record<string,unknown>;try{data=JSON.parse(text)}catch{return NextResponse.json({error:'Invalid JSON'},{status:400})}
    if(req.method==='POST'&&action==='crop')return NextResponse.json(await media.crop(id,data as never),{status:201});
    if(req.method==='PATCH'&&!action)return NextResponse.json(await media.rename(id,String(data.name??'')));
    return NextResponse.json({error:'Not found'},{status:404});
  }catch(error){const {status,body}=describeError(error);if(status>=500)console.error('Media update failed:',(error as Error)?.message);return NextResponse.json(body,{status});}
}
export {handle as POST,handle as PATCH};
