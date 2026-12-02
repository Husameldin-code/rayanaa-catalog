import { supabase } from './supabase'
let currentUser = null, isAdmin = false
const listeners = new Set()
function publish(user, admin = false) {
 currentUser = user ? { id:user.id, email:user.email, displayName:user.user_metadata?.full_name || user.email } : null
 isAdmin = !!admin
 listeners.forEach(fn => { try { fn(currentUser) } catch(e) { console.error(e) } })
}
async function loadSession(session) {
 if (!session?.user) { publish(null); return null }
 const { data, error } = await supabase.from('admin_users').select('user_id').eq('user_id',session.user.id).maybeSingle()
 if (error) console.error('[Rayanaa auth]',error.message)
 publish(session.user,!!data); return currentUser
}
supabase.auth.getSession().then(({data})=>loadSession(data.session))
supabase.auth.onAuthStateChange((_event,session)=>{ Promise.resolve().then(()=>loadSession(session)) })
export const auth = {
 getCurrentUser:()=>currentUser, isAuthenticated:()=>!!currentUser, isAppOwner:()=>isAdmin,
 onAuthChange(callback){listeners.add(callback);callback(currentUser);return()=>listeners.delete(callback)},
 async signIn(){
  const email=window.prompt('Rayanaa administrator email:')
  if(!email)return null
  const password=window.prompt('Password:')
  if(!password)return null
  const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password})
  if(error)throw error
  return loadSession(data.session)
 },
 async signOut(){const {error}=await supabase.auth.signOut();if(error)throw error;publish(null)}
}
