import {useEffect,useState} from 'react'
import {db} from './db'
export function useLiveShared(collection){
 const [data,setData]=useState([]),[loading,setLoading]=useState(true)
 useEffect(()=>{let active=true
  const load=async()=>{try{const rows=await db.listShared(collection);if(active)setData(rows)}catch(e){console.error('[Rayanaa live]',e)}finally{if(active)setLoading(false)}}
  load()
  const sub=db.subscribeShared(collection,load)
  return()=>{active=false;sub.unsubscribe()}
 },[collection])
 return {data,loading}
}
