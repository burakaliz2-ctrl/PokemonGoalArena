import { useEffect, useRef, useState } from 'react'
import { Trophy, Users, Zap, Volume2, VolumeX, Wifi, WifiOff, Copy, ArrowLeft, Gamepad2 } from 'lucide-react'
import World from './game/World'
import { POKEMON, type Pokemon, type Snapshot } from './game/types'
import { ArenaNet } from './game/net'

type Mode='menu'|'select'|'game'
export default function App(){
 const [mode,setMode]=useState<Mode>('menu'),[chosen,setChosen]=useState<Pokemon>(POKEMON[0]),[room,setRoom]=useState(''),[roomInput,setRoomInput]=useState(''),[online,setOnline]=useState(false),[status,setStatus]=useState('Çevrimdışı antrenman'),[score,setScore]=useState([0,0]),[seconds,setSeconds]=useState(180),[sound,setSound]=useState(false),[mobile,setMobile]=useState(false)
 const keys=useRef(new Set<string>()),net=useRef<ArenaNet|null>(null),remote=useRef<Snapshot|null>(null),touch=useRef<{x:number,y:number}|null>(null)
 useEffect(()=>{const onDown=(e:KeyboardEvent)=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.current.add(e.code)},onUp=(e:KeyboardEvent)=>keys.current.delete(e.code);window.addEventListener('keydown',onDown);window.addEventListener('keyup',onUp);return()=>{window.removeEventListener('keydown',onDown);window.removeEventListener('keyup',onUp)}},[])
 useEffect(()=>{if(mode!=='game')return;const t=setInterval(()=>setSeconds(s=>{if(s<=1){setMode('menu');return 180}return s-1}),1000);return()=>clearInterval(t)},[mode])
 const start=async(joinRoom?:string)=>{
  setScore([0,0]);setSeconds(180);remote.current=null
  if(joinRoom){
   try{const n=new ArenaNet();n.role='guest';n.onStatus=setStatus;n.onPacket=p=>{if(p.type==='state'&&p.payload)remote.current=p.payload};await n.join(joinRoom);net.current=n;setRoom(joinRoom);setOnline(true);setStatus('Online odaya bağlandı')}
   catch(e:any){setOnline(false);setStatus(e.message||'Online bağlantı kurulamadı');return}
  }else{net.current=null;setOnline(false);setRoom('BOT-'+Math.random().toString(36).slice(2,6).toUpperCase());setStatus('Antrenman modu · Yapay zekâ rakip')}
  setMode('game')
 }
 const createRoom=async()=>{const code=Math.random().toString(36).slice(2,7).toUpperCase();const n=new ArenaNet();n.role='host';n.onStatus=setStatus;n.onPacket=p=>{if(p.type==='state'&&p.payload)remote.current=p.payload};try{await n.join(code);net.current=n;setOnline(true);setRoom(code);setMode('game')}catch(e:any){setStatus(e.message||'Oda açılamadı')}}
 const leave=async()=>{await net.current?.leave();net.current=null;setOnline(false);setMode('menu')}
 const fmt=(s:number)=>`${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`
 const touchButton=(code:string,down:boolean)=>{if(down)keys.current.add(code);else keys.current.delete(code)}
 return <main className="app">
  {mode!=='game'&&<div className="ambient"><div className="orb orb1"/><div className="orb orb2"/></div>}
  {mode==='menu'&&<section className="menu">
   <div className="brand"><span className="brandball">⚽</span><span>GOAL<span className="mint">ARENA</span></span><small>POKÉMON EDITION</small></div>
   <div className="hero"><div className="eyebrow"><span className="pulse"/> ONLINE BATTLE ARENA</div><h1>SAHAYA ÇIK.<br/><em>GOLÜ AT.</em></h1><p>Favori Pokémon'unu seç, rakibine meydan oku ve arenanın şampiyonu ol.</p>
    <div className="heroPokemon"><div className="heroHalo"/><div className="heroMon">⚡</div><div className="heroMon smallMon">🔥</div><div className="heroMon smallMon2">💧</div></div>
   </div>
   <div className="menuActions"><button className="primary" onClick={()=>setMode('select')}><Gamepad2 size={19}/> OYUNA BAŞLA <span>→</span></button><button className="secondary" onClick={createRoom}><Users size={18}/> ONLINE ODA OLUŞTUR</button>
    <div className="join"><input value={roomInput} onChange={e=>setRoomInput(e.target.value.toUpperCase())} placeholder="ODA KODU"/><button onClick={()=>start(roomInput.trim())} disabled={roomInput.trim().length<4}>KATIL</button></div>
   </div>
   <div className="menuFoot"><span>3 DAKİKALIK HIZLI MAÇLAR</span><span>•</span><span>1 VS 1</span><span>•</span><span>ÜCRETSİZ</span></div>
  </section>}
  {mode==='select'&&<section className="selectScreen"><button className="back" onClick={()=>setMode('menu')}><ArrowLeft size={17}/> GERİ</button><div className="eyebrow">SAVAŞÇINI SEÇ</div><h2>HANGİ POKÉMON'UNU<br/><em>SAHAYA SÜRÜYORSUN?</em></h2><div className="pokemonGrid">{POKEMON.map(p=><button key={p.id} className={`pokemonCard ${chosen.id===p.id?'selected':''}`} onClick={()=>setChosen(p)}><div className="monIcon" style={{background:p.color+'22',borderColor:p.color+'66'}}>{p.emoji}</div><b>{p.name}</b><small>{p.abilityLabel}</small><div className="stats">{[['HIZ',p.speed],['ŞUT',p.power],['SAVUNMA',p.defense]].map(([label,val]:any)=><div key={label}><span>{label}</span><i><i style={{width:`${val*10}%`,background:p.color}}/></i></div>)}</div></button>)}</div><button className="primary selectPlay" onClick={()=>start()}><Zap size={18}/> ANTRENMAYA BAŞLA</button><p className="hint">Online maç için ana menüden oda oluşturabilir veya oda koduyla katılabilirsin.</p></section>}
  {mode==='game'&&<section className="gameScreen">
   <div className="hud"><button className="leave" onClick={leave}>✕ ÇIKIŞ</button><div className="scoreboard"><div className="team"><span>{chosen.emoji}</span><b>SEN</b></div><strong>{score[0]} <i>:</i> {score[1]}</strong><div className="team enemy"><span>🤖</span><b>{online?'RAKİP':'BOT'}</b></div></div><div className="timer">{fmt(seconds)}</div></div>
   <div className="statusPill">{online?<Wifi size={13}/>:<WifiOff size={13}/>} {status} {room&&<><span>·</span><b>{room}</b><button onClick={()=>navigator.clipboard?.writeText(room)}><Copy size={12}/></button></>}</div>
   <div className="scene"><World pokemon={chosen} opponent={POKEMON[2]} keys={keys} net={net} online={online} roomSnapshot={remote} onGoal={(a:number,b:number)=>setScore([a,b])}/></div>
   <div className="controlsHint"><span>W A S D <small>HAREKET</small></span><span>SPACE <small>ŞUT</small></span><span>SHIFT <small>HIZ</small></span><span>E <small>ÖZEL</small></span></div>
   <div className="mobileControls"><div className="dpad"><button onTouchStart={()=>touchButton('KeyW',true)} onTouchEnd={()=>touchButton('KeyW',false)}>▲</button><div><button onTouchStart={()=>touchButton('KeyA',true)} onTouchEnd={()=>touchButton('KeyA',false)}>◀</button><button onTouchStart={()=>touchButton('KeyS',true)} onTouchEnd={()=>touchButton('KeyS',false)}>▼</button><button onTouchStart={()=>touchButton('KeyD',true)} onTouchEnd={()=>touchButton('KeyD',false)}>▶</button></div></div><div className="actionPad"><button onTouchStart={()=>touchButton('Space',true)} onTouchEnd={()=>touchButton('Space',false)}>ŞUT</button><button onTouchStart={()=>touchButton('ShiftLeft',true)} onTouchEnd={()=>touchButton('ShiftLeft',false)}>HIZ</button><button onTouchStart={()=>touchButton('KeyE',true)} onTouchEnd={()=>touchButton('KeyE',false)}>ÖZEL</button></div></div>
  </section>}
 </main>
}
