export const MAX_LEVEL=720;
export function xpRequired(level:number):number{return Math.max(100,Math.floor(level*100));}
export interface LevelResult<T>{value:T;levelsGained:number;remainingXp:number}
export function applyExperience<T extends {level:number;xp:number;maxHp:number;hp:number;attack:number}>(character:T,amount:number):LevelResult<T>{
 let value={...character,xp:Math.max(0,character.xp+Math.max(0,amount))};let levelsGained=0;
 while(value.level<MAX_LEVEL&&value.xp>=xpRequired(value.level)){value.xp-=xpRequired(value.level);value.level+=1;value.maxHp+=12;value.hp=value.maxHp;value.attack+=2;levelsGained+=1;}
 if(value.level>=MAX_LEVEL)value.xp=Math.min(value.xp,xpRequired(MAX_LEVEL)-1);
 return {value,levelsGained,remainingXp:value.xp};
}
export function levelProgress(level:number,xp:number):number{return Math.min(100,Math.max(0,xp/xpRequired(level)*100));}
