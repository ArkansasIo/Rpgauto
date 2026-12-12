export interface ZoneDefinition {id:string;name:string;minLevel:number;maxLevel:number;biome:string;description:string;boss:string}
export interface DungeonDefinition {id:string;name:string;mode:'Dungeon'|'Raid'|'World Boss';players:string;minLevel:number;difficulty:string;description:string}
export const ZONES:ZoneDefinition[]=[
{id:'ashen-march',name:'The Ashen March',minLevel:1,maxLevel:25,biome:'Cinder grasslands',description:'A frontier of blackened fields, ruined watchtowers and restless spirits.',boss:'Ashen March Warden'},
{id:'gloamwood',name:'Gloamwood',minLevel:26,maxLevel:75,biome:'Haunted forest',description:'Ancient trees conceal forgotten shrines and predatory things.',boss:'The Briar Matriarch'},
{id:'frostbound-reach',name:'Frostbound Reach',minLevel:76,maxLevel:150,biome:'Glacial highlands',description:'A frozen realm where old fortresses sleep beneath the ice.',boss:'Jarl Skeldr'},
{id:'sunken-kingdom',name:'The Sunken Kingdom',minLevel:151,maxLevel:300,biome:'Drowned ruins',description:'A drowned empire whose bells still ring beneath the waves.',boss:'The Drowned Sovereign'},
{id:'shattered-crown',name:'The Shattered Crown',minLevel:301,maxLevel:720,biome:'Astral wasteland',description:'The broken edge of creation, where the oldest powers gather.',boss:'Crown-Eater Vharos'}
];
export const DUNGEONS:DungeonDefinition[]=[
{id:'embervault',name:'Embervault',mode:'Dungeon',players:'5 players',minLevel:10,difficulty:'Normal / Heroic',description:'Descend into a forge complex overrun by living flame.'},
{id:'hollow-crown',name:'The Hollow Crown',mode:'Dungeon',players:'5 players',minLevel:50,difficulty:'Veteran / Mythic',description:'A fallen royal crypt guarded by oathbound dead.'},
{id:'last-dawn',name:'Citadel of the Last Dawn',mode:'Raid',players:'10–20 players',minLevel:100,difficulty:'Raid',description:'Break the siege of a fortress caught between day and night.'},
{id:'worldroot',name:'The Worldroot',mode:'World Boss',players:'Open world',minLevel:75,difficulty:'Weekly encounter',description:'A colossal ancient entity threatens every surrounding region.'}
];
