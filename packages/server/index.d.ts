import type {Content} from '@portfolio/content';
export type ContentState={draft:Content;published:Content;updatedAt:string|null;publishedAt:string|null};
export type MediaRecord={id:string;name:string;originalName?:string;mime:string;size:number;url:string;width?:number;height?:number;animated?:boolean;originalId?:string;createdAt:string};
export type CropArea={x:number;y:number;width:number;height:number;rotation?:number};
export declare const MAX_CONTENT_BYTES:number;
export declare const MAX_UPLOAD:number;
export declare const schema:{safeParse(input:unknown):{success:boolean}};
export declare class ContentError extends Error{status:number;details?:unknown;constructor(status:number,message:string,details?:unknown)}
export declare class MediaError extends Error{status:number;constructor(status:number,message:string)}
export declare function getPublished():Promise<Content|null>;
export declare function getMediaUrl(id:string):Promise<string|null>;
export declare function getState():Promise<ContentState>;
export declare function saveDraft(input:unknown):Promise<ContentState>;
export declare function publishDraft():Promise<ContentState>;
export declare const media:{
  list():Promise<MediaRecord[]>;
  uploadUrl():Promise<string>;
  finalize(storageId:string,name:string):Promise<MediaRecord>;
  crop(id:string,area:CropArea):Promise<MediaRecord>;
  rename(id:string,name:string):Promise<MediaRecord>;
};
export declare function describeError(error:unknown):{status:number;body:{error:string;details?:unknown}};
