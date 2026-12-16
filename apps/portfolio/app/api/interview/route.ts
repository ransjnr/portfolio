import Anthropic from '@anthropic-ai/sdk';
import {getContent} from '../../get-content';
import {interviewSystemPrompt} from './prompt';

export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;

const MODEL=process.env.INTERVIEW_MODEL||'claude-opus-5-5';
const MAX_TURNS=24,MAX_CHARS=2000,MAX_TOTAL=24000;
let client:Anthropic|undefined;

// Best-effort per-IP limit (per server instance): 20 questions per 10 minutes.
const hits=new Map<string,number[]>();
function limited(ip:string){const now=Date.now(),recent=(hits.get(ip)||[]).filter(t=>now-t<600_000);recent.push(now);hits.set(ip,recent);if(hits.size>5000)hits.clear();return recent.length>20;}

const json=(status:number,error:string)=>Response.json({error},{status,headers:{'Cache-Control':'no-store'}});

export async function POST(req:Request){
  const origin=req.headers.get('origin');
  if(origin&&origin!==new URL(req.url).origin)return json(403,'Invalid origin');
  const ip=(req.headers.get('x-forwarded-for')||'').split(',')[0].trim()||'local';
  if(limited(ip))return json(429,'That’s a lot of questions! Please wait a few minutes and try again.');

  let body:{messages?:unknown};try{body=await req.json()}catch{return json(400,'Invalid request')}
  const raw=Array.isArray(body.messages)?body.messages:[];
  const messages:Anthropic.Beta.BetaMessageParam[]=raw.slice(-MAX_TURNS).filter((m):m is {role:'user'|'assistant';content:string}=>!!m&&typeof m==='object'&&(m.role==='user'||m.role==='assistant')&&typeof m.content==='string'&&m.content.trim().length>0).map(m=>({role:m.role,content:m.content.slice(0,MAX_CHARS)}));
  while(messages.length&&messages[0].role!=='user')messages.shift();
  if(!messages.length||messages[messages.length-1].role!=='user')return json(400,'Ask a question to start the interview.');
  if(messages.reduce((n,m)=>n+(m.content as string).length,0)>MAX_TOTAL)return json(413,'This interview has grown long. Start a new one to keep going.');

  const {content,unavailable}=await getContent();
  if(content.site?.interviewEnabled===false)return json(404,'The interview assistant is turned off.');
  if(unavailable)return json(503,'The interview assistant can’t reach the portfolio content right now. Please try again shortly.');

  let stream;
  try{
    client??=new Anthropic();
    stream=client.beta.messages.stream({
      model:MODEL,
      max_tokens:1024, // spoken answers are short
      // Short, conversational answers: low effort keeps replies quick.
      output_config:{effort:'low'},
      // If a safety classifier declines, the API retries on a fallback model in the same call.
      betas:['server-side-fallback-2026-07-01'],
      fallbacks:'default',
      // The record is large and identical between publishes, so cache it.
      system:[{type:'text',text:interviewSystemPrompt(content),cache_control:{type:'ephemeral'}}],
      messages,
    });
  }catch(error){return failure(error);}

  // Wait for the first event so setup problems (credentials, limits) return a real status.
  const events=stream[Symbol.asyncIterator]();
  let first:IteratorResult<Anthropic.Beta.BetaRawMessageStreamEvent>;
  try{first=await events.next();}catch(error){return failure(error);}

  const encoder=new TextEncoder();
  const emit=(event:Anthropic.Beta.BetaRawMessageStreamEvent,controller:ReadableStreamDefaultController<Uint8Array>)=>{if(event.type==='content_block_delta'&&event.delta.type==='text_delta')controller.enqueue(encoder.encode(event.delta.text));};
  const body2=new ReadableStream<Uint8Array>({
    async start(controller){
      try{
        if(!first.done)emit(first.value,controller);
        for(let next=await events.next();!next.done;next=await events.next())emit(next.value,controller);
        const final=await stream.finalMessage();
        if(final.stop_reason==='refusal')controller.enqueue(encoder.encode('\n\nI can’t help with that one. Ask me about my work, research, or experience instead!'));
        else if(final.stop_reason==='max_tokens')controller.enqueue(encoder.encode('…'));
      }catch(error){
        const {message}=describe(error);controller.enqueue(encoder.encode(`\n\n[${message}]`));
      }finally{controller.close();}
    },
    cancel(){stream.abort();},
  });
  return new Response(body2,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}

function describe(error:unknown):{status:number;message:string}{
  if(error instanceof Anthropic.AuthenticationError||error instanceof Anthropic.PermissionDeniedError){console.error('Interview: Anthropic credentials rejected');return {status:503,message:'The interview assistant isn’t set up yet.'};}
  if(error instanceof Anthropic.RateLimitError)return {status:429,message:'The assistant is busy right now. Please try again in a moment.'};
  if(error instanceof Anthropic.BadRequestError){console.error('Interview: bad request',error.message);return {status:400,message:'That message couldn’t be processed. Try rephrasing it.'};}
  if(error instanceof Anthropic.APIError){console.error('Interview: API error',error.status,error.message);return {status:502,message:'The assistant hit a problem. Please try again.'};}
  if(error instanceof Error&&/credentials|api key|apiKey|authToken/i.test(error.message)){console.error('Interview: no Anthropic credentials configured');return {status:503,message:'The interview assistant isn’t set up yet.'};}
  console.error('Interview: unexpected error',(error as Error)?.message);return {status:500,message:'Something went wrong. Please try again.'};
}
function failure(error:unknown){const {status,message}=describe(error);return json(status,message);}
