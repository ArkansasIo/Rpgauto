import type {GameItem} from '../data/game';
export type GearSlot='Weapon'|'Off-hand'|'Head'|'Chest'|'Hands'|'Legs'|'Feet'|'Ring'|'Amulet';
export interface EquipmentSet {[slot:string]:GameItem|undefined}
export function itemPower(item:GameItem):number{return Math.max(0,item.attack*2+item.armor);}
export function totalGearPower(items:GameItem[]):number{return items.reduce((sum,item)=>sum+itemPower(item),0);}
export function canEquip(item:GameItem,level:number):boolean{return level>=1&&Boolean(item.id)&&Boolean(item.slot);}
export function equipItem(inventory:GameItem[],itemId:string,level:number):{inventory:GameItem[];item:GameItem|null;error:string|null}{
 const item=inventory.find(x=>x.id===itemId);
 if(!item)return {inventory,item:null,error:'Item not found in inventory.'};
 if(!canEquip(item,level))return {inventory,item:null,error:'Character level is too low to equip this item.'};
 return {inventory:inventory.filter(x=>x!==item),item,error:null};
}
