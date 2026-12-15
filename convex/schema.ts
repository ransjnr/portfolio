import {defineSchema,defineTable} from 'convex/server';
import {v} from 'convex/values';
export default defineSchema({
 snapshots:defineTable({key:v.string(),json:v.string(),timestamp:v.union(v.string(),v.null())}).index('by_key',['key']),
 media:defineTable({uuid:v.string(),json:v.string(),storageId:v.id('_storage')}).index('by_uuid',['uuid']),
});
