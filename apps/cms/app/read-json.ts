/**
 * Parse a Studio API response. When the content service is unreachable or misconfigured,
 * hosts such as Vercel answer with a plain-text or HTML page ("The page could not be found").
 * Report that clearly instead of surfacing a JSON syntax error.
 */
export async function readJson(response:Response){
  const text=await response.text();
  try{return JSON.parse(text);}
  catch{
    const hint=response.status===404?' Check that the CMS can reach Convex (CONVEX_URL).':'';
    throw Error(`The content service returned an unexpected response (HTTP ${response.status}${response.statusText?' '+response.statusText:''}).${hint}`);
  }
}
