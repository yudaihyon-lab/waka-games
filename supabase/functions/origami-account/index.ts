import {createClient} from 'npm:@supabase/supabase-js@2.49.8'
const url = Deno.env.get('SUPABASE_URL')!
const origin = 'https://yudaihyon-lab.github.io'
const headers = {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'apikey, content-type','Cache-Control':'no-store'}
const options = {auth:{autoRefreshToken:false,persistSession:false}}
async function digest(value:string) {
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes), b=>b.toString(16).padStart(2,'0')).join('')
}
Deno.serve(async request=>{
  const reply = (body:object,status=200)=>Response.json(body,{headers,status})
  const fail = ()=>reply({error:'invalid'},400)
  if(request.method==='OPTIONS') return new Response(null,{headers})
  if(request.method!=='POST'||request.headers.get('origin')!==origin) return fail()
  try {
    const {action,name,password,email,code} = await request.json()
    if(action==='ready') return reply({version:1})
    if(!['signup','login','reset'].includes(action)) return fail()
    if(typeof name!=='string'||typeof password!=='string'||!password||password.length>128) return fail()
    const username = name.normalize('NFKC').trim().toLowerCase()
    if(!/^[a-z0-9_ぁ-ゖァ-ヺー一-龯]{3,20}$/u.test(username)) return fail()
    const admin=createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,options)
    const client=createClient(url,Deno.env.get('SUPABASE_ANON_KEY')!,options)
    const table=()=>admin.from('origami_accounts')
    const ip=request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'shared'
    const quota=async (key:string,cap:number)=>(await admin.rpc('origami_check_quota',{k:await digest(key),cap})).data===true
    if(!await quota(ip+':'+action,action==='signup'?6:40) || !await quota('name:'+username,15)) return reply({error:'slow'},429)
    const next=crypto.randomUUID().replaceAll('-','')
    const recovery_hash=await digest(next)
    if(action==='signup') {
      if(password.length<8||typeof email!=='string'||email.length>254) return fail()
      const real=email.trim()
      if(real && (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(real)||/\.invalid$/i.test(real))) return fail()
      // Only internal, non-deliverable identities may skip email verification.
      const result=await admin.auth.admin.createUser({
        email:real||crypto.randomUUID()+'@players.invalid',password,email_confirm:!real
      })
      const user=result.data.user
      if(result.error||!user) return fail()
      const insert=await table().insert({username,uid:user.id,recovery_hash})
      if(insert.error) {
        await admin.auth.admin.deleteUser(user.id)
        return fail()
      }
      if(real) {
        const sent=await client.auth.resend({type:'signup',email:real,options:{emailRedirectTo:origin+'/waka-games/'}})
        if(sent.error) {
          await admin.auth.admin.deleteUser(user.id)
          return fail()
        }
      }
      return reply({code:next,confirm:!!real})
    }
    const {data:row}=await table().select('uid').eq('username',username).maybeSingle()
    if(!row) return fail()
    const {data:{user}}=await admin.auth.admin.getUserById(row.uid)
    if(!user?.email_confirmed_at||!user.email) return fail()
    if(action==='reset') {
      if(password.length<8||typeof code!=='string'||!/^([a-f0-9]{32})$/.test(code)) return fail()
      const old=await digest(code)
      const claim=await table().update({recovery_hash}).eq('uid',row.uid).eq('recovery_hash',old).select('uid').maybeSingle()
      if(!claim.data) return fail()
      const update=await admin.auth.admin.updateUserById(row.uid,{password})
      if(update.error) {
        await table().update({recovery_hash:old}).eq('uid',row.uid).eq('recovery_hash',recovery_hash)
        return fail()
      }
      return reply({code:next})
    }
    if(action!=='login') return fail()
    const {data,error}=await client.auth.signInWithPassword({email:user.email,password})
    if(error||!data.session||data.user.id!==row.uid) return fail()
    return reply({user:{id:row.uid},access_token:data.session.access_token,refresh_token:data.session.refresh_token})
  } catch { return fail() }
})
