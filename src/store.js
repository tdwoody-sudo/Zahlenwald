export const characters=Object.freeze([{id:"luna",name:"Luna",guide:"Lottel"},{id:"amelia",name:"Amelia",guide:"Yoto"}]);
export const key="zahlenwald-v2";
export function empty(id){return {id,started:false,learning:{},story:{},spells:[],resume:null};}
export function load(storage){const raw=storage.getItem(key);if(raw===null)return {version:1,profiles:Object.fromEntries(characters.map(c=>[c.id,empty(c.id)]))};const data=JSON.parse(raw);if(data.version!==1||characters.some(c=>data.profiles?.[c.id]?.id!==c.id))throw Error("Unbekannter Spielstand");return data;}
export function save(storage,data){storage.setItem(key,JSON.stringify(data));}
export function reset(data,id){if(!characters.some(c=>c.id===id))throw Error("Unbekannte Figur");return {...data,profiles:{...data.profiles,[id]:empty(id)}};}
