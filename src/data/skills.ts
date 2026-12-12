export interface SkillDefinition {id:string;name:string;category:'Active'|'Passive';description:string;unlockLevel:number;cooldownSeconds:number}
export const SKILLS:SkillDefinition[]=[
{id:'heavy-strike',name:'Heavy Strike',category:'Active',description:'A committed weapon attack that deals increased physical damage.',unlockLevel:1,cooldownSeconds:5},
{id:'guarded-stance',name:'Guarded Stance',category:'Active',description:'Brace against incoming attacks and improve mitigation.',unlockLevel:5,cooldownSeconds:18},
{id:'battle-focus',name:'Battle Focus',category:'Passive',description:'Increase critical strike rating through disciplined training.',unlockLevel:10,cooldownSeconds:0},
{id:'second-wind',name:'Second Wind',category:'Active',description:'Recover a portion of maximum health.',unlockLevel:15,cooldownSeconds:45},
{id:'weapon-mastery',name:'Weapon Mastery',category:'Passive',description:'Improve damage with the currently equipped weapon family.',unlockLevel:25,cooldownSeconds:0},
{id:'unyielding-will',name:'Unyielding Will',category:'Passive',description:'Gain resistance to control effects and execution damage.',unlockLevel:40,cooldownSeconds:0}
];
