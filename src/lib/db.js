import { supabase } from './supabase'
const tableFor = n => n==='settings'?'site_settings':n
const check = e => {if(e)throw e}
function mapRow(name,row){
 if(!row)return null
 if(name==='inquiries')return {...(row.data||{}),id:row.id,status:row.status,notes:row.notes,createdAt:row.created_at}
 return {...(row.data||{}),id:row.id,slug:row.slug,order:row.sort_order,...(name==='products'?{status:row.status}:{})}
}
function shape(name,data,id){
 const d={...data,id:id||data.id}
 const row={id:d.id,slug:d.slug||d.id,sort_order:Number(d.order)||0,data:d}
 if(name==='products')row.status=d.status||'draft'
 return row
}
async function list(name){
 let q=supabase.from(tableFor(name)).select('*')
 if(name==='products'||name==='categories')q=q.order('sort_order',{ascending:true})
 if(name==='inquiries')q=q.order('created_at',{ascending:false})
 const {data,error}=await q;check(error);return(data||[]).map(r=>mapRow(name,r))
}
export const db={
 async insertShared(name,data,id){
  const d={...data,id:id||data.id||crypto.randomUUID()}
  if(name==='inquiries'){const {data:row,error}=await supabase.from('inquiries').insert({data:d}).select('*').single();check(error);return mapRow(name,row)}
  const {error}=await supabase.from(tableFor(name)).insert(shape(name,d,d.id));check(error);return d
 },
 async updateShared(name,id,patch){
  if(name==='inquiries'){const values={};if(patch.status!==undefined)values.status=patch.status;if(patch.notes!==undefined)values.notes=patch.notes;const {error}=await supabase.from('inquiries').update(values).eq('id',id);check(error);return true}
  const table=tableFor(name),{data:current,error:readError}=await supabase.from(table).select('*').eq('id',id).single();check(readError)
  const merged={...(current.data||{}),...patch,id};const {error}=await supabase.from(table).update(shape(name,merged,id)).eq('id',id);check(error);return merged
 },
 async upsertShared(_name,data,id){const key=id||data.id||'site';const {error}=await supabase.from('site_settings').upsert({id:key,data:{...data,id:key}});check(error);return true},
 async deleteShared(name,id){const {error}=await supabase.from(tableFor(name)).delete().eq('id',id);check(error);return true},
 async getShared(name){return list(name)}, async listShared(name){return list(name)},
 subscribeShared(_name,callback){const ch=supabase.channel('rayanaa-admin-data').on('postgres_changes',{event:'*',schema:'public'},e=>callback({type:e.eventType,data:e.new||e.old})).subscribe();return{unsubscribe:()=>supabase.removeChannel(ch)}}
}
