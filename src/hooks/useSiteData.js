import {useEffect,useState} from 'react'
import catalog from '../data/catalog.json'
import {supabase} from '../lib/supabase'
const fallbackCategories=catalog.categories||[],fallbackProducts=catalog.products||[],fallbackSettings=catalog.settings||{}
function useCollection(table,fallback){
 const [rows,setRows]=useState(fallback)
 useEffect(()=>{let active=true
  const load=async()=>{const {data,error}=await supabase.from(table).select('*').order('sort_order',{ascending:true});if(active&&!error&&data?.length)setRows(data.map(r=>({...r.data,id:r.id,slug:r.slug,order:r.sort_order,...(table==='products'?{status:r.status}:{})})))}
  load();const ch=supabase.channel('public-'+table).on('postgres_changes',{event:'*',schema:'public',table},load).subscribe()
  return()=>{active=false;supabase.removeChannel(ch)}
 },[table])
 return rows
}
export function useCategories(){return{categories:useCollection('categories',fallbackCategories),loading:false}}
export function useProducts(){const products=useCollection('products',fallbackProducts);return{products,published:products.filter(p=>p.status!=='hidden'&&p.status!=='draft'),loading:false}}
export function useSettings(){
 const [settings,setSettings]=useState(fallbackSettings)
 useEffect(()=>{let active=true
  const load=async()=>{const {data,error}=await supabase.from('site_settings').select('data').eq('id','site').maybeSingle();if(active&&!error&&data?.data)setSettings(data.data)}
  load();const ch=supabase.channel('public-settings').on('postgres_changes',{event:'*',schema:'public',table:'site_settings'},load).subscribe()
  return()=>{active=false;supabase.removeChannel(ch)}
 },[])
 return{settings,loading:false}
}
export function slugify(input){return String(input||'').toLowerCase().trim().replace(/[^a-z0-9\u0600-\u06FF]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)}
