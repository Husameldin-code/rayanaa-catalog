import { supabase } from './supabase'
export const storage={
 async upload(file,filename=file?.name||'image'){
  if(!file)throw new Error('Please choose an image.')
  if(file.size>10*1024*1024)throw new Error('Image must be 10 MB or smaller.')
  const safe=String(filename).replace(/[^a-zA-Z0-9._-]/g,'-')
  const path=`${Date.now()}-${crypto.randomUUID()}-${safe}`
  const {error}=await supabase.storage.from('rayanaa-media').upload(path,file,{upsert:false,contentType:file.type})
  if(error)throw error
  return {url:supabase.storage.from('rayanaa-media').getPublicUrl(path).data.publicUrl}
 }
}
