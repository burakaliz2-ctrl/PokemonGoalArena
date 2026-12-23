import { createClient, type SupabaseClient, type RealtimeChannel } from '@supabase/supabase-js'
import type { Snapshot } from './types'
type Packet = {type:'state'|'hello'|'ready',from:string,payload?:Snapshot,name?:string}
export class ArenaNet {
 client:SupabaseClient|null=null; channel:RealtimeChannel|null=null
 id=crypto.randomUUID(); room=''; role:'host'|'guest'='host'; connected=false
 onPacket:(p:Packet)=>void=()=>{}; onStatus:(s:string)=>void=()=>{}
 async join(room:string) {
  const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_ANON_KEY
  if(!url||!key) throw new Error('Online mod için Supabase bilgileri .env dosyasına eklenmeli.')
  this.client=createClient(url,key); this.room=room.toUpperCase()
  this.channel=this.client.channel('arena-'+this.room,{config:{broadcast:{self:false}}})
  this.channel.on('broadcast',{event:'packet'},({payload})=>{if(payload?.from!==this.id)this.onPacket(payload as Packet)})
  await new Promise<void>((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(new Error('Odaya bağlanılamadı.')),10000)
   this.channel!.subscribe(status=>{this.onStatus(status);if(status==='SUBSCRIBED'){clearTimeout(timeout);this.connected=true;resolve()} if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'){clearTimeout(timeout);reject(new Error('Supabase bağlantı hatası.'))}})
  })
  await this.send({type:'hello',from:this.id,name:'Oyuncu'})
 }
 async send(packet:Packet){if(this.channel&&this.connected) await this.channel.send({type:'broadcast',event:'packet',payload:packet})}
 sendState(snapshot:Snapshot){void this.send({type:'state',from:this.id,payload:snapshot})}
 async leave(){this.connected=false;if(this.channel)await this.client?.removeChannel(this.channel);this.channel=null}
}
