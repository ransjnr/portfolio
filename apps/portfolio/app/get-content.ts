import {cache} from 'react';
import {seed,type Content} from '@portfolio/content';
import {getPublished} from '@portfolio/server';
/** Published content from Convex; falls back to the starter content if storage is unreachable. */
export const getContent=cache(async()=>{let content:Content=seed;let unavailable=false;try{const published=await getPublished();if(!published)throw Error('No published content');content=published;}catch(error){unavailable=true;console.error('Unable to load published content:',(error as Error)?.message);}return {content,unavailable};});
