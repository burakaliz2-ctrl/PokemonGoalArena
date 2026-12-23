import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, Sparkles, Text } from '@react-three/drei'
import { Physics, RigidBody, BallCollider, CuboidCollider, useRapier } from '@react-three/rapier'
import * as THREE from 'three'
import type { Pokemon } from './types'
import type { Snapshot } from './types'

function Stadium(){
 return <group>
  <mesh rotation-x={-Math.PI/2} receiveShadow><planeGeometry args={[20,30]}/><meshStandardMaterial color="#267c55" roughness={.92}/></mesh>
  {Array.from({length:9},(_,i)=><mesh key={i} position={[0,.012,-12+i*3]} rotation-x={-Math.PI/2}><planeGeometry args={[19,.035]}/><meshBasicMaterial color="#ffffff" transparent opacity={.13}/></mesh>)}
  {[-1,1].map(s=><group key={s} position={[s*9.6,1,0]}><mesh><boxGeometry args={[.25,2,30]}/><meshStandardMaterial color="#18354a"/></mesh></group>)}
  {[-1,1].map(s=><group key={s} position={[0,1,s*14.8]}><mesh><boxGeometry args={[20,2,.25]}/><meshStandardMaterial color="#18354a"/></mesh></group>)}
  {[-1,1].map(s=><group key={s} position={[0,0,s*13.6]}><mesh position={[0,1.2,0]}><boxGeometry args={[5,.12,.18]}/><meshStandardMaterial color="#f4f7ff" metalness={.2}/></mesh><mesh position={[-2.45,.6,0]}><boxGeometry args={[.12,1.2,.18]}/><meshStandardMaterial color="#f4f7ff"/></mesh><mesh position={[2.45,.6,0]}><boxGeometry args={[.12,1.2,.18]}/><meshStandardMaterial color="#f4f7ff"/></mesh><mesh position={[0,.6,-s*.8]}><boxGeometry args={[4.9,1.1,.06]}/><meshStandardMaterial color="#ffffff" transparent opacity={.12} wireframe/></mesh></group>)}
  <mesh rotation-x={-Math.PI/2} position={[0,.02,0]}><ringGeometry args={[2.9,3,.08,96]}/><meshBasicMaterial color="#d7f6e8"/></mesh>
  <mesh rotation-x={-Math.PI/2} position={[0,.02,0]}><circleGeometry args={[.09,24]}/><meshBasicMaterial color="#d7f6e8"/></mesh>
  <mesh position={[0,4,-15.3]}><boxGeometry args={[20,5,.3]}/><meshStandardMaterial color="#12283a"/></mesh>
  <Text position={[0,4.1,-15.1]} fontSize={1.15} color="#d7ffed" anchorX="center">GOAL ARENA</Text>
  <Sparkles count={70} scale={[19,5,28]} size={2} speed={.25} opacity={.35} color="#a6f3d0"/>
 </group>
}
function PokemonModel({pokemon,position,rotation=0}:{pokemon:Pokemon,position:[number,number,number],rotation?:number}){
 return <group position={position} rotation-y={rotation}>
  <mesh castShadow position={[0,.72,0]}><capsuleGeometry args={[.48,.65,5,12]}/><meshStandardMaterial color={pokemon.color} roughness={.55}/></mesh>
  <mesh castShadow position={[0,1.42,.08]}><sphereGeometry args={[.47,20,16]}/><meshStandardMaterial color={pokemon.color}/></mesh>
  <mesh position={[-.17,1.48,.49]}><sphereGeometry args={[.065,12,12]}/><meshBasicMaterial color="#142235"/></mesh><mesh position={[.17,1.48,.49]}><sphereGeometry args={[.065,12,12]}/><meshBasicMaterial color="#142235"/></mesh>
  <mesh position={[0,1.25,.5]}><sphereGeometry args={[.09,12,12]}/><meshBasicMaterial color="#f5a6a6"/></mesh>
  <mesh position={[-.25,.18,0]}><capsuleGeometry args={[.14,.32,3,8]}/><meshStandardMaterial color={pokemon.accent}/></mesh><mesh position={[.25,.18,0]}><capsuleGeometry args={[.14,.32,3,8]}/><meshStandardMaterial color={pokemon.accent}/></mesh>
  <mesh position={[0,1.92,0]}><sphereGeometry args={[.1,12,12]}/><meshBasicMaterial color={pokemon.accent}/></mesh>
 </group>
}
function Ball({pos}:{pos:THREE.Vector3}){
 const ref=useRef<THREE.Mesh>(null)
 useFrame(()=>{if(ref.current)ref.current.position.copy(pos)})
 return <mesh ref={ref} castShadow><sphereGeometry args={[.43,24,24]}/><meshStandardMaterial color="#f7f8ff" roughness={.35}/><mesh><sphereGeometry args={[.435,12,12]}/><meshBasicMaterial color="#24364b" wireframe/></mesh></mesh>
}
function GameScene({pokemon,opponent,keys,net,online,roomSnapshot,onGoal}:{pokemon:Pokemon,opponent:Pokemon,keys:React.MutableRefObject<Set<string>>,net:any,online:boolean,roomSnapshot:React.MutableRefObject<Snapshot|null>,onGoal:(a:number,b:number)=>void}){
 const player=useRef<THREE.Group>(null), rival=useRef<THREE.Group>(null), ball=useRef<THREE.Vector3>(new THREE.Vector3(0,.45,0))
 const velocity=useRef(new THREE.Vector3()), ballVel=useRef(new THREE.Vector3()), tick=useRef(0), score=useRef([0,0]), lastGoal=useRef(0)
 const cameraTarget=useRef(new THREE.Vector3(0,7,18))
 useEffect(()=>{if(player.current)player.current.position.set(0,0,8);if(rival.current)rival.current.position.set(0,0,-8)},[])
 useFrame((state,dt)=>{
  const d=Math.min(dt,.04);tick.current++
  const p=player.current
  if(p){
   const k=keys.current, dir=new THREE.Vector3((k.has('KeyD')||k.has('ArrowRight')?1:0)-(k.has('KeyA')||k.has('ArrowLeft')?1:0),0,(k.has('KeyS')||k.has('ArrowDown')?1:0)-(k.has('KeyW')||k.has('ArrowUp')?1:0))
   if(dir.lengthSq()>0){dir.normalize();const speed=pokemon.speed*(k.has('ShiftLeft')?1.35:1);p.position.addScaledVector(dir,speed*d);p.rotation.y=Math.atan2(dir.x,dir.z)}
   p.position.x=THREE.MathUtils.clamp(p.position.x,-8.2,8.2);p.position.z=THREE.MathUtils.clamp(p.position.z,-12,12)
   const toBall=ball.current.clone().sub(p.position);toBall.y=0
   if(toBall.length()<1.25){const n=toBall.normalize();ballVel.current.x+=n.x*2.5*d;ballVel.current.z+=n.z*2.5*d}
   if(k.has('Space')&&toBall.length()<2.1){const aim=new THREE.Vector3(0,0,-1);ballVel.current.add(aim.multiplyScalar(pokemon.power*.8));ballVel.current.y=Math.max(ballVel.current.y,2.1)}
   if(k.has('KeyE')&&toBall.length()<3){ballVel.current.z-=pokemon.power*1.1*d}
  }
  // Lightweight deterministic arcade ball simulation for the first playable build.
  ballVel.current.y-=9.8*d;ball.current.addScaledVector(ballVel.current,d)
  if(ball.current.y<.43){ball.current.y=.43;ballVel.current.y=Math.abs(ballVel.current.y)*.58}
  if(Math.abs(ball.current.x)>8.9){ball.current.x=Math.sign(ball.current.x)*8.9;ballVel.current.x*=-.72}
  if(Math.abs(ball.current.z)>14.25){
   const side=ball.current.z<0?0:1
   if(Math.abs(ball.current.x)<2.35&&performance.now()-lastGoal.current>1200){score.current[side]++;lastGoal.current=performance.now();onGoal(score.current[0],score.current[1]);ball.current.set(0,.45,0);ballVel.current.set(0,0,0)}
   else {ball.current.z=Math.sign(ball.current.z)*14.25;ballVel.current.z*=-.7}
  }
  ballVel.current.multiplyScalar(Math.pow(.988,d*60))
  if(rival.current){
   const snap=roomSnapshot.current
   if(online&&snap){rival.current.position.set(snap.x,.0,snap.z);rival.current.rotation.y=snap.rot}
   else {const target=new THREE.Vector3(ball.current.x,0,ball.current.z>0?-7:7);rival.current.position.lerp(target,d*.55);rival.current.lookAt(ball.current.x,0,ball.current.z)}
  }
  if(tick.current%3===0&&online&&net.current?.role==='host'){
   const s:Snapshot={x:p?.position.x||0,z:p?.position.z||0,rot:p?.rotation.y||0,bx:ball.current.x,by:ball.current.y,bz:ball.current.z,bvx:ballVel.current.x,bvy:ballVel.current.y,bvz:ballVel.current.z,scoreA:score.current[0],scoreB:score.current[1],tick:tick.current}
   net.current.sendState(s)
  }
  const desired=new THREE.Vector3(ball.current.x*.24,8,ball.current.z+15)
  state.camera.position.lerp(desired,d*.8);state.camera.lookAt(ball.current.x*.3,0,ball.current.z-2)
 })
 return <><ambientLight intensity={1.15}/><directionalLight position={[4,12,8]} intensity={2.1} castShadow shadow-mapSize={[1024,1024]}/><Environment preset="city"/><Stadium/><Physics gravity={[0,-9.81,0]}><RigidBody type="fixed"><CuboidCollider args={[9,.3,15]} position={[0,-.3,0]}/></RigidBody></Physics>
  <group ref={player}><PokemonModel pokemon={pokemon} position={[0,0,0]}/></group><group ref={rival}><PokemonModel pokemon={opponent} position={[0,0,0]}/></group><Ball pos={ball.current}/>
 </>
}
export default function World(props:any){return <Canvas shadows dpr={[1,1.5]} camera={{position:[0,9,20],fov:48}} gl={{antialias:true,powerPreference:'low-power'}}><GameScene {...props}/></Canvas>}
