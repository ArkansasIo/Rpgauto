export type ProfessionKind='Gathering'|'Crafting';
export interface Profession {id:string;name:string;kind:ProfessionKind;description:string;primaryOutput:string}
export const PROFESSIONS:Profession[]=[
{id:'mining',name:'Mining',kind:'Gathering',description:'Extract ore, stone and rare mineral deposits.',primaryOutput:'Ore and stone'},
{id:'herbalism',name:'Herbalism',kind:'Gathering',description:'Gather herbs, roots and alchemical reagents.',primaryOutput:'Herbs and reagents'},
{id:'skinning',name:'Skinning',kind:'Gathering',description:'Recover hides, scales and trophies from beasts.',primaryOutput:'Hides and scales'},
{id:'blacksmithing',name:'Blacksmithing',kind:'Crafting',description:'Forge weapons, armor, keys and metal components.',primaryOutput:'Weapons and plate armor'},
{id:'alchemy',name:'Alchemy',kind:'Crafting',description:'Brew healing, resistance and combat consumables.',primaryOutput:'Potions and elixirs'},
{id:'enchanting',name:'Enchanting',kind:'Crafting',description:'Disenchant equipment and apply magical properties.',primaryOutput:'Enchants and dust'},
{id:'leatherworking',name:'Leatherworking',kind:'Crafting',description:'Create leather armor, kits and rugged accessories.',primaryOutput:'Leather armor'},
{id:'tailoring',name:'Tailoring',kind:'Crafting',description:'Weave cloth armor, bags and magical garments.',primaryOutput:'Cloth armor and bags'}
];
