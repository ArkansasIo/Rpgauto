import type { Character, GameItem } from '../data/game';
export interface SaveData {character:Character;gold:number;inventory:GameItem[];defeated:number;potions:number;zone:string;log:string[]}
const KEY='auto-battle-save-v1';
export function loadGame():SaveData|null{try{const raw=localStorage.getItem(KEY);if(!raw)return null;const value=JSON.parse(raw) as SaveData;if(!value.character||!Array.isArray(value.inventory))return null;return value;}catch{return null;}}
export function saveGame(data:SaveData):void{try{localStorage.setItem(KEY,JSON.stringify(data));}catch{/* Storage may be unavailable in private browsing. */}}
export function clearGame():void{try{localStorage.removeItem(KEY);}catch{/* Ignore unavailable storage. */}}
