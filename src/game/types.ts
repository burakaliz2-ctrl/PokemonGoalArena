export type PokemonId = 'pikachu'|'charmander'|'squirtle'|'bulbasaur'|'gengar'|'lucario'
export type Pokemon = {id:PokemonId,name:string,emoji:string,color:string,accent:string,speed:number,power:number,defense:number,ability:string,abilityLabel:string}
export const POKEMON:Pokemon[] = [
 {id:'pikachu',name:'Pikachu',emoji:'⚡',color:'#f7cf35',accent:'#fff1a3',speed:8.2,power:7.5,defense:5.8,ability:'thunder',abilityLabel:'Şimşek Şutu'},
 {id:'charmander',name:'Charmander',emoji:'🔥',color:'#ef813d',accent:'#ffd18d',speed:7.1,power:9,defense:5.4,ability:'fire',abilityLabel:'Alev Topu'},
 {id:'squirtle',name:'Squirtle',emoji:'💧',color:'#64b9e8',accent:'#c5edff',speed:6.8,power:6.7,defense:9,ability:'water',abilityLabel:'Su Dalgası'},
 {id:'bulbasaur',name:'Bulbasaur',emoji:'🌿',color:'#70b77b',accent:'#c9f4b0',speed:6.5,power:7,defense:9.2,ability:'vine',abilityLabel:'Sarmaşık'},
 {id:'gengar',name:'Gengar',emoji:'👻',color:'#8865b8',accent:'#d5b8ff',speed:8.7,power:7.8,defense:5.5,ability:'ghost',abilityLabel:'Gölge Atılımı'},
 {id:'lucario',name:'Lucario',emoji:'💥',color:'#477cae',accent:'#b6d9ff',speed:7.7,power:8.2,defense:7.2,ability:'aura',abilityLabel:'Aura Patlaması'}
]
export type Snapshot = {x:number,z:number,rot:number,bx:number,by:number,bz:number,bvx:number,bvy:number,bvz:number,scoreA:number,scoreB:number,tick:number}
