export type RaceId = 'human'|'elf'|'dwarf'|'orc'|'halfling'|'undead'|'draconic';
export type ClassId = 'warrior'|'paladin'|'rogue'|'ranger'|'mage'|'cleric'|'warlock'|'bard';
export interface GameItem {id:string;name:string;slot:string;rarity:string;attack:number;armor:number;description:string}
export interface Enemy {name:string;level:number;hp:number;maxHp:number;attack:number;armor:number;rank:string;zone:string;boss:boolean}
export interface Character {name:string;race:RaceId;classId:ClassId;className:string;level:number;xp:number;hp:number;maxHp:number;attack:number;armor:number;attributes:Record<string,number>}
export const RACES:{id:RaceId;name:string}[]=[{id:'human',name:'Human'},{id:'elf',name:'Elf'},{id:'dwarf',name:'Dwarf'},{id:'orc',name:'Orc'},{id:'halfling',name:'Halfling'},{id:'undead',name:'Undead'},{id:'draconic',name:'Draconic'}];
export const CLASSES:{id:ClassId;name:string}[]=[{id:'warrior',name:'Warrior'},{id:'paladin',name:'Paladin'},{id:'rogue',name:'Rogue'},{id:'ranger',name:'Ranger'},{id:'mage',name:'Mage'},{id:'cleric',name:'Cleric'},{id:'warlock',name:'Warlock'},{id:'bard',name:'Bard'}];
export const ITEMS:GameItem[]=[
{id:'iron-sword',name:'Ironbound Longsword',slot:'Weapon',rarity:'common',attack:5,armor:0,description:'A dependable blade forged for frontier patrols.'},
{id:'oak-shield',name:'Oakheart Shield',slot:'Off-hand',rarity:'uncommon',attack:0,armor:4,description:'A sturdy shield reinforced with iron bands.'},
{id:'scout-coat',name:'Marchwarden Coat',slot:'Chest',rarity:'rare',attack:1,armor:7,description:'Leather armor worn by scouts of the Ashen March.'},
{id:'ember-ring',name:'Emberglass Ring',slot:'Ring',rarity:'epic',attack:8,armor:1,description:'A warm ring carrying a fragment of old fire.'},
{id:'dawn-edge',name:'Dawnedge',slot:'Weapon',rarity:'legendary',attack:18,armor:0,description:'A legendary weapon said to glow before great battles.'},
{id:'stoneguard',name:'Stoneguard Plate',slot:'Chest',rarity:'rare',attack:0,armor:14,description:'Heavy armor made for standing against giants.'}
];
export const ENEMIES=[{name:'Ashen Wolf',rank:'Common'},{name:'March Bandit',rank:'Veteran'},{name:'Cinder Wisp',rank:'Elite'},{name:'Hollow Knight',rank:'Champion'},{name:'Mirefang Behemoth',rank:'Boss'}];
export function createCharacter(name:string,race:string,classId:string):Character{
 const cls=CLASSES.find(x=>x.id===classId)??CLASSES[0];const bonus=race==='dwarf'?18:race==='elf'?4:race==='orc'?10:0;const spell=classId==='mage'||classId==='cleric'||classId==='warlock';
 return {name,race:race as RaceId,classId:cls.id,className:cls.name,level:1,xp:0,hp:120+bonus,maxHp:120+bonus,attack:spell?15:18,armor:classId==='warrior'||classId==='paladin'?8:3,attributes:{strength:10+(classId==='warrior'?3:0),dexterity:10,intelligence:10+(spell?3:0),wisdom:10,constitution:10+(race==='dwarf'?3:0),vitality:10,spirit:10,luck:10,willpower:10,charisma:10}};
}
export function nextEnemy(level:number):Enemy{const boss=Math.random()<.08;const base=ENEMIES[Math.floor(Math.random()*ENEMIES.length)];const n=base.name;const hp=(boss?180:45)+level*12;return {name:boss?'Ashen March Warden':n,level,hp,maxHp:hp,attack:Math.floor(5+level*1.6+(boss?8:0)),armor:Math.floor(level*.45),rank:boss?'Boss':base.rank,zone:'The Ashen March',boss};}
export function rewardFor(enemy:Enemy,level:number){return {xp:Math.max(10,enemy.level*18+(enemy.boss?120:0)),gold:Math.max(3,Math.floor(level*2+(enemy.boss?35:8)))};}
