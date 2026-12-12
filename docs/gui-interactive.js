/* Auto Battle interactive RPG workspace v3 — all 61 submenu systems populated & interactive. */
(()=>{"use strict";
const $=id=>document.getElementById(id),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY="auto-battle-interactive-v2";
const seed={
 profile:{name:"New Adventurer",race:"Aelorian",className:"Warrior",subclass:"Vanguard",level:1,title:"Wayfarer",realm:"Local Realm",playtime:0},
 stats:{strength:10,dexterity:10,constitution:10,intelligence:10,wisdom:10,charisma:10,vitality:10,spirit:10,luck:10,willpower:10,points:5},
 inventory:[
  {id:"starter-blade",name:"Wayfarer's Tempered Blade",type:"Weapon",rarity:"Uncommon",quantity:1,level:1,slot:"weapon",power:5,description:"A keen steel blade balanced for frontier expeditions."},
  {id:"scout-jerkin",name:"Scout's Azure Jerkin",type:"Armor",rarity:"Rare",quantity:1,level:2,slot:"chest",power:5,description:"Reinforced travel leather stitched with storm-ward thread."},
  {id:"ember-ring",name:"Aelorian Ember Ring",type:"Accessory",rarity:"Epic",quantity:1,level:3,slot:"accessory",power:6,description:"A warm runed band humming with arcane fury."},
  {id:"vitality-elixir",name:"Vitality Elixir",type:"Consumable",rarity:"Uncommon",quantity:3,level:1,slot:"",power:35,description:"Restores 35 HP in battle or between encounters."},
  {id:"iron-shard",name:"Iron Shard",type:"Material",rarity:"Common",quantity:8,level:1,slot:"",description:"Useful for basic smithing."}
 ],
 gear:[
  {id:"starter-blade",name:"Wayfarer's Tempered Blade",slot:"Main Hand",rarity:"Uncommon",level:1,power:5},
  {id:"scout-jerkin",name:"Scout's Azure Jerkin",slot:"Chest",rarity:"Rare",level:2,power:5}
 ],
 abilities:[
  {id:"ability-strike",name:"Measured Strike",type:"Weapon Art",cost:"10 stamina",cooldown:"3s",status:"Equipped"},
  {id:"ability-guard",name:"Guard Stance",type:"Defensive",cost:"8 stamina",cooldown:"8s",status:"Equipped"},
  {id:"ability-whirl",name:"Whirlwind Arc",type:"Area",cost:"18 stamina",cooldown:"10s",status:"Known"}
 ],
 quests:[
  {id:"quest-first-road",name:"The First Road",status:"Active",progress:"1/3",reward:"100 XP · 25 gold"},
  {id:"quest-ash-beasts",name:"Cull the Border Beasts",status:"Active",progress:"2/5",reward:"160 XP · 45 gold"},
  {id:"quest-forge-spark",name:"Reignite the Hearth",status:"Available",progress:"0/1",reward:"90 XP · 35 gold"}
 ],
 records:{},history:[]
};

const dungeonRegions=[
["frostmere","Frostmere Reach","glacial",["Rimewatch Keep","Blueglass Vault","Wintervein Hollow","Frostbound Crypt","Snowblind Bastion","Aurora Sanctum"]],
["sunscar","Sunscar Expanse","desert",["Suncleft Temple","Mirage Cistern","Dunegrave Tomb","Scorpion Crown","Glasswind Prison","Oasis of Ash"]],
["redwaste","The Redwaste","badlands",["Rustfang Quarry","Bloodstone Hold","Cindertrail Caverns","Dustlord Sepulcher","Ironroot Warren","Red Banner Fortress"]],
["moonfen","Moonfen Marches","haunted wetlands",["Wispwater Chapel","Drowned Bellworks","Mirewatch Refuge","Moonlit Barrows","Bogmother's Den","Sable Reed Monastery"]],
["stormcoast","Stormcoast","tempest coast",["Galehook Lighthouse","Saltspire Garrison","Thunderhead Vault","Shipbreaker Warrens","Tempest Reliquary","Tidecaller Arena"]],
["deepdelve","The Deepdelve","underground",["Obsidian Mine","Echoing Geode","Underking's Court","Crystal Maw","Buried Foundry","The Blind Labyrinth"]],
["verdant","Verdant Expanse","jungle",["Vinecrown Ziggurat","Emerald Canopy","Basilisk Garden","Serpent King's Nest","Sunroot Temple","The Roothollow"]],
["highrealm","The Highrealm","skyborne",["Cloudpiercer Tower","Skyglass Basilica","Zephyr Bastion","Fallen Star Dock","Windcarved Archive","The Aerie Below"]],
["duskfall","Duskfall Province","gloaming",["Duskwatch Manor","Gloamspire Prison","Ravenfall Abbey","Twilight Arsenal","Black Lantern Vault","The Last Procession"]],
["soulreach","Soulreach","spirit realm",["Ancestor's Gate","Whispering Ossuary","Pale River Shrine","Soulbinder's Court","Lanternless Catacomb","The Mourning Hall"]],
["dragonspine","Dragonspine March","draconic highlands",["Wyrmrest Crag","Scaleheart Cavern","Ashwing Aerie","Drakefall Citadel","The Molten Roost","Elderfang Crucible"]],
["starfall","Starfall Frontier","astral",["Cometfall Observatory","Astral Bastion","Meteoric Vault","The Shardway","Starlit Reliquary","Nova Engine"]],
["voidreach","Voidreach","outer void",["Nullgate Citadel","Unmaking Vault","Blackstar Monastery","The Fractured Choir","Abyssglass Labyrinth","Endless Meridian"]]
];
const coreDungeons=[
["drowned-archive","The Drowned Archive","Flooded library",20,80],
["embervault-foundry","Embervault Foundry","Molten industrial forge",60,140],
["thornwake-hollow","Thornwake Hollow","Overgrown catacombs",100,180],
["glass-moon-observatory","Glass Moon Observatory","Arcane observatory",150,240],
["blacktide-bastion","Blacktide Bastion","Coastal fortress",200,300],
["hollow-crown-necropolis","Hollow Crown Necropolis","Royal crypt",260,360],
["skybreak-monastery","Skybreak Monastery","Floating martial temple",320,420],
["ashen-gate-prison","Ashen Gate Prison","Planar prison",380,480],
["eclipse-spire","Eclipse Spire","Lightless tower",460,560],
["worldroot-sanctum","Worldroot Sanctum","Primordial grove",540,640],
["aetherion-descent","Aetherion Descent","Celestial warship",600,700],
["abyssal-engine","Abyssal Engine","Reality forge",660,720]
];
const dungeons=coreDungeons.map(x=>({id:x[0],name:x[1],theme:x[2],level:x[3],levelMax:x[4],party:5,bosses:3,tier:x[0]==="abyssal-engine"?"Mythic":"Normal",status:"Available"}));
dungeonRegions.forEach((region,ri)=>region[3].forEach((name,si)=>{const ordinal=ri*6+si,level=Math.min(1+ordinal*9,694);dungeons.push({id:region[0]+"-"+String(si+1).padStart(2,"0"),name,theme:region[2]+" · "+region[1],level,levelMax:Math.min(720,level+79),party:5,bosses:3,tier:ordinal>50?"Mythic":ordinal>30?"Heroic":"Normal",status:"Available"})}));
const raidNames=[["citadel-of-the-first-flame","Citadel of the First Flame","180–300",2],["tempest-crown","Tempest Crown","300–420",3],["shattered-worldroot","The Shattered Worldroot","420–560",5],["eclipse-of-axioms","Eclipse of Axioms","560–720",7]];
const weaponNames=["Greatsword","Longsword","Shortsword","Rapier","Katana","Scimitar","Axe","Greataxe","Mace","Warhammer","Spear","Polearm","Dagger","Fist","Scythe","Bow","Crossbow","Gun","Throwing","Staff","Wand","Tome","Catalyst"];

seed.records={
 dungeons,
 raids:raidNames.map(x=>({id:x[0],name:x[1],level:x[2],difficulty:"Normal",bosses:12,status:"Available",tier:x[3]})),
 bosses:dungeons.flatMap(d=>[1,2,3].map(n=>({id:d.id+"-boss-"+n,name:d.name+" Guardian "+n,region:d.theme,rank:n===3?"Boss":"Elite",level:d.level,status:"Discovered"}))),
 worldtiers:[
  ["Adventurer","1–80",100,100,100,"Active"],
  ["Veteran","81–160",150,130,135,"Available"],
  ["Champion","161–240",225,175,180,"Locked"],
  ["Nightmare","241–320",320,235,240,"Locked"],
  ["Torment","321–400",450,310,320,"Locked"],
  ["Mythic","401–480",620,400,420,"Locked"],
  ["Ascendant","481–560",840,510,550,"Locked"],
  ["Eternal","561–640",1120,650,720,"Locked"],
  ["Abyssal","641–720",1500,820,950,"Locked"]
 ].map((x,i)=>({id:"world-tier-"+(i+1),name:x[0],minLevel:i*80+1,enemyScale:x[2],xpBonus:x[3],lootBonus:x[4],tier:i+1,status:x[5]})),
 tower:Array.from({length:100},(_,i)=>({id:"tower-floor-"+(i+1),name:"Floor "+(i+1)+((i+1)%10===0?" · Guardian":""),level:i+1,chapter:Math.ceil((i+1)/10),status:i===0?"Available":"Locked",category:(i+1)%10===0?"Guardian":"Floor",claimed:false})),
 fortress:Array.from({length:100},(_,i)=>({id:"fortress-floor-"+(i+1),name:"Fortress Floor "+(i+1)+((i+1)%10===0?" · Gate":""),floor:i+1,level:i+1,chapter:Math.ceil((i+1)/10),guardian:(i+1)%10===0?"Gate Warden "+Math.ceil((i+1)/10):"Sentinel",status:i===0?"Unlocked":"Locked",category:(i+1)%10===0?"Guardian Gate":"Expedition"})),
 weaponarts:weaponNames.map((name,i)=>({id:"weapon-mastery-"+(i+1),name:name+" Mastery",weapon:name,mastery:1,resource:"Stamina",cost:12,cooldown:4,effect:"Focused "+name.toLowerCase()+" technique.",status:i<2?"Equipped":"Available"})),
 progression:Array.from({length:12},(_,i)=>({id:"level-band-"+(i+1),name:["First Steps","Awakening","Ascendant Path","Veteran March","Heroic Age","Mythic Crucible","Sovereign Era","Eternal War","Celestial Reach","Godforged Path","The Beyond","Final Horizon"][i],level:(i*60+1),xp:(i+1)*2500,reward:"Band "+(i+1)+" Title & +5 Stat Bonus",milestone:(i+1)*60,status:i===0?"Available":"Locked"})),
 professions:["Alchemy","Blacksmithing","Enchanting","Engineering","Herbalism","Inscription","Jewelcrafting","Leatherworking","Mining","Skinning","Tailoring","Cooking","Fishing","Archaeology"].map(name=>({id:"profession-"+name.toLowerCase(),name,category:["Cooking","Fishing","Archaeology"].includes(name)?"Secondary":["Herbalism","Mining","Skinning"].includes(name)?"Gathering":"Crafting",skill:1,cap:100,specialization:"General",status:"Active"})),
 trials:Array.from({length:10},(_,i)=>({id:"trial-"+(i+1),name:"Ascendant Trial "+(i+1),tier:i+1,recommendedLevel:(i+1)*60,objective:"Defeat the trial guardian within time limit",timeLimit:180,status:i===0?"Available":"Locked"})),
 fortressraids:Array.from({length:10},(_,i)=>({id:"fortress-guardian-"+(i+1),name:"Guardian of Floor "+((i+1)*10),floor:(i+1)*10,bosses:3,difficulty:i>6?"Mythic":i>3?"Heroic":"Normal",party:8,status:i===0?"Available":"Locked"})),
 fortressevents:["Escort the Wayfinder","Defend the Rune Anchor","Recover the Lost Relic","Survive the Void Storm","Protect the Forge","Seal the Rift","Hunt the Floor Stalker","Restore the Beacon","Rescue the Expedition","Challenge the Guardian's Herald"].map((name,i)=>({id:"fortress-event-"+(i+1),name,floor:(i+1)*10,eventType:["Escort","Defense","Relic","Survival","Defense","Rift","Hunt","Recovery","Rescue","Challenge"][i],severity:i>6?"Deadly":i>3?"Major":"Moderate",reward:"Fortress Seal & XP",status:"Available"})),
 spellbook:[
  ["Warding Rune","Abjuration","Shield","Mana",12,8],["Solar Lance","Celestial","Damage","Faith",18,5],["Void Snare","Void","Control","Essence",22,12],["Tempest Chain","Storm","Damage","Mana",25,7],["Blood Price","Blood","Hybrid","Health",10,15],["Wild Recovery","Nature","Healing","Nature",20,10],["Hourglass Step","Chronomancy","Mobility","Mana",16,14],["Grave Call","Necromancy","Summon","Soul",30,30],["Mirror Double","Illusion","Utility","Mana",14,20],["Mind Lull","Enchantment","Control","Focus",16,16],["Arcane Burst","Evocation","Damage","Mana",20,6],["Waygate","Conjuration","Mobility","Mana",35,60],["True Sight","Divination","Utility","Focus",8,25],["Stone Skin","Transmutation","Shield","Mana",15,18],["Infernal Brand","Infernal","Damage","Soul",24,9],["Rune Shatter","Runic","Damage","Essence",18,8]
 ].map((x,i)=>({id:"spell-"+(i+1),name:x[0],school:x[1],form:x[2],resource:x[3],cost:x[4],cooldown:x[5],status:i<3?"Equipped":"Known"})),
 ranks:[
  {id:"rank-track-1",name:"Wayfarer (Adventurer)",track:"Adventurer",rank:1,points:120,status:"Equipped"},
  {id:"rank-track-2",name:"Contender (Arena)",track:"Arena",rank:1,points:40,status:"Unlocked"},
  {id:"rank-track-3",name:"Initiate (Guild)",track:"Guild",rank:1,points:75,status:"Unlocked"},
  {id:"rank-track-4",name:"Apprentice (Profession)",track:"Profession",rank:1,points:60,status:"Unlocked"}
 ],
 talents:[
  {id:"talent-1",name:"Weapon Mastery",tree:"Assault",tier:1,cost:1,effect:"+3 Attack Power per rank",rank:1,status:"Selected"},
  {id:"talent-2",name:"Iron Skin",tree:"Sentinel",tier:1,cost:1,effect:"+4 Armor & +10 Max HP",rank:0,status:"Available"},
  {id:"talent-3",name:"Arcane Focus",tree:"Mystic",tier:1,cost:1,effect:"+4 Spell Power",rank:0,status:"Available"},
  {id:"talent-4",name:"Executioner's Edge",tree:"Assault",tier:2,cost:2,effect:"+4% Critical Chance",rank:0,status:"Available"},
  {id:"talent-5",name:"Bastion Resolve",tree:"Sentinel",tier:2,cost:2,effect:"+5% Block & Control Resist",rank:0,status:"Available"},
  {id:"talent-6",name:"Aether Surge",tree:"Mystic",tier:3,cost:2,effect:"Abilities trigger Haste burst",rank:0,status:"Locked"}
 ],
 reputation:[
  {id:"rep-1",name:"Wayfarers' Guild",standing:"Friendly",renown:2,points:240,reward:"Traveler's Signet at Honored"},
  {id:"rep-2",name:"Cinder Court",standing:"Neutral",renown:1,points:90,reward:"Ember Forged Recipe"},
  {id:"rep-3",name:"Verdant Circle",standing:"Friendly",renown:2,points:180,reward:"Botanist Pouch"},
  {id:"rep-4",name:"Ancient Watch",standing:"Neutral",renown:1,points:65,reward:"Sentinel Cloak Transmog"},
  {id:"rep-5",name:"Silverdawn Order",standing:"Neutral",renown:1,points:40,reward:"Sunforged Crest"}
 ],
 companions:[
  {id:"comp-1",name:"Gareth the Shieldbearer",species:"Aelorian Knight",level:3,ability:"Aegis Intervene (+Armor)",status:"Active"},
  {id:"comp-2",name:"Lyra Emberweaver",species:"Arcanist Ally",level:2,ability:"Searing Bolt (+Damage)",status:"Owned"},
  {id:"comp-3",name:"Sable Trailhound",species:"Hound Companion",level:2,ability:"Keen Scent (+Loot Find)",status:"Favorited"},
  {id:"comp-4",name:"Alden the Chronicler",species:"Scholar",level:1,ability:"Field Notes (+5% XP)",status:"Stabled"}
 ],
 armory:[
  {id:"arm-1",name:"Vanguard Steel Cuirass",slot:"Chest",source:"Starter Guild Issue",rarity:"Uncommon",status:"Equipped"},
  {id:"arm-2",name:"Sunscar Brigandine",slot:"Chest",source:"Sunscar Expanse",rarity:"Rare",status:"Collected"},
  {id:"arm-3",name:"Aelorian Ceremonial Cloak",slot:"Back",source:"Wayfarers' Guild",rarity:"Epic",status:"Favorited"},
  {id:"arm-4",name:"Runeforged Greaves",slot:"Legs",source:"Embervault Foundry",rarity:"Rare",status:"Collected"}
 ],
 eldenLibrary:[
  {id:"moonveil",name:"Moonveil",category:"Weapons",slot:"weapon",scaling:"INT / DEX",weight:6,skill:"Transient Moonlight",rarity:"Rare",itemLevel:24,power:8},
  {id:"dark-moon-greatsword",name:"Dark Moon Greatsword",category:"Weapons",slot:"weapon",scaling:"INT / STR",weight:10,skill:"Moonlight Greatsword",rarity:"Legendary",itemLevel:40,power:14},
  {id:"erdtree-favor",name:"Erdtree's Favor",category:"Talismans",slot:"accessory",scaling:"Utility",weight:1,skill:"Max HP & Stamina",rarity:"Epic",itemLevel:32,power:9}
 ],
 enhancements:[
  {id:"enh-1",name:"Wayfarer's Blade",level:1,rank:1,attempts:5,affix:"+4 Attack Power",status:"Ready"},
  {id:"enh-2",name:"Worn Trail Cloak",level:1,rank:0,attempts:5,affix:"+2 Armor Mitigation",status:"Ready"},
  {id:"enh-3",name:"Knight's Signet",level:5,rank:2,attempts:3,affix:"+3% Critical Chance",status:"In progress"}
 ],
 runesGems:[
  {id:"gem-1",name:"Ruby of Ember Power",type:"Gem",rarity:"Rare",level:10,effect:"+6 Attack Power",status:"Socketed"},
  {id:"gem-2",name:"Sapphire of Clarity",type:"Gem",rarity:"Uncommon",level:8,effect:"+12 Max MP",status:"Owned"},
  {id:"gem-3",name:"Obsidian Ward Rune",type:"Rune",rarity:"Epic",level:20,effect:"+10 Armor & +5 Resist",status:"Owned"},
  {id:"gem-4",name:"Aelorian Keystone",type:"Runeword",rarity:"Legendary",level:35,effect:"+8% All Combat Stats",status:"Stored"}
 ],
 hudProfiles:[
  {id:"hud-1",name:"Aelorian Dark Fantasy",targetFrame:"Standard",threat:"Minimal",resources:"All",status:"Active"},
  {id:"hud-2",name:"Minimal Combat Focus",targetFrame:"Compact",threat:"Off",resources:"Minimal",status:"Saved"},
  {id:"hud-3",name:"Raid Commander Layout",targetFrame:"Expanded",threat:"Full",resources:"All",status:"Draft"}
 ],
 abilities:[
  {id:"ab-1",name:"Measured Strike",type:"Weapon Art",cost:"10 stamina",cooldown:"3s",status:"Equipped"},
  {id:"ab-2",name:"Guard Stance",type:"Defensive",cost:"8 stamina",cooldown:"8s",status:"Equipped"},
  {id:"ab-3",name:"Sundering Cleave",type:"Offensive",cost:"16 stamina",cooldown:"6s",status:"Known"},
  {id:"ab-4",name:"Rallying Cry",type:"Support",cost:"15 spirit",cooldown:"20s",status:"Known"}
 ],
 combatEffects:[
  {id:"eff-1",name:"Ignite Burn",type:"Damage over time",duration:6,potency:14,counter:"Water / Cleanse"},
  {id:"eff-2",name:"Frostbite Chill",type:"Debuff",duration:8,potency:20,counter:"Fire / Mobility"},
  {id:"eff-3",name:"Aegis Barrier",type:"Barrier",duration:10,potency:35,counter:"Pierce / Shatter"},
  {id:"eff-4",name:"Battle Haste",type:"Buff",duration:12,potency:15,counter:"Dispel Magic"}
 ],
 pveBuilds:[
  {id:"pve-1",name:"Vanguard Delver",className:"Fighter / Vanguard",role:"Tank",content:"Dungeon",gearScore:120,notes:"Steady sustain + Iron Guard"},
  {id:"pve-2",name:"Boss-Breaker",className:"Fighter / Berserker",role:"DPS",content:"Raid",gearScore:185,notes:"High crit & Power Strike priority"},
  {id:"pve-3",name:"Solo Climber",className:"Cleric / Warden",role:"Support",content:"Tower",gearScore:150,notes:"Self-healing + steady mitigation"}
 ],
 pvpBuilds:[
  {id:"pvp-1",name:"Arena Duelist",className:"Rogue / Assassin",role:"Burst",content:"Solo",mode:"Arena",rating:1150,notes:"Open with stun then burst"},
  {id:"pvp-2",name:"Objective Anchor",className:"Fighter / Sentinel",role:"Frontline",mode:"Battleground",rating:1080,notes:"Hold cap nodes with Guard"}
 ],
 locations:[
  {id:"loc-1",name:"The Greenway",region:"Heartlands",biome:"Grassland",level:1,status:"Visited"},
  {id:"loc-2",name:"Mosswood Forest",region:"Heartlands",biome:"Forest",level:3,status:"Discovered"},
  {id:"loc-3",name:"Forgotten Ruins",region:"Outer Reaches",biome:"Ruins",level:5,status:"Unlocked"},
  {id:"loc-4",name:"Whispering Caverns",region:"Deepdelve",biome:"Cavern",level:8,status:"Unknown"},
  {id:"loc-5",name:"Ashen Highlands",region:"Redwaste",biome:"Volcanic",level:12,status:"Unknown"},
  {id:"loc-6",name:"Dragon's Reach",region:"Dragonspine",biome:"Highlands",level:18,status:"Unknown"}
 ],
 biomes:[
  {id:"bio-1",name:"Temperate Greenway",region:"Heartlands",climate:"Mild breeze",level:1,hazard:"None",status:"Visited"},
  {id:"bio-2",name:"Mosswood Canopy",region:"Heartlands",climate:"Damp rain",level:4,hazard:"Spore mist",status:"Discovered"},
  {id:"bio-3",name:"Ashen Volcanic Ridge",region:"Redwaste",climate:"Scorching heat",level:12,hazard:"Ash burn",status:"Unknown"},
  {id:"bio-4",name:"Frostfall Tundra",region:"Frostmere",climate:"Sub-zero",level:24,hazard:"Biting chill",status:"Unknown"}
 ],
 worldEvents:[
  {id:"evt-1",name:"Wolf Moon Hunt",region:"Mosswood Forest",eventType:"Public",level:3,duration:20,status:"Active"},
  {id:"evt-2",name:"Merchant Fair",region:"The Greenway",eventType:"Harvest",level:1,duration:30,status:"Active"},
  {id:"evt-3",name:"Arcane Crystal Surge",region:"Whispering Caverns",eventType:"Invasion",level:8,duration:25,status:"Scheduled"},
  {id:"evt-4",name:"Skybreak Bastion Siege",region:"Stormcoast",eventType:"World Boss",level:15,duration:40,status:"Scheduled"}
 ],
 strongholds:[
  {id:"str-1",name:"Aegis Watchtower",region:"The Greenway",owner:"Wayfarers' Guild",level:3,defenses:85,status:"Allied"},
  {id:"str-2",name:"Redwaste Bastion",region:"The Redwaste",owner:"Ironclad Raiders",level:14,defenses:140,status:"Contested"},
  {id:"str-3",name:"Stormcoast Citadel",region:"Stormcoast",owner:"Silverdawn Order",level:22,defenses:210,status:"Under siege"}
 ],
 gatheringRoutes:[
  {id:"gath-1",name:"Greenway Herb Loop",profession:"Herbalism",region:"The Greenway",resource:"herb",yield:2,status:"Tracked"},
  {id:"gath-2",name:"Coppervein Ridge",profession:"Mining",region:"Forgotten Ruins",resource:"iron",yield:3,status:"Discovered"},
  {id:"gath-3",name:"Crystal Cavern Seam",profession:"Mining",region:"Whispering Caverns",resource:"crystal",yield:1,status:"Discovered"}
 ],
 groupListings:[
  {id:"grp-1",name:"Rimewatch Keep Delve",activity:"Dungeon",roles:"Tank, Healer, 3 DPS",level:10,difficulty:"Normal",status:"Open"},
  {id:"grp-2",name:"Floating Fortress Floor 10",activity:"Trial",roles:"1-8 Adventurers",level:10,difficulty:"Normal",status:"Open"},
  {id:"grp-3",name:"Dragon's Reach World Hunt",activity:"World Boss",roles:"Any",level:18,difficulty:"Heroic",status:"Open"}
 ],
 campaignChapters:[
  {id:"cmp-1",name:"The Broken Signal",act:1,chapter:1,prerequisite:"None",choice:"Investigate the Greenway Beacon",status:"In progress"},
  {id:"cmp-2",name:"The Mossbound Pact",act:1,chapter:2,prerequisite:"Chapter 1",choice:"Parley with the Forest Wardens",status:"Available"},
  {id:"cmp-3",name:"Echoes Below",act:2,chapter:3,prerequisite:"Chapter 2",choice:"Descend into Sunken Vaults",status:"Locked"},
  {id:"cmp-4",name:"The Shattered Accord",act:2,chapter:4,prerequisite:"Chapter 3",choice:"Confront the Fracture",status:"Locked"}
 ],
 bounties:[
  {id:"bnt-1",name:"Clear Greenway Slimes",issuer:"Wayfarers' Guild",target:"5 Slimes (0/5)",region:"The Greenway",reward:"35 gold · 50 XP",status:"Accepted"},
  {id:"bnt-2",name:"Collect Iron Shards",issuer:"Quartermaster",target:"3 Iron Shards",region:"Forgotten Ruins",reward:"40 gold · 40 XP",status:"Available"},
  {id:"bnt-3",name:"Defeat Cave Stalker",issuer:"Ancient Watch",target:"1 Elite Stalker",region:"Whispering Caverns",reward:"75 gold · 120 XP",status:"Available"}
 ],
 achievements:[
  {id:"ach-1",name:"First Blood",category:"Combat",points:10,criteria:"Defeat 1 monster",reward:"Initiate Title",status:"In progress"},
  {id:"ach-2",name:"Master Collector",category:"Collection",points:20,criteria:"Own 5+ inventory items",reward:"Packrat Badge",status:"In progress"},
  {id:"ach-3",name:"Master Crafter",category:"Profession",points:25,criteria:"Craft equipment at the workbench",reward:"Artisan Crest",status:"Locked"},
  {id:"ach-4",name:"Seasoned Explorer",category:"Exploration",points:30,criteria:"Reach Level 5",reward:"Pathfinder Title",status:"Locked"}
 ],
 craftQueue:[
  {id:"cr-1",name:"Iron Blade",profession:"Blacksmithing",skill:1,materials:"3 iron, 1 herb",quantity:1,status:"Ready"},
  {id:"cr-2",name:"Warden's Charm",profession:"Jewelcrafting",skill:1,materials:"2 crystal, 2 herb",quantity:1,status:"Ready"},
  {id:"cr-3",name:"Runed Armour",profession:"Blacksmithing",skill:3,materials:"4 iron, 2 crystal",quantity:1,status:"Known"},
  {id:"cr-4",name:"Field Tonic",profession:"Alchemy",skill:1,materials:"2 herb",quantity:1,status:"Ready"}
 ],
 refining:[
  {id:"ref-1",name:"Smelt Iron Ore -> Shards",operation:"Refine",quantity:3,output:"2 Iron + 15 XP",status:"Ready"},
  {id:"ref-2",name:"Transmute Herb -> Crystal",operation:"Transmute",quantity:3,output:"1 Arcane Crystal",status:"Ready"},
  {id:"ref-3",name:"Salvage Damaged Gear",operation:"Salvage",quantity:1,output:"2 Iron Shards",status:"Ready"}
 ],
 tradeRecords:[
  {id:"tr-1",name:"Restorative Tonic Pack",price:15,quantity:3,seller:"Quartermaster Vance",market:"Local",status:"Listed"},
  {id:"tr-2",name:"Sunforged Greatsword",price:65,quantity:1,seller:"Armorer Bram",market:"Local",status:"Listed"},
  {id:"tr-3",name:"Arcane Focus Crystal",price:40,quantity:2,seller:"Alchemist Lyra",market:"Local",status:"Listed"}
 ],
 friends:[
  {id:"fr-1",name:"Kaelen Ironhart",realm:"Local Realm",level:14,note:"Dungeon tank partner",status:"Online"},
  {id:"fr-2",name:"Seraphina Voss",realm:"Local Realm",level:19,note:"Grandmaster Alchemist",status:"Away"},
  {id:"fr-3",name:"Rowan Swift",realm:"Local Realm",level:8,note:"Tower climbing buddy",status:"Offline"}
 ],
 party:[
  {id:"pt-1",name:"New Adventurer (You)",role:"DPS",level:1,status:"Ready"},
  {id:"pt-2",name:"Gareth the Shieldbearer",role:"Tank",level:3,status:"Ready"},
  {id:"pt-3",name:"Lyra Emberweaver",role:"Healer",level:2,status:"Invited"}
 ],
 guild:[
  {id:"gld-1",name:"Order of the Shattered Accord",rank:"Leader",level:4,status:"Leader"},
  {id:"gld-2",name:"Vance the Quartermaster",rank:"Officer",level:12,status:"Officer"},
  {id:"gld-3",name:"Guild Treasury Ledger",rank:"Member",level:4,status:"Member"}
 ],
 chat:[
  {id:"ch-1",name:"Welcome Notice",type:"System",message:"Browser session ready. Local chat notes stay in this browser.",status:"Sent"},
  {id:"ch-2",name:"Gareth",type:"Party",message:"Ready whenever you want to clear Floor 1 of the Tower.",status:"Sent"},
  {id:"ch-3",name:"Quartermaster",type:"Trade",message:"Fresh tonics and iron supplies stocked in the Economy board.",status:"Sent"}
 ],
 arenaMatches:[
  {id:"ar-1",name:"1v1 Proving Grounds",bracket:"Solo",rating:1000,result:"Pending",status:"Ready"},
  {id:"ar-2",name:"2v2 Vanguard Skirmish",bracket:"2v2",rating:1025,result:"Pending",status:"Ready"},
  {id:"ar-3",name:"3v3 Ash Crucible",bracket:"3v3",rating:1050,result:"Pending",status:"Ready"}
 ],
 battlegrounds:[
  {id:"bg-1",name:"Shattered Basin",map:"Highland Basin",team:"Gold",objective:"Hold 3 Resource Nodes",score:0,status:"Available"},
  {id:"bg-2",name:"Stormcoast Keep",map:"Coastal Fortress",team:"Blue",objective:"Breach Outer Gate",score:0,status:"Available"}
 ],
 rankedSeasons:[
  {id:"rnk-1",name:"Season I · Shattered Crown",tier:"Silver II",rating:1040,wins:3,losses:1,status:"Active"}
 ],
 mounts:[
  {id:"mnt-1",name:"Trail Horse",species:"Equine",speed:15,source:"Starter Stable",status:"Active"},
  {id:"mnt-2",name:"Moss Stag",species:"Cervine",speed:25,source:"Mosswood Renown",status:"Owned"},
  {id:"mnt-3",name:"Ember Drake",species:"Drake",speed:40,source:"Dragonspine Trial",status:"Locked"}
 ],
 pets:[
  {id:"pet-1",name:"Ashen Pup",species:"Canine",bond:2,ability:"+2% Luck Find",status:"Active"},
  {id:"pet-2",name:"Lantern Wisp",species:"Construct",bond:1,ability:"Illuminates Caverns",status:"Owned"},
  {id:"pet-3",name:"Clockwork Owl",species:"Automaton",bond:1,ability:"+3% Crafting Yield",status:"Locked"}
 ],
 wardrobe:[
  {id:"wrd-1",name:"Wayfarer Coat",slot:"Chest",dye:"Obsidian & Gold",source:"Starter Outfit",status:"Applied"},
  {id:"wrd-2",name:"Cinder Knight Mantle",slot:"Shoulders",dye:"Crimson Ash",source:"Embervault",status:"Collected"},
  {id:"wrd-3",name:"Aelorian Tabard",slot:"Back",dye:"Antique Gold",source:"Guild Hall",status:"Favorited"}
 ],
 loreEntries:[
  {id:"lore-1",name:"Chronicles of the Shattered Accord",category:"History",region:"Heartlands",discovery:"Starting Codex",status:"Completed"},
  {id:"lore-2",name:"Architecture of the 100-Floor Tower",category:"Artifact",region:"Highrealm",discovery:"Clear Tower Floor 1",status:"Discovered"},
  {id:"lore-3",name:"Ecology of Greenway Slimes",category:"Creature",region:"The Greenway",discovery:"Defeat 1 Slime",status:"Discovered"},
  {id:"lore-4",name:"Secrets of the Abyssal Engine",category:"Region",region:"Voidreach",discovery:"Tier 9 Expedition",status:"Hidden"}
 ],
 settings:[
  {id:"set-1",name:"Autobattle Tick Speed",category:"Gameplay",value:"3000ms (Normal)",defaultValue:"3000ms",status:"Default"},
  {id:"set-2",name:"Combat Priority",category:"Gameplay",value:"balanced",defaultValue:"balanced",status:"Default"},
  {id:"set-3",name:"Workspace Density",category:"Accessibility",value:"comfortable",defaultValue:"comfortable",status:"Default"}
 ],
 uiLayouts:[
  {id:"ui-1",name:"Dark Fantasy Console",resolution:"Responsive",scale:100,theme:"Dark Fantasy",status:"Active"},
  {id:"ui-2",name:"Wide Sub-Rail Workstation",resolution:"1500px+",scale:100,theme:"Dark Fantasy",status:"Saved"},
  {id:"ui-3",name:"Compact Combat HUD",resolution:"Minimal",scale:95,theme:"Minimal",status:"Draft"}
 ],
 keybinds:[
  {id:"kb-1",name:"Toggle Left Navigation",keyboard:"B / Sidebar Button",controller:"Start",context:"Global",status:"Default"},
  {id:"kb-2",name:"Fight Now (Manual)",keyboard:"F",controller:"A",context:"Combat",status:"Default"},
  {id:"kb-3",name:"Save Character",keyboard:"S",controller:"Select",context:"Global",status:"Default"},
  {id:"kb-4",name:"Close Active Drawer",keyboard:"Escape",controller:"B",context:"UI",status:"Default"}
 ],
 saveRecords:[
  {id:"sav-1",name:"Primary Browser Save (pqcli-web-save)",created:"Active Session",level:1,playtime:0,status:"Current"},
  {id:"sav-2",name:"Interactive Modules Profile",created:"Active Session",level:1,playtime:0,status:"Backup"}
 ],
 notifications:[
  {id:"ntf-1",name:"Combat & Loot Alerts",category:"Loot",channel:"On-screen",priority:"Normal",status:"Enabled"},
  {id:"ntf-2",name:"Level Up Milestones",category:"Combat",channel:"Both",priority:"High",status:"Enabled"},
  {id:"ntf-3",name:"Save & Import Integrity Warnings",category:"System",channel:"Both",priority:"Critical",status:"Enabled"}
 ],
 diagnostics:[
  {id:"diag-1",name:"LocalStorage Persistence",category:"Save",result:"Ready",details:"Checking local browser storage",status:"Not run"},
  {id:"diag-2",name:"Elden Item Catalog (JSON)",category:"Compatibility",result:"Pending",details:"Verifies 447-item library fetch",status:"Not run"},
  {id:"diag-3",name:"REST API /health Probe",category:"Network",result:"Pending",details:"Pings local Express API /health",status:"Not run"}
 ]
};

let data;
try{data=JSON.parse(localStorage.getItem(KEY)||"null")||structuredClone(seed)}catch{data=JSON.parse(JSON.stringify(seed))}
data.records={...(data.records||{})};
for(const [k,v] of Object.entries(seed.records)){
 if(!Array.isArray(data.records[k])||!data.records[k].length)data.records[k]=JSON.parse(JSON.stringify(v));
}
if(!Array.isArray(data.quests)||!data.quests.length)data.quests=JSON.parse(JSON.stringify(seed.quests));
if(!Array.isArray(data.abilities)||!data.abilities.length)data.abilities=JSON.parse(JSON.stringify(seed.abilities));

const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){notify("Storage unavailable: "+e.message)}};
const notify=msg=>{let n=$("guiToast");if(n){n.textContent=msg;n.hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>n.hidden=true,2400)}};
const groups=()=>window.PQGUI?.modules||[];
let currentTab="overview",filterText="",selectedId=null,eldenDbCache=null,eldenFetching=false;
const labels={overview:"Overview",manage:"Manage",records:"Records",history:"History"};

const F=(key,label,type="text",options)=>options?[key,label,type,options]:[key,label,type];
const pageConfig=(title,collection,fields,summary)=>({title,collection,fields,summary});

const configs={
 profile:pageConfig("Character profile","profile",[["name","Character name","text"],["race","Race","text"],["className","Class","text"],["subclass","Subclass","text"],["title","Title","text"],["realm","Realm","text"]],"Identity, class, subclass, current level, title and character history."),
 attributes:pageConfig("Attribute allocation","attributes",["strength","dexterity","constitution","intelligence","wisdom","charisma","vitality","spirit","luck","willpower"].map(x=>[x,x[0].toUpperCase()+x.slice(1),"number"]),"Allocate attribute points and inspect your primary stat profile."),
 inventory:pageConfig("Inventory","inventory",[["name","Item name","text"],["type","Category","select","Weapon,Armor,Consumable,Material,Quest,Talisman"],["rarity","Rarity","select","Common,Uncommon,Rare,Epic,Legendary,Mythic"],["quantity","Quantity","number"],["level","Item level","number"],["slot","Equipment slot","text"],["description","Description","text"]]),
 equipment:pageConfig("Equipment & loadouts","gear",[["name","Item name","text"],["slot","Gear slot","text"],["rarity","Rarity","select","Common,Uncommon,Rare,Epic,Legendary,Mythic"],["level","Item level","number"],["power","Power","number"]]),
 skills:pageConfig("Skills & abilities","abilities",[["name","Ability name","text"],["type","Ability type","text"],["cost","Resource cost","text"],["cooldown","Cooldown","text"],["status","Loadout status","select","Known,Equipped,Locked"]]),
 spellbook:pageConfig("Spellbook & magic","spellbook",[["name","Spell name","text"],["school","Spell school","select","Abjuration,Conjuration,Divination,Enchantment,Evocation,Illusion,Necromancy,Transmutation,Chronomancy,Blood,Nature,Runic,Celestial,Infernal,Void,Storm"],["form","Spell form","select","Damage,Healing,Shield,Control,Summon,Mobility,Utility,Hybrid"],["resource","Resource","select","Mana,Faith,Soul,Essence,Nature,Chi,Focus"],["cost","Resource cost","number"],["cooldown","Cooldown seconds","number"],["status","State","select","Known,Equipped,Locked"]]),
 quests:pageConfig("Quest journal","quests",[["name","Quest name","text"],["status","Quest status","select","Available,Active,Completed,Claimed,Failed"],["progress","Objective progress","text"],["reward","Reward preview","text"]]),
 dungeons:pageConfig("Dungeon finder","dungeons",[["name","Dungeon name","text"],["tier","Difficulty","select","Story,Normal,Heroic,Mythic,Mythic+"],["level","Recommended level","number"],["party","Party size","number"],["status","Queue state","select","Available,Queued,In progress,Completed"]]),
 raids:pageConfig("Raid browser","raids",[["name","Raid / wing","text"],["difficulty","Difficulty","select","Normal,Heroic,Mythic"],["bosses","Boss count","number"],["status","Progress","select","Locked,Available,In progress,Completed"]]),
 map:pageConfig("World map & exploration","locations",[["name","Location","text"],["region","Region","text"],["biome","Biome","text"],["level","Recommended level","number"],["status","Discovery","select","Unknown,Discovered,Unlocked,Visited"]]),
 professions:pageConfig("Profession journal","professions",[["name","Profession","text"],["category","Type","select","Gathering,Crafting,Secondary"],["skill","Skill level","number"],["specialization","Specialization","text"],["status","State","select","Novice,Active,Mastered"]]),
 party:pageConfig("Party management","party",[["name","Member name","text"],["role","Role","select","Tank,Healer,DPS,Support"],["level","Level","number"],["status","Status","select","Invited,Ready,Offline,In encounter"]]),
 guild:pageConfig("Guild hall","guild",[["name","Guild / member","text"],["rank","Guild rank","text"],["level","Guild level","number"],["status","Membership","select","Invited,Member,Officer,Leader"]]),
 chat:pageConfig("Chat channels","chat",[["name","Channel / sender","text"],["type","Channel","select","Say,Party,Guild,World,Trade,Whisper,System"],["message","Message","text"],["status","Delivery","select","Local draft,Sent,Muted"]]),
 bosses:pageConfig("Boss journal","bosses",[["name","Boss name","text"],["region","Location","text"],["rank","Encounter rank","select","Elite,Boss,Archboss,Guardian"],["level","Level","number"],["status","Encounter status","select","Unknown,Discovered,Defeated"]])
};
Object.assign(configs,{
 bags:configs.inventory,
 book:configs.professions,
 journal:configs.quests,
 abilities:pageConfig("Ability configuration","abilities",[["name","Ability name","text"],["type","Category","text"],["cost","Resource cost","text"],["cooldown","Cooldown","text"],["status","State","select","Known,Equipped,Locked"]]),
 ranks:pageConfig("Ranks & titles","ranks",[F("name","Rank / title"),F("track","Track","select","Adventurer,Arena,Guild,Profession,Exploration,Seasonal"),F("rank","Rank tier","number"),F("points","Required points","number"),F("status","Unlock state","select","Locked,Available,Unlocked,Equipped")]),
 fortress:pageConfig("Floating fortress","fortress",[F("name","Floor / area"),F("floor","Floor number","number"),F("chapter","Chapter","number"),F("guardian","Guardian"),F("status","Clear state","select","Locked,Unlocked,In progress,Cleared,Claimed")]),
 progression:pageConfig("Level 1–720 progression","progression",[F("name","Milestone"),F("level","Character level","number"),F("xp","XP threshold","number"),F("reward","Unlock / reward"),F("status","State","select","Locked,Available,Claimed")]),
 talents:pageConfig("Talents & specializations","talents",[F("name","Talent"),F("tree","Talent tree"),F("tier","Tier","number"),F("cost","Point cost","number"),F("effect","Effect"),F("rank","Rank","number"),F("status","Selection","select","Available,Selected,Locked")]),
 reputation:pageConfig("Reputation & renown","reputation",[F("name","Faction"),F("standing","Standing","select","Hostile,Unfriendly,Neutral,Friendly,Honored,Revered,Exalted"),F("renown","Renown level","number"),F("points","Reputation points","number"),F("reward","Next reward")]),
 companions:pageConfig("Companions & mounts","companions",[F("name","Companion"),F("species","Species / mount type"),F("level","Bond level","number"),F("ability","Signature ability"),F("status","Roster state","select","Owned,Active,Favorited,Stabled,Locked")]),
 armory:pageConfig("Armory & appearance","armory",[F("name","Appearance / set"),F("slot","Equipment slot"),F("source","Acquisition source"),F("rarity","Rarity","select","Common,Uncommon,Rare,Epic,Legendary,Mythic"),F("status","Collection","select","Collected,Equipped,Favorited,Missing")]),
 elden:pageConfig("Weapon & armor library","eldenLibrary",[F("name","Item name"),F("category","Weapon / armor class"),F("slot","Equipment slot"),F("scaling","Attribute scaling"),F("weight","Weight","number"),F("skill","Weapon skill")]),
 enhance:pageConfig("Enhancement & tempering","enhancements",[F("name","Item to enhance"),F("level","Item level","number"),F("rank","Upgrade rank","number"),F("attempts","Attempts remaining","number"),F("affix","Selected affix"),F("status","Upgrade state","select","Ready,In progress,Success,Failed,Max rank")]),
 gems:pageConfig("Runes, gems & sockets","runesGems",[F("name","Rune / gem"),F("type","Category","select","Rune,Gem,Socket,Runeword"),F("rarity","Rarity","select","Common,Uncommon,Rare,Epic,Legendary,Mythic"),F("level","Item level","number"),F("effect","Effect"),F("status","State","select","Owned,Socketed,Stored,Locked")]),
 hud:pageConfig("Combat HUD & targeting","hudProfiles",[F("name","HUD profile"),F("targetFrame","Target frame","select","Compact,Standard,Expanded"),F("threat","Threat display","select","Off,Minimal,Full"),F("resources","Resource bars","select","Minimal,Standard,All"),F("status","Profile","select","Draft,Active,Saved,Archived")]),
 weaponarts:pageConfig("Weapon arts & mastery","weaponarts",[F("name","Weapon art"),F("weapon","Weapon class"),F("mastery","Mastery level","number"),F("resource","Resource","select","Stamina,Mana,Focus,Rage,Chi,None"),F("cost","Resource cost","number"),F("cooldown","Cooldown seconds","number"),F("effect","Technique effect"),F("status","State","select","Available,Equipped,Mastered")]),
 effects:pageConfig("Status effects & ailments","combatEffects",[F("name","Effect"),F("type","Effect type","select","Buff,Debuff,Damage over time,Crowd control,Barrier,Immunity"),F("duration","Duration seconds","number"),F("potency","Potency","number"),F("counter","Counter / resistance")]),
 pve:pageConfig("PvE build planner","pveBuilds",[F("name","Build name"),F("className","Class / subclass"),F("role","Role","select","Tank,Healer,DPS,Support"),F("content","Target content","select","Solo,Dungeon,Raid,World Boss,Tower"),F("gearScore","Gear score","number"),F("notes","Rotation / notes")]),
 pvp:pageConfig("PvP build planner","pvpBuilds",[F("name","Build name"),F("className","Class / subclass"),F("role","Role","select","Frontline,Support,Burst,Control"),F("mode","PvP mode","select","Arena,Battleground,Open World"),F("rating","Target rating","number"),F("notes","Tactics")]),
 worldtiers:pageConfig("World difficulty tiers","worldtiers",[F("name","World tier"),F("tier","Tier number","number"),F("minLevel","Minimum level","number"),F("enemyScale","Enemy scaling %","number"),F("xpBonus","XP bonus %","number"),F("lootBonus","Loot bonus %","number"),F("status","Unlock state","select","Locked,Available,Active,Completed")]),
 biomes:pageConfig("Zones & biomes","biomes",[F("name","Zone / biome"),F("region","Region"),F("climate","Climate"),F("level","Recommended level","number"),F("hazard","Environmental hazard"),F("status","Discovery","select","Unknown,Discovered,Unlocked,Visited")]),
 events:pageConfig("World events","worldEvents",[F("name","Event name"),F("region","Region"),F("eventType","Event type","select","Public,Invasion,World Boss,Escort,Defense,Harvest"),F("level","Recommended level","number"),F("duration","Duration minutes","number"),F("status","Event state","select","Scheduled,Active,Completed,Failed")]),
 fortresses:pageConfig("Fortresses & strongholds","strongholds",[F("name","Fortress"),F("region","Region"),F("owner","Faction / owner"),F("level","Threat level","number"),F("defenses","Defense rating","number"),F("status","Control","select","Neutral,Contested,Allied,Enemy,Under siege")]),
 gathering:pageConfig("Gathering routes","gatheringRoutes",[F("name","Route / node"),F("profession","Profession","select","Herbalism,Mining,Skinning,Fishing,Archaeology"),F("region","Region"),F("resource","Resource"),F("yield","Expected yield","number"),F("status","Route state","select","Unknown,Discovered,Tracked,Depleted")]),
 fortressraids:pageConfig("Fortress guardian raids","fortressraids",[F("name","Raid / guardian"),F("floor","Floor / wing","number"),F("bosses","Guardian count","number"),F("difficulty","Difficulty","select","Story,Normal,Heroic,Mythic"),F("party","Party size","number"),F("status","Progress","select","Locked,Available,Queued,In progress,Completed")]),
 fortressevents:pageConfig("Floor events & hazards","fortressevents",[F("name","Floor event"),F("floor","Tower floor","number"),F("eventType","Type","select","Hazard,Objective,Ambush,Treasure,Rescue,Guardian trial"),F("severity","Severity","select","Minor,Moderate,Major,Deadly"),F("reward","Reward"),F("status","State","select","Hidden,Discovered,Active,Resolved")]),
 trials:pageConfig("Trials & towers","trials",[F("name","Trial"),F("tier","Trial tier","number"),F("recommendedLevel","Recommended level","number"),F("objective","Objective"),F("timeLimit","Time limit seconds","number"),F("status","Unlock state","select","Locked,Available,In progress,Cleared")]),
 tower:pageConfig("100-floor tower","tower",[F("name","Floor / guardian"),F("level","Floor number","number"),F("chapter","Chapter","number"),F("category","Floor type","select","Floor,Guardian"),F("status","Progress","select","Locked,Available,In progress,Cleared")]),
 groups:pageConfig("Group finder","groupListings",[F("name","Listing title"),F("activity","Activity","select","Dungeon,Raid,Trial,World Boss,PvP"),F("roles","Roles needed"),F("level","Minimum level","number"),F("difficulty","Difficulty"),F("status","Listing","select","Open,Full,In progress,Closed")]),
 campaign:pageConfig("Campaign chapters","campaignChapters",[F("name","Chapter"),F("act","Act number","number"),F("chapter","Chapter number","number"),F("prerequisite","Prerequisite"),F("choice","Story choice"),F("status","Campaign state","select","Locked,Available,In progress,Completed")]),
 bounties:pageConfig("Bounties & contracts","bounties",[F("name","Contract"),F("issuer","Issuer"),F("target","Target"),F("region","Region"),F("reward","Reward"),F("status","Contract state","select","Available,Accepted,Completed,Claimed,Expired")]),
 achievements:pageConfig("Achievements","achievements",[F("name","Achievement"),F("category","Category","select","Combat,Exploration,Collection,Profession,Social,Seasonal"),F("points","Achievement points","number"),F("criteria","Criteria"),F("reward","Reward"),F("status","Unlock state","select","Locked,In progress,Completed,Claimed")]),
 crafting:pageConfig("Crafting workbench","craftQueue",[F("name","Recipe"),F("profession","Required profession"),F("skill","Required skill","number"),F("materials","Materials required"),F("quantity","Craft quantity","number"),F("status","Craft state","select","Known,Ready,Queued,Crafting,Completed,Failed")]),
 refining:pageConfig("Refining & salvage","refining",[F("name","Item / material"),F("operation","Operation","select","Salvage,Refine,Disassemble,Transmute"),F("quantity","Quantity","number"),F("output","Expected output"),F("status","Operation","select","Ready,Queued,Completed")]),
 economy:pageConfig("Trade & economy","tradeRecords",[F("name","Listing / item"),F("price","Price in gold","number"),F("quantity","Quantity","number"),F("seller","Seller"),F("market","Market","select","Local,Realm,Regional"),F("status","Listing","select","Draft,Listed,Sold,Expired")]),
 friends:pageConfig("Friends & contacts","friends",[F("name","Character"),F("realm","Realm"),F("level","Level","number"),F("note","Contact note"),F("status","Presence","select","Online,Away,Busy,Offline,Blocked")]),
 arena:pageConfig("Arena","arenaMatches",[F("name","Match / opponent"),F("bracket","Bracket","select","Solo,2v2,3v3,5v5"),F("rating","Rating","number"),F("result","Result","select","Pending,Victory,Defeat,Draw"),F("status","Match state","select","Ready,Queued,In progress,Completed")]),
 battlegrounds:pageConfig("Battlegrounds","battlegrounds",[F("name","Battleground"),F("map","Map"),F("team","Team","select","Red,Blue,Green,Gold"),F("objective","Objective"),F("score","Score","number"),F("status","Match state","select","Available,Queued,In progress,Completed")]),
 ranked:pageConfig("Ranked seasons","rankedSeasons",[F("name","Season"),F("tier","Rank tier"),F("rating","Rating","number"),F("wins","Wins","number"),F("losses","Losses","number"),F("status","Season","select","Active,Qualified,Ended,Reward claimed")]),
 mounts:pageConfig("Mount collection","mounts",[F("name","Mount"),F("species","Species"),F("speed","Movement bonus %","number"),F("source","Acquisition source"),F("status","Collection","select","Owned,Favorited,Active,Locked")]),
 pets:pageConfig("Pets & companions","pets",[F("name","Pet"),F("species","Species"),F("bond","Bond level","number"),F("ability","Pet ability"),F("status","Collection","select","Owned,Active,Favorited,Locked")]),
 wardrobe:pageConfig("Appearance collection","wardrobe",[F("name","Appearance"),F("slot","Appearance slot"),F("dye","Dye / color"),F("source","Source"),F("status","Collection","select","Collected,Applied,Favorited,Missing")]),
 lore:pageConfig("Lore & bestiary","loreEntries",[F("name","Entry title"),F("category","Entry type","select","Creature,Region,Character,Artifact,History,Faction"),F("region","Region"),F("discovery","Discovery clue"),F("status","Codex","select","Hidden,Discovered,Completed")]),
 settings:pageConfig("Game settings","settings",[F("name","Setting"),F("category","Category","select","Gameplay,Audio,Video,Accessibility,Language,Privacy"),F("value","Current value"),F("defaultValue","Default value"),F("status","Setting","select","Default,Customized")]),
 ui:pageConfig("HUD & GUI editor","uiLayouts",[F("name","Layout preset"),F("resolution","Resolution"),F("scale","UI scale %","number"),F("theme","Theme","select","Dark Fantasy,Classic,High Contrast,Minimal"),F("status","Preset","select","Draft,Active,Saved")]),
 keybinds:pageConfig("Controls & keybindings","keybinds",[F("name","Action"),F("keyboard","Keyboard binding"),F("controller","Controller binding"),F("context","Context"),F("status","Binding","select","Default,Customized,Unbound")]),
 saves:pageConfig("Save & data tools","saveRecords",[F("name","Save slot"),F("created","Created at"),F("level","Character level","number"),F("playtime","Playtime minutes","number"),F("status","Save","select","Current,Backup,Exported,Imported,Archived")]),
 notifications:pageConfig("Notifications","notifications",[F("name","Notification rule"),F("category","Category","select","Combat,Quest,Loot,Social,System,Event"),F("channel","Delivery","select","On-screen,Sound,Both,Off"),F("priority","Priority","select","Low,Normal,High,Critical"),F("status","Rule","select","Enabled,Muted,Disabled")]),
 help:pageConfig("Help & diagnostics","diagnostics",[F("name","Diagnostic check"),F("category","Category","select","Build,Save,Performance,Compatibility,Network,Accessibility"),F("result","Result"),F("details","Details"),F("status","Check","select","Not run,Passed,Warning,Failed")])
});

const genericFields=(id)=>configs[id]?.fields||[["name","Name / record title","text"],["category","Category / type","text"],["status","Status","select","Planned,Available,Active,Completed,Locked"],["level","Level / rank","number"],["notes","Notes / description","text"]];
function collection(id){const key=configs[id]?.collection||id;if(!data.records[key])data.records[key]=[];return data.records[key]}
function targetArray(id){
 if(id==="inventory"||id==="bags")return data.inventory;
 if(id==="equipment")return data.gear;
 if(id==="skills")return data.abilities;
 if(id==="quests"||id==="journal")return data.quests;
 if(id==="book")return collection("professions");
 return collection(id);
}
function recordList(id){
 if(id==="profile")return [data.profile];
 if(id==="attributes")return Object.entries(data.stats).filter(([k])=>k!=="points").map(([name,value])=>({id:name,name,value}));
 return targetArray(id);
}
function fieldHtml(f,val){const [key,label,type,opts]=f;let v=val??"";if(type==="select")return '<label class="ab-field"><span>'+esc(label)+'</span><select name="'+esc(key)+'">'+opts.split(",").map(o=>'<option '+(String(v)===o?'selected':'')+'>'+esc(o)+'</option>').join("")+'</select></label>';return '<label class="ab-field"><span>'+esc(label)+'</span><input name="'+esc(key)+'" type="'+(type==="number"?"number":"text")+'" '+(type==="number"?'min="0" step="1"':'')+' value="'+esc(v)+'" required></label>'}
function pageTitle(id){for(const m of groups())for(const p of m.pages)if(p.id===id)return p.title;return id}
function active(){const s=window.PQGUI?.getState?.();return {s,m:groups().find(x=>x.id===s?.module),p:groups().find(x=>x.id===s?.module)?.pages.find(x=>x.id===s?.page)}}
function categoryLabel(id){return ({character:"Character",inventory:"Inventory & Gear",combat:"Combat Systems",world:"World & Exploration",activities:"Dungeons, Trials & Raids",quests:"Quests & Story",professions:"Professions & Crafting",social:"Social & Community",competitive:"PvP & Competitive",collections:"Collections & Codex",system:"System & Interface",guide:"Guide & Design"})[id]||id}

function metrics(id){
 const rows=recordList(id);
 if(id==="profile")return [["Character",data.profile.name],["Level",data.profile.level],["Title",data.profile.title||"Wayfarer"],...(data.runtime?[["Health",data.runtime.hp+" / "+data.runtime.maxHp],["XP",data.runtime.xp],["Gold",data.runtime.gold]]:[])];
 if(id==="attributes")return [["Available points",data.stats.points],["Attributes",10],["Total rating",Object.entries(data.stats).filter(([k])=>k!=="points").reduce((a,[,v])=>a+Number(v||0),0)]];
 if(id==="inventory"||id==="bags")return [["Unique items",rows.length],["Item stacks",rows.reduce((n,x)=>n+Number(x.quantity||1),0)],["Hero Gold",data.runtime?data.runtime.gold:0]];
 if(id==="equipment")return [["Equipped slots",rows.length],["Gear power",rows.reduce((n,x)=>n+Number(x.power||0),0)],["Inventory gear",data.inventory.filter(x=>x.slot).length]];
 if(id==="skills"||id==="spellbook"||id==="abilities"||id==="weaponarts"||id==="talents")return [["Mana Pool",data.runtime?Math.floor(data.runtime.mp||0)+" / "+(data.runtime.maxMp||150):"—"],["Skill Points",data.runtime?.talentPoints??0],["Equipped Bar",(data.runtime?.equippedSkills?.length??rows.filter(x=>x.status==="Equipped").length)+" / 4"]];
 if(id==="tower"||id==="fortress")return [["Cleared",rows.filter(x=>x.status==="Cleared").length],["Highest unlocked",rows.filter(x=>x.status!=="Locked").length],["Total floors",rows.length]];
 if(id==="worldtiers")return [["Active tier",rows.find(x=>x.status==="Active")?.name||"Adventurer"],["Unlocked",rows.filter(x=>x.status!=="Locked").length],["Total tiers",9]];
 if(id==="elden")return [["Curated items",rows.length],["Library size",eldenDbCache?.count||447],["Hero pack",data.inventory.length]];
 return [["Records",rows.length],["Active / Ready",rows.filter(x=>/active|progress|ready|available|visited|selected|unlocked|online|applied|enabled|equipped/i.test(x.status||"")).length],["Completed / Defeated",rows.filter(x=>/completed|defeated|cleared|claimed|sold|passed/i.test(x.status||"")).length]];
}

function hydrateEldenLibrary(){
 if(eldenDbCache||eldenFetching)return;
 eldenFetching=true;
 fetch("elden-ring-items.json").then(r=>r.ok?r.json():null).then(db=>{
  eldenFetching=false;
  if(!db||!Array.isArray(db.items))return;
  eldenDbCache=db;
  data.records.eldenLibrary=db.items.slice(0,120).map(it=>({
   id:it.id,name:it.name,category:it.category,slot:it.slot,rarity:it.rarity,level:it.itemLevel,power:it.power||0,defense:it.defense||0,description:it.description,status:"Catalog"
  }));
  persist();
  if(active().p?.id==="elden")requestAnimationFrame(render);
 }).catch(()=>{eldenFetching=false});
}

function interactiveConsoleHtml(id){
 const rows=recordList(id);
 if(id==="attributes"){
  const attrs=Object.entries(data.stats).filter(([k])=>k!=="points");
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>INTERACTIVE ATTRIBUTE TRAINER</small><h3>Allocate Stat Points ('+esc(data.stats.points)+' available)</h3></div><div class="ab-actions"><button type="button" data-ab-op="grant-stat-pt">+1 Test Point</button><button type="button" data-ab-action="reset-stats">Reset Base</button></div></div><div class="ab-mini-grid">'+attrs.map(([k,v])=>'<div class="ab-stat-cell"><span>'+esc(k[0].toUpperCase()+k.slice(1))+'</span><strong>'+esc(v)+'</strong><button type="button" data-ab-op="inc-stat" data-val="'+esc(k)+'" '+(data.stats.points<1?'disabled':'')+'>+1</button></div>').join("")+'</div></section>';
 }
 if(id==="profile"){
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>HERO IDENTITY CONSOLE</small><h3>Quick Rename & Active Title</h3></div><span class="ab-status">'+esc(data.profile.race)+' '+esc(data.profile.className)+'</span></div><div class="ab-inline-form"><input id="abQuickName" type="text" maxlength="24" value="'+esc(data.profile.name)+'" aria-label="Hero name"><input id="abQuickTitle" type="text" maxlength="28" value="'+esc(data.profile.title||"Wayfarer")+'" aria-label="Hero title"><button type="button" data-ab-op="apply-identity" class="ab-btn-primary">Update Hero</button></div></section>';
 }
 if(id==="progression"){
  const lvl=Number(data.profile.level||1),pct=Math.min(100,Math.round((lvl/720)*100));
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>LEVEL 1–720 SIMULATOR</small><h3>Level '+lvl+' / 720 ('+pct+'%)</h3></div><div class="ab-actions"><button type="button" data-ab-op="sim-xp" data-val="250" class="ab-btn-primary">+250 XP</button><button type="button" data-ab-op="sim-xp" data-val="1500">+1500 XP</button></div></div><div class="ab-progress"><div style="width:'+Math.max(2,pct)+'%"></div></div><div class="ab-mini-list">'+rows.slice(0,4).map(r=>'<div class="ab-mini-row"><div><b>'+esc(r.name)+'</b><small>Lv '+esc(r.level)+' · '+esc(r.reward)+'</small></div><button type="button" data-ab-op="advance-rec" data-id="'+esc(r.id)+'">'+esc(r.status==="Claimed"?"Claimed":"Advance")+'</button></div>').join("")+'</div></section>';
 }
 if(id==="tower"||id==="fortress"){
  const cur=rows.find(x=>x.status==="In progress")||rows.find(x=>x.status==="Available"||x.status==="Unlocked")||rows[0];
  const cleared=rows.filter(x=>x.status==="Cleared").length;
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>SEQUENTIAL CLIMB CONSOLE</small><h3>Current Floor: '+esc(cur?.name||"Floor 1")+' ('+cleared+'/100 Cleared)</h3></div><div class="ab-actions"><button type="button" data-ab-op="climb-step" data-id="'+esc(cur?.id)+'" class="ab-btn-primary">'+(cur?.status==="In progress"?"Clear Floor & Unlock Next":"Enter Unlocked Floor")+'</button><button type="button" data-ab-action="records">Browse 100 Floors</button></div></div><div class="ab-progress"><div style="width:'+Math.max(1,cleared)+'%"></div></div></section>';
 }
 if(id==="worldtiers"){
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>DIFFICULTY LADDER</small><h3>Nine World Tiers (Scaling & Rewards)</h3></div><button type="button" data-ab-op="unlock-next-tier" class="ab-btn-primary">Challenge Next Guardian</button></div><div class="ab-mini-grid">'+rows.slice(0,6).map(r=>'<div class="ab-mini-row"><div><b>T'+esc(r.tier)+' '+esc(r.name)+'</b><small>Enemy '+esc(r.enemyScale)+'% · XP '+esc(r.xpBonus)+'% · '+esc(r.status)+'</small></div>'+(r.status!=="Locked"?'<button type="button" data-ab-op="activate-tier" data-id="'+esc(r.id)+'">'+(r.status==="Active"?"Active":"Select")+'</button>':'<span class="small">Locked</span>')+'</div>').join("")+'</div></section>';
 }
 if(id==="bags"||id==="inventory"){
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>PACK WORKBENCH</small><h3>Use Consumables, Equip Gear & Sort</h3></div><div class="ab-actions"><button type="button" data-ab-op="use-tonic" class="ab-btn-primary">Use Tonic (+25 HP)</button><button type="button" data-ab-action="sort">Sort by Rarity</button></div></div><div class="ab-mini-list">'+rows.slice(0,5).map(r=>'<div class="ab-mini-row rarity-'+esc(String(r.rarity||"common").toLowerCase())+'"><div><b>'+esc(r.name)+'</b><small>'+esc(r.type||'Item')+' · x'+esc(r.quantity||1)+(r.slot?' · '+esc(r.slot):'')+'</small></div><div class="ab-actions">'+(r.slot?'<button type="button" data-ab-action="equip" data-id="'+esc(r.id)+'">Equip</button>':'')+'<button type="button" data-ab-op="salvage-item" data-id="'+esc(r.id)+'">Salvage</button></div></div>').join("")+'</div></section>';
 }
 if(id==="elden"){
  hydrateEldenLibrary();
  const q=filterText.trim().toLowerCase();
  const src=(eldenDbCache?.items||rows);
  const shown=src.filter(x=>!q||String(x.name).toLowerCase().includes(q)||String(x.category||"").toLowerCase().includes(q)).slice(0,8);
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>ELDEN RING ITEM LIBRARY ('+(eldenDbCache?eldenDbCache.count:rows.length)+' RECORDS)</small><h3>Live Item Search & Hero Import</h3></div></div><div class="ab-inline-form"><input id="abEldenQuickSearch" type="search" placeholder="Filter weapons, armor, talismans, spells..." value="'+esc(filterText)+'"><button type="button" data-ab-action="records">Full Catalog View</button></div><div class="ab-mini-list">'+shown.map(r=>'<div class="ab-mini-row rarity-'+esc(String(r.rarity||"common").toLowerCase())+'"><div><b>'+esc(r.name)+'</b><small>'+esc(r.category||'Gear')+' · '+esc(r.rarity||'Rare')+' · iLvl '+esc(r.itemLevel||r.level||1)+'</small></div><button type="button" data-ab-op="import-elden" data-id="'+esc(r.id)+'" class="ab-btn-primary">+ Inventory</button></div>').join("")+'</div></section>';
 }
 if(id==="enhance"||id==="gems"){
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>'+(id==="enhance"?"FORGE TEMPERING":"RUNE SOCKET BENCH")+'</small><h3>Interactive Gear Upgrade</h3></div></div><div class="ab-mini-list">'+rows.slice(0,5).map(r=>'<div class="ab-mini-row rarity-'+esc(String(r.rarity||"uncommon").toLowerCase())+'"><div><b>'+esc(r.name)+'</b><small>Lv '+esc(r.level||1)+(r.rank!==undefined?' · Rank +'+esc(r.rank):'')+(r.affix?' · '+esc(r.affix):'')+(r.effect?' · '+esc(r.effect):'')+'</small></div><button type="button" data-ab-op="'+(id==="enhance"?"enhance-up":"toggle-socket")+'" data-id="'+esc(r.id)+'" class="ab-btn-primary">'+(id==="enhance"?"Enhance +1":(r.status==="Socketed"?"Unsocket":"Socket"))+'</button></div>').join("")+'</div></section>';
 }
 if(["talents","skills","spellbook","abilities","weaponarts","effects"].includes(id)){
  const mp=Math.floor(data.runtime?.mp??150),maxMp=Math.max(1,Number(data.runtime?.maxMp??150)),regen=Number(data.runtime?.mpRegen??8),pts=Number(data.runtime?.talentPoints??0);
  const mpPct=Math.min(100,Math.max(0,Math.round(mp/maxMp*100)));
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>SKILLS, PERKS &amp; MANA WORKBENCH</small><h3>Mana Pool: '+mp+' / '+maxMp+' MP (+'+regen+'/turn) · '+pts+' Skill Pts</h3></div><div class="ab-actions"><button type="button" data-ab-op="meditate-mana" class="ab-btn-primary">Meditate (+25% MP)</button><button type="button" data-ab-op="open-skills-page">Open Skills &amp; Perks</button></div></div><div class="bar" style="margin:6px 0 10px"><div class="fill fill-mana" style="width:'+mpPct+'%"></div></div><div class="ab-mini-list">'+rows.slice(0,6).map(r=>'<div class="ab-mini-row"><div><b>'+esc(r.name)+'</b><small>'+esc([r.school||r.tree||r.type||r.weapon,r.form||r.effect||r.cost,r.status||("Rank "+(r.rank||r.mastery||1))].filter(Boolean).join(" · "))+'</small></div><div class="ab-actions"><button type="button" data-ab-op="toggle-equip-rec" data-id="'+esc(r.id)+'">'+(/equipped|selected/i.test(r.status||"")?"Equipped":"Activate")+'</button><button type="button" data-ab-op="practice-cast" data-id="'+esc(r.id)+'">Use</button></div></div>').join("")+'</div></section>';
 }
 if(["map","biomes","events","fortresses","gathering"].includes(id)){
  const hero=window.AutoBattleBridge?.getState?.();
  if((id==="map"||id==="biomes")&&hero){
   const zoneDefs=[
    {name:"The Greenway",region:"Heartlands",biome:"Grassland",climate:"Mild breeze",need:0,res:"herb"},
    {name:"Mosswood Forest",region:"Heartlands",biome:"Ancient Forest",climate:"Damp mist",need:4,res:"herb"},
    {name:"Forgotten Ruins",region:"Outer Reaches",biome:"Sunken Ruins",climate:"Dry dust",need:10,res:"iron"},
    {name:"Whispering Caverns",region:"The Deepdelve",biome:"Subterranean",climate:"Cold cavern wind",need:18,res:"crystal"},
    {name:"Ashen Highlands",region:"The Redwaste",biome:"Volcanic Ridge",climate:"Scorching ash",need:30,res:"iron"},
    {name:"Dragon's Reach",region:"Dragonspine",biome:"Highland Crags",climate:"Mountain gale",need:45,res:"iron"}
   ];
   const charges=Number(hero.exploreCharges??data.runtime?.exploreCharges??3);
   const lmSet=new Set(hero.exploredLandmarks||data.runtime?.exploredLandmarks||[]);
   return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>WORLD EXPLORATION CONSOLE · SUPPLIES '+charges+' / 10</small><h3>Connected Frontier Regions</h3></div><button type="button" data-ab-op="open-world-page" class="ab-btn-primary">Open Full World Atlas</button></div><div class="ab-mini-list">'+zoneDefs.map((rz,zi)=>{
    const open=(hero.kills||0)>=rz.need,isCur=Number(hero.zone||0)===zi;
    const lmDone=[0,1,2].filter(li=>lmSet.has(zi+":"+li)).length;
    return '<div class="ab-mini-row"><div><b>'+esc(rz.name)+'</b><small>'+esc(rz.region)+' · '+esc(rz.biome)+' · '+(open?(lmDone+'/3 Landmarks · '+(isCur?'Active':'Unlocked')):('Locked ('+(hero.kills||0)+'/'+rz.need+' wins)'))+'</small></div><div class="ab-actions">'+(open?'<button type="button" data-ab-op="explore-zone" data-val="'+zi+'" '+(lmDone>=3||charges<1?'disabled':'')+'>'+(lmDone>=3?'Surveyed':'Scout')+'</button><button type="button" data-ab-op="travel-zone" data-val="'+zi+'" class="'+(isCur?'':'ab-btn-primary')+'" '+(isCur?'disabled':'')+'>'+(isCur?'Current':'Travel')+'</button>':'<span class="small">Locked</span>')+'</div></div>';
   }).join("")+'</div></section>';
  }
  const op=id==="gathering"?"harvest-node":id==="events"?"join-event":id==="fortresses"?"reinforce-hold":"travel-zone";
  const btnTxt=id==="gathering"?"Harvest (+Mat)":id==="events"?"Join Event":id==="fortresses"?"Reinforce Hold":"Explore / Travel";
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>WORLD EXPLORATION CONSOLE</small><h3>Interact with Local Regions &amp; Nodes</h3></div><button type="button" data-ab-op="open-world-page">Open World Atlas</button></div><div class="ab-mini-list">'+rows.slice(0,6).map((r,idx)=>'<div class="ab-mini-row"><div><b>'+esc(r.name)+'</b><small>'+esc([r.region||r.profession,r.climate||r.eventType||r.resource,r.defenses!==undefined?"Defenses "+r.defenses:"",r.level?"Rec Lv "+r.level:"",r.status].filter(Boolean).join(" · "))+'</small></div><button type="button" data-ab-op="'+op+'" data-id="'+esc(r.id)+'" data-val="'+idx+'" class="ab-btn-primary" '+((id==="events"&&r.status==="Completed")?'disabled':'')+'>'+(id==="events"&&r.status==="Completed"?"Completed":btnTxt)+'</button></div>').join("")+'</div></section>';
 }
 if(["dungeons","raids","fortressraids","fortressevents","trials","bosses","groups"].includes(id)){
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>ENCOUNTER & ACTIVITY RUNNER</small><h3>Solo Practice Simulation & Ready Status</h3></div></div><div class="ab-mini-list">'+rows.slice(0,5).map(r=>'<div class="ab-mini-row"><div><b>'+esc(r.name)+'</b><small>'+esc([r.theme||r.region||r.activity,r.level?"Lv "+r.level:"",r.status].filter(Boolean).join(" · "))+'</small></div><button type="button" data-ab-op="run-encounter" data-id="'+esc(r.id)+'" class="ab-btn-primary">'+(r.status==="Locked"?"Unlock / Enter":"Run Encounter")+'</button></div>').join("")+'</div></section>';
 }
 if(["journal","campaign","bounties","achievements"].includes(id)){
  const hero=window.AutoBattleBridge?.getState?.();
  if(id==="bounties"&&hero&&Array.isArray(hero.bounties)){
   const activeCnt=hero.bounties.filter(b=>b.status==="active").length;
   return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>FRONTIER BOUNTY BOARD · '+activeCnt+'/3 ACTIVE</small><h3>Live Hero Contracts &amp; Rewards</h3></div><div class="ab-actions"><button type="button" data-ab-op="hero-bounty-refresh">Refresh Board</button><button type="button" data-ab-op="open-quests-page" class="ab-btn-primary">Full Quests View</button></div></div><div class="ab-mini-list">'+hero.bounties.map(b=>{
    const prog=Math.min(b.progress||0,b.target||1)+" / "+(b.target||1);
    const rew="+"+b.rewardXp+" XP · +"+b.rewardGold+"g";
    const actBtn=b.status==="available"
     ?'<button type="button" data-ab-op="hero-bounty-accept" data-id="'+esc(b.id)+'" class="ab-btn-primary">Accept</button>'
     :b.status==="active"
     ?'<button type="button" data-ab-op="hero-bounty-abandon" data-id="'+esc(b.id)+'">Abandon</button>'
     :b.status==="completed"
     ?'<button type="button" data-ab-op="hero-bounty-claim" data-id="'+esc(b.id)+'" class="ab-btn-primary">Claim Reward</button>'
     :'<span class="small">Claimed</span>';
    return '<div class="ab-mini-row"><div><b>'+esc(b.title)+'</b><small>'+esc(b.issuer)+' · '+esc(b.region)+' · '+prog+' · '+rew+' · '+esc(b.status)+'</small></div>'+actBtn+'</div>';
   }).join("")+'</div></section>';
  }
  const headAct=id==="achievements"
   ?'<button type="button" data-ab-op="eval-ach" class="ab-btn-primary">Check Hero Milestones</button>'
   :id==="bounties"
   ?'<button type="button" data-ab-op="bounty-refresh">Refresh Contracts</button>'
   :'<button type="button" data-ab-op="open-quests-page">Open Quests &amp; Bounties</button>';
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>QUESTS &amp; MILESTONES</small><h3>Progress &amp; Claim Rewards</h3></div>'+headAct+'</div><div class="ab-mini-list">'+rows.slice(0,6).map(r=>{
   const st=String(r.status||"Available");
   const lbl=st==="Claimed"?"Claimed":/completed/i.test(st)?"Claim Reward":/accepted|active|progress/i.test(st)?"Complete Objective":"Accept Quest";
   return '<div class="ab-mini-row"><div><b>'+esc(r.name)+'</b><small>'+esc([r.region||r.issuer,r.progress||r.target||r.criteria||r.choice,r.reward,st].filter(Boolean).join(" · "))+'</small></div><button type="button" data-ab-op="quest-step" data-id="'+esc(r.id)+'" class="'+(st!=="Claimed"?'ab-btn-primary':'')+'" '+(st==="Claimed"?'disabled':'')+'>'+lbl+'</button></div>';
  }).join("")+'</div></section>';
 }
 if(["book","crafting","refining","economy"].includes(id)){
  const op=id==="economy"?"buy-listing":id==="refining"?"refine-batch":id==="book"?"train-prof":"craft-recipe";
  const lbl=id==="economy"?"Buy Item":id==="refining"?"Refine Now":id==="book"?"Train (+1 Skill)":"Craft Item";
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>ARTISAN & TRADE WORKBENCH</small><h3>Interactive Crafting, Refining & Trade</h3></div></div><div class="ab-mini-list">'+rows.slice(0,5).map(r=>'<div class="ab-mini-row"><div><b>'+esc(r.name)+'</b><small>'+esc([r.profession||r.operation||r.seller,r.materials||r.output||(r.price?r.price+" gold":""),r.skill?"Skill "+r.skill:"",r.status].filter(Boolean).join(" · "))+'</small></div><button type="button" data-ab-op="'+op+'" data-id="'+esc(r.id)+'" class="ab-btn-primary">'+lbl+'</button></div>').join("")+'</div></section>';
 }
 if(id==="chat"){
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>LOCAL CHANNEL COMPOSER</small><h3>Send Message to Local Feed</h3></div></div><div class="ab-inline-form"><select id="abChatChan"><option>Party</option><option>Guild</option><option>Say</option><option>Trade</option><option>World</option></select><input id="abChatText" type="text" placeholder="Write a message to local chat history..."><button type="button" data-ab-op="send-chat" class="ab-btn-primary">Send</button></div><div class="ab-mini-list">'+rows.slice(-4).reverse().map(r=>'<div class="ab-mini-row"><div><b>['+esc(r.type||"Local")+'] '+esc(r.name)+'</b><small>'+esc(r.message)+'</small></div><span class="small">'+esc(r.status)+'</span></div>').join("")+'</div></section>';
 }
 if(["friends","party","guild"].includes(id)){
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>ROSTER & FORMATION</small><h3>Quick Presence & Ready Check</h3></div><button type="button" data-ab-op="social-ready" class="ab-btn-primary">'+(id==="party"?"All Ready Check":id==="friends"?"Cycle Presence":"Record Guild Entry")+'</button></div><div class="ab-mini-list">'+rows.slice(0,5).map(r=>'<div class="ab-mini-row"><div><b>'+esc(r.name)+'</b><small>'+esc([r.role||r.rank||r.realm,r.level?"Lv "+r.level:"",r.status].filter(Boolean).join(" · "))+'</small></div><button type="button" data-ab-op="advance-rec" data-id="'+esc(r.id)+'">Toggle State</button></div>').join("")+'</div></section>';
 }
 if(["arena","battlegrounds","ranked"].includes(id)){
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>COMPETITIVE PRACTICE ARENA</small><h3>Simulate Match & Local Rating</h3></div><button type="button" data-ab-op="sim-pvp" class="ab-btn-primary">Fight Practice Match</button></div><div class="ab-mini-list">'+rows.slice(0,4).map(r=>'<div class="ab-mini-row"><div><b>'+esc(r.name)+'</b><small>'+esc([r.bracket||r.map||r.tier,r.rating?"Rating "+r.rating:"",r.result||r.status].filter(Boolean).join(" · "))+'</small></div><button type="button" data-ab-op="sim-pvp" data-id="'+esc(r.id)+'">Queue</button></div>').join("")+'</div></section>';
 }
 if(["mounts","pets","armory","wardrobe","lore","companions","reputation","ranks"].includes(id)){
  const op=id==="reputation"?"rep-boost":id==="lore"?"lore-read":"toggle-equip-rec";
  const lbl=id==="reputation"?"+100 Rep":id==="lore"?"Discover / Complete":"Activate / Train";
  return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>COLLECTION & STANDING</small><h3>Interactive Mastery & Activation</h3></div></div><div class="ab-mini-list">'+rows.slice(0,5).map(r=>'<div class="ab-mini-row"><div><b>'+esc(r.name)+'</b><small>'+esc([r.species||r.slot||r.category||r.track,r.points!==undefined?r.points+" pts":"",r.bond!==undefined?"Bond "+r.bond:"",r.status||r.standing].filter(Boolean).join(" · "))+'</small></div><button type="button" data-ab-op="'+op+'" data-id="'+esc(r.id)+'" class="ab-btn-primary">'+lbl+'</button></div>').join("")+'</div></section>';
 }
 return '<section class="ab-card ab-wide ab-interactive"><div class="ab-card-head"><div><small>SYSTEM & DIAGNOSTIC CONTROLS</small><h3>Live Controls & Workspace Tools</h3></div><div class="ab-actions"><button type="button" data-ab-op="run-diag" class="ab-btn-primary">Run Live Diagnostics</button><button type="button" data-ab-op="toggle-log-dock">Toggle Adventure Log</button></div></div><div class="ab-actions" style="margin-top:8px"><button type="button" data-ab-op="game-speed" data-val="5000">Speed: Relaxed (5s)</button><button type="button" data-ab-op="game-speed" data-val="3000">Speed: Normal (3s)</button><button type="button" data-ab-op="game-speed" data-val="1500">Speed: Fast (1.5s)</button><button type="button" data-ab-op="test-toast">Send Test Alert</button></div><div class="ab-mini-list" style="margin-top:8px">'+rows.slice(0,4).map(r=>'<div class="ab-mini-row"><div><b>'+esc(r.name)+'</b><small>'+esc([r.category,r.value||r.keyboard||r.result||r.channel,r.details||r.status].filter(Boolean).join(" · "))+'</small></div><span class="badge">'+esc(r.status||"Ready")+'</span></div>').join("")+'</div></section>';
}

function render(){
 const c=active(),root=$("page-gui-workspace");if(!c.p||!root)return;
 root.hidden=false;
 const banner=document.querySelector(".ab-page-banner");if(banner)banner.hidden=true;
 document.querySelectorAll(".page").forEach(x=>{if(x.id!=="page-gui-workspace")x.hidden=true});
 $("guiModuleTitle").textContent=categoryLabel(c.m.id);
 $("guiPageTitle").textContent=pageTitle(c.p.id);
 $("guiBreadcrumb").textContent=categoryLabel(c.m.id)+" / "+pageTitle(c.p.id);
 const cfg=configs[c.p.id],d=window.PQGUI.getSystemDossier?.(c.p.id);
 $("guiPageDesc").textContent=d?.purpose||cfg?.summary||c.p.desc||"Interactive game system workspace.";
 $("guiPageLead").textContent=d?.lead||cfg?.summary||("Manage "+pageTitle(c.p.id).toLowerCase()+" records, inspect details and save changes to this browser profile.");
 $("guiPagePurpose").textContent="Local-first interactive workspace · changes are saved in this browser. Shared online play requires server services.";
 const topMetrics=metrics(c.p.id);
 $("guiPageDetails").innerHTML=(["profile","equipment"].includes(c.p.id)?characterSheetHtml().replace('class="ab-card ab-wide"','class="ab-card ab-wide ab-character-top"'):"")+'<section class="ab-top-detail"><div class="ab-top-detail-title"><small>QUICK STATUS · '+esc(categoryLabel(c.m.id).toUpperCase())+'</small><strong>'+esc(pageTitle(c.p.id))+'</strong><span>Progress Quest idle engine · Auto Battle interface</span></div><div class="ab-top-detail-metrics">'+topMetrics.slice(0,3).map(x=>'<div><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b></div>').join("")+'</div><div class="ab-top-detail-actions"><button type="button" data-ab-action="add" class="ab-btn-primary">＋ Create</button><button type="button" data-ab-action="save">Save</button></div></section>';
 $("guiSubnav").innerHTML=c.m.pages.map(p=>'<button type="button" data-gui-page="'+c.m.id+':'+p.id+'" '+(p.id===c.p.id?'aria-current="page"':'')+'>'+esc(p.title)+'</button>').join("");
 const ms=metrics(c.p.id);
 $("guiPanelGrid").innerHTML='<div class="ab-toolbar"><div class="ab-tabs" role="tablist" aria-label="Workspace view">'+Object.entries(labels).map(([k,v])=>'<button type="button" role="tab" aria-selected="'+(currentTab===k?'true':'false')+'" data-ab-tab="'+k+'" class="'+(currentTab===k?'active':'')+'">'+v+'</button>').join("")+'</div><div class="ab-actions"><button type="button" data-ab-action="add" class="ab-btn-primary">＋ Add / Create</button><button type="button" data-ab-action="refresh">Refresh</button></div></div>'+
 '<div class="ab-metrics">'+ms.map(x=>'<div><span>'+esc(x[0])+'</span><strong>'+esc(x[1])+'</strong></div>').join("")+'</div>'+
 (currentTab==="overview"?overviewHtml(c.p.id,d):currentTab==="manage"?manageHtml(c.p.id):currentTab==="records"?recordsHtml(c.p.id):historyHtml());
 bindForms(c.p.id);
}

function characterSheetHtml(){
 const p=data.profile,gear=data.gear||[],slots=["Head","Shoulders","Chest","Hands","Waist","Legs","Feet","Neck","Back","Main Hand","Off Hand","Ring 1","Ring 2","Trinket 1","Trinket 2"];
 const slotAlias={head:["head"],chest:["chest"],hands:["hands"],legs:["legs"],feet:["feet","boots"],back:["back","cloak"],"main hand":["main hand","weapon"],"off hand":["off hand","offhand"],"ring 1":["ring 1","accessory"],"trinket 1":["trinket 1"]};
 const find=s=>{const keys=slotAlias[s.toLowerCase()]||[s.toLowerCase()];return gear.find(g=>keys.includes(String(g.slot||"").toLowerCase()))};
 const power=gear.reduce((n,g)=>n+Number(g.power||0),0);
 return '<section class="ab-card ab-wide"><div class="ab-card-head"><div><small>CHARACTER PAPER DOLL</small><h3>'+esc(p.name)+' · Level '+esc(p.level)+'</h3></div><span class="ab-status">'+esc(p.race)+' '+esc(p.className)+'</span></div><div class="ab-character-sheet"><div class="ab-avatar-stage"><div class="ab-avatar"><i class="head"></i><i class="torso"></i><i class="legs"></i><i class="weapon"></i></div><div class="ab-avatar-caption">'+esc(p.subclass||"Adventurer")+' · '+esc(p.title||"Wayfarer")+'</div></div><div><h3>Equipment slots</h3><div class="ab-slot-grid">'+slots.map(s=>{const g=find(s),rc=g?" rarity-"+esc(String(g.rarity||"common").toLowerCase()):"";return '<button type="button" class="ab-equip-slot'+rc+'" data-ab-slot="'+esc(s)+'"><b>'+esc(s)+'</b><span>'+(g?esc(g.name)+' · '+esc(g.rarity||"Common")+' · iLvl '+esc(g.level||1):'Empty slot')+'</span></button>'}).join("")+'</div><div class="ab-equipment-summary"><span>'+gear.length+' equipped items</span><span>'+power+' gear power</span><span>'+data.inventory.length+' inventory entries</span></div><div class="ab-character-actions"><button type="button" data-ab-tab="manage">Edit character</button><button type="button" data-ab-tab="records">Open gear sheet</button><button type="button" data-ab-action="save">Save</button></div></div></div></section>';
}

function overviewHtml(id,d){
 const rows=recordList(id),desc=d?.sections||[];
 return '<div class="ab-grid">'+interactiveConsoleHtml(id)+'<section class="ab-card ab-wide"><div class="ab-card-head"><div><small>ACTIVE SYSTEM</small><h3>'+esc(pageTitle(id))+'</h3></div><span class="ab-status">LOCAL PROFILE</span></div><p>'+esc(d?.purpose||configs[id]?.summary||"Manage and inspect this game system.")+'</p><div class="ab-kpis">'+metrics(id).map(x=>'<div><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>').join("")+'</div></section><section class="ab-card"><h3>Quick actions</h3><div class="ab-quick">'+quickActions(id).map(x=>'<button data-ab-action="'+x[0]+'">'+esc(x[1])+'</button>').join("")+'</div></section><section class="ab-card"><h3>System rules & information</h3><ul class="ab-list">'+(desc.length?desc.map(x=>'<li><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></li>').join(""):'<li><b>Workflow</b><span>Create records, review details, and save validated changes.</span></li>')+'</ul></section><section class="ab-card ab-wide"><h3>Recent records</h3>'+listHtml(id,rows.slice(0,5))+'</section></div>';
}

function quickActions(id){
 if(id==="inventory"||id==="bags")return [["add","Add item"],["sort","Sort by rarity"],["records","View all items"]];
 if(id==="equipment")return [["add","Add gear"],["equip-best","Equip highest power"],["records","View loadout"]];
 if(id==="attributes")return [["allocate","Allocate +1 Strength"],["reset-stats","Reset to base"]];
 if(id==="profile")return [["edit-profile","Edit profile"],["save","Save character"]];
 if(["dungeons","raids","tower","fortress","trials","fortressraids"].includes(id))return [["queue","Advance / Start"],["records","View encounters"]];
 if(["map","biomes","worldtiers","events"].includes(id))return [["discover","Discover / Unlock"],["records","View world records"]];
 return [["add","Create record"],["records","Browse records"],["history","View history"]];
}

function listHtml(id,rows){
 if(!rows.length)return '<div class="ab-empty">No records yet. Use <b>Add / Create</b> to populate this system.</div>';
 return '<div class="ab-record-list">'+rows.map(r=>'<article class="ab-record rarity-'+esc(String(r.rarity||"common").toLowerCase())+'"><div class="ab-record-main"><b>'+esc(r.name||r.id||"Unnamed record")+'</b><small>'+esc([r.type||r.category||r.slot||r.school||r.profession||"",r.rarity||r.status||r.standing||"",r.level?"Level "+r.level:""].filter(Boolean).join(" · "))+'</small></div><div class="ab-record-actions"><button data-ab-select="'+esc(r.id)+'">Details</button></div></article>').join("")+'</div>';
}

function manageHtml(id){
 const fields=cfgFields(id),d=window.PQGUI.getSystemDossier?.(id);
 const spec=(d?.sections||[]).map(x=>'<article class="ab-spec"><b>'+esc(x[0])+'</b><p>'+esc(x[1])+'</p></article>').join("");
 return '<div class="ab-grid"><section class="ab-card ab-wide"><h3>Create or update</h3><form id="abRecordForm" class="ab-form">'+fields.map(f=>fieldHtml(f,"")).join("")+'<div class="ab-actions"><button type="submit">Save record</button><button type="reset" class="secondary">Clear form</button></div></form></section><section class="ab-card"><h3>Selected record</h3><div id="abSelectedDetail" class="ab-empty">Choose a record from Records & Collection to inspect and edit it.</div></section><section class="ab-card"><h3>Rules & validation</h3><p>Required fields are checked before saving. Quantity, level, cost and skill values cannot be negative. Changes are recorded in the local activity history.</p></section><section class="ab-card ab-wide"><h3>Detailed system specification & data contract</h3><div class="ab-spec-grid">'+spec+'</div></section></div>';
}

function cfgFields(id){if(configs[id]?.fields)return configs[id].fields;if(id==="character")return configs.profile.fields;return genericFields(id)}
function recordsHtml(id){
 const q=filterText.toLowerCase();
 const rows=recordList(id).filter(r=>!q||JSON.stringify(r).toLowerCase().includes(q));
 return '<div class="ab-record-toolbar"><input id="abSearch" type="search" placeholder="Search records..." value="'+esc(filterText)+'"><span>'+rows.length+' records</span><button data-ab-action="add">＋ New record</button></div><div class="ab-grid"><section class="ab-card ab-wide"><h3>Records & collection</h3>'+listHtml(id,rows)+'</section><section class="ab-card"><h3>Record details</h3><div id="abSelectedDetail" class="ab-empty">Select a record to view its complete data and available actions.</div></section></div>';
}
function historyHtml(){
 const rows=data.history.slice(-40).reverse();
 return '<section class="ab-card"><div class="ab-card-head"><h3>Character activity log</h3><button data-ab-action="clear-history">Clear history</button></div>'+(rows.length?'<ol class="ab-history">'+rows.map(x=>'<li><time>'+esc(new Date(x.at).toLocaleString())+'</time><span>'+esc(x.text)+'</span></li>').join("")+'</ol>':'<div class="ab-empty">No activity has been recorded yet.</div>')+'</section>';
}
function addHistory(text){data.history.push({at:new Date().toISOString(),text});data.history=data.history.slice(-100);persist();window.AutoBattleBridge?.recordLog?.(text)}
function selected(id){return recordList(id).find(x=>x.id===selectedId)}
function showSelected(id){
 const r=selected(id),el=$("abSelectedDetail");if(!el)return;
 if(!r){el.innerHTML='<div class="ab-empty">Select a record to inspect its details.</div>';return}
 const rc=r.rarity?" rarity-"+esc(String(r.rarity).toLowerCase()):"";
 el.innerHTML='<div class="ab-selected'+rc+'"><h4>'+esc(r.name||r.id)+'</h4><dl>'+Object.entries(r).filter(([k])=>k!=="id").map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join("")+'</dl><div class="ab-actions"><button data-ab-action="toggle-status" data-id="'+esc(r.id)+'">Advance status</button><button data-ab-action="equip" data-id="'+esc(r.id)+'">Equip / activate</button><button class="danger" data-ab-action="delete" data-id="'+esc(r.id)+'">Delete</button></div></div>';
}
function recordById(id,key){return recordList(id).find(x=>x.id===key)}
function setStatus(r){const states=["Available","Active","In progress","Completed","Claimed"];let i=states.indexOf(r.status);r.status=states[(i+1+states.length)%states.length]}

function normalizeGearSlot(slot){
 if(window.PQMMO?.normalizeSlot)return PQMMO.normalizeSlot(slot);
 const raw=String(slot||"").trim().toLowerCase();
 if(!raw)return "accessory";
 const map={main_hand:"weapon","main hand":"weapon",mainhand:"weapon",off_hand:"offhand","off hand":"offhand",shield:"offhand",focus:"offhand",tome:"offhand",helm:"head",helmet:"head",hood:"head",armor:"chest",armour:"chest",cuirass:"chest",robe:"chest",jerkin:"chest",gloves:"hands",gauntlets:"hands",greaves:"legs",trousers:"legs",boots:"feet",foot:"feet",ring:"accessory","ring 1":"accessory","ring 2":"accessory",amulet:"accessory",neck:"accessory",trinket:"accessory","trinket 1":"accessory","trinket 2":"accessory",talisman:"accessory",waist:"accessory",belt:"accessory",back:"accessory",cloak:"accessory",shoulders:"accessory"};
 return map[raw]||raw;
}

function advanceRecord(id,r,rows){
 if(id==="tower"||id==="fortress"){
  const floor=Number(r.level||r.floor||1);
  if(r.status==="Locked"){notify("Clear the previous floor before entering this one.");return false}
  if(r.status==="Available"||r.status==="Unlocked"){r.status="In progress";addHistory("Entered "+r.name+".");return true}
  if(r.status==="In progress"){
   r.status="Cleared";
   const next=rows.find(x=>Number(x.level||x.floor)===floor+1);
   if(next&&next.status==="Locked")next.status=id==="fortress"?"Unlocked":"Available";
   window.AutoBattleBridge?.addReward?.({xp:25+floor*5,gold:15+floor*3,note:"Cleared "+r.name});
   addHistory("Cleared "+r.name+"; next floor unlocked.");
   return true;
  }
  notify("This floor has already been cleared.");return false;
 }
 if(id==="worldtiers"){
  const tier=Number(r.tier)||1;
  const minLvl=Number(r.minLevel||1);
  const heroLvl=Number(window.AutoBattleBridge?.getState?.()?.level||data.profile.level||1);
  if(r.status==="Locked"){
   const previous=rows.find(x=>Number(x.tier)===tier-1);
   if(!previous||!/active|completed|available/i.test(previous.status||"")){notify("Unlock the previous world tier first.");return false}
   if(heroLvl<minLvl){notify("Requires Hero Level "+minLvl+" to unlock "+r.name+" (current: Level "+heroLvl+").");return false}
   r.status="Available";addHistory("Unlocked World Tier "+tier+" ("+r.name+").");return true;
  }
  if(r.status==="Available"||r.status==="Completed"){rows.forEach(x=>{if(x.status==="Active")x.status="Completed"});r.status="Active";addHistory("Activated World Tier "+tier+" ("+r.name+").");return true}
  return true;
 }
 setStatus(r);return true;
}

function runInteractiveOp(op,id,val){
 const pid=active().p?.id;if(!pid)return;
 const rows=recordList(pid);
 const rec=id?rows.find(x=>x.id===id):null;
 if(op==="grant-stat-pt"){data.stats.points++;addHistory("Added 1 practice attribute point.");persist();render();return}
 if(op==="inc-stat"&&val&&val in data.stats&&val!=="points"){
  const heroState=window.AutoBattleBridge?.getState?.();
  if(heroState){
   if(!window.AutoBattleBridge.allocateStat?.(val,1)){notify("No unspent attribute points.");return}
   addHistory("Allocated +1 "+val+" on active hero.");
   persist();render();notify(val+" raised by +1.");return;
  }
  if(data.stats.points<1){notify("No unspent attribute points.");return}
  data.stats[val]=Math.min(9999,Number(data.stats[val]||10)+1);data.stats.points--;
  addHistory("Allocated +1 "+val+" (now "+data.stats[val]+").");
  persist();render();notify(val+" raised to "+data.stats[val]+".");return;
 }
 if(op==="apply-identity"){
  const nm=$("abQuickName")?.value.trim(),tl=$("abQuickTitle")?.value.trim();
  if(!nm){notify("Enter a character name.");return}
  data.profile.name=nm;if(tl)data.profile.title=tl;
  window.AutoBattleBridge?.updateProfile?.({name:nm});
  addHistory("Updated hero identity to "+nm+(tl?" · "+tl:"")+".");
  persist();render();notify("Hero identity updated.");return;
 }
 if(op==="sim-xp"){
  const add=Math.max(1,Math.floor(Number(val)||250));
  const heroState=window.AutoBattleBridge?.getState?.();
  if(heroState){
   if(heroState.level>=720){notify("Hero has already reached Level Cap (720).");return}
   window.AutoBattleBridge.addReward({xp:add,note:"Simulated +"+add+" XP gain."});
   addHistory("Applied +"+add+" XP to active hero.");
   persist();render();notify("+"+add+" XP applied.");return;
  }
  if(data.profile.level>=720){notify("Progression simulator is already at Level 720 cap.");return}
  const gained=add>=1500?1:0;
  data.profile.level=Math.min(720,Number(data.profile.level||1)+gained);
  if(gained>0)data.stats.points+=5*gained;
  addHistory("Applied +"+add+" XP to progression tracker.");
  persist();render();notify("+"+add+" XP applied.");return;
 }
 if(op==="climb-step"&&rec){advanceRecord(pid,rec,rows);persist();render();notify("Floor state updated.");return}
 if(op==="unlock-next-tier"){
  const nxt=rows.find(x=>x.status==="Locked");
  if(nxt){
   const minLvl=Number(nxt.minLevel||1);
   const heroLvl=Number(window.AutoBattleBridge?.getState?.()?.level||data.profile.level||1);
   if(heroLvl<minLvl){notify("Requires Hero Level "+minLvl+" to unlock "+nxt.name+" (current: Level "+heroLvl+").");return}
   nxt.status="Available";addHistory("Unlocked World Tier "+nxt.tier+": "+nxt.name+".");persist();render();notify("Unlocked "+nxt.name+"!");
  }
  else notify("All nine world tiers are already unlocked.");return;
 }
 if(op==="activate-tier"&&rec){
  if(rec.status==="Locked"){notify("Unlock "+rec.name+" first (requires Level "+Number(rec.minLevel||1)+").");return}
  rows.forEach(x=>{if(x.status==="Active")x.status="Completed"});
  rec.status="Active";addHistory("Switched World Tier to "+rec.name+".");
  persist();render();notify("World Tier set to "+rec.name+".");return;
 }
 if(op==="use-tonic"){
  const heroState=window.AutoBattleBridge?.getState?.();
  if(heroState&&data.runtime&&heroState.hp>=data.runtime.maxHp){notify("Hero Health is already full.");return}
  const tonic=data.inventory.find(x=>(/tonic|elixir/i.test(x.name||"")||x.slot==="consumable")&&Number(x.quantity||1)>0);
  if(tonic){tonic.quantity=Math.max(0,(tonic.quantity||1)-1);if(tonic.quantity===0)data.inventory.splice(data.inventory.indexOf(tonic),1)}
  window.AutoBattleBridge?.heal?.(25);
  addHistory("Drank restorative tonic (+25 HP).");persist();render();notify("Restored 25 HP.");return;
 }
 if(op==="salvage-item"&&rec){
  const ix=data.inventory.indexOf(rec);if(ix>=0)data.inventory.splice(ix,1);
  window.AutoBattleBridge?.addReward?.({materials:{iron:1},note:"Salvaged "+rec.name+" for 1 Iron."});
  addHistory("Salvaged "+rec.name+" into Iron materials.");persist();render();notify("Salvaged "+rec.name+".");return;
 }
 if(op==="import-elden"&&id){
  const src=(eldenDbCache?.items||data.records.eldenLibrary||[]).find(x=>x.id===id);
  if(!src)return;
  const item={id:"er-"+src.id+"-"+Date.now().toString(36),name:src.name,type:src.category||"Equipment",rarity:src.rarity||"Rare",quantity:1,level:src.itemLevel||src.level||1,slot:src.slot||"weapon",power:src.power||5,description:src.description||"Library item"};
  data.inventory.push(item);
  window.AutoBattleBridge?.addItem?.(item);
  addHistory("Imported "+item.name+" to inventory.");persist();render();notify(item.name+" added to inventory.");return;
 }
 if(op==="enhance-up"&&rec){
  rec.rank=Number(rec.rank||0)+1;rec.level=Number(rec.level||1)+1;rec.status="Success";
  addHistory("Enhanced "+rec.name+" to Rank +"+rec.rank+".");persist();render();notify(rec.name+" enhanced to +"+rec.rank+"!");return;
 }
 if(op==="toggle-socket"&&rec){
  rec.status=rec.status==="Socketed"?"Owned":"Socketed";
  addHistory((rec.status==="Socketed"?"Socketed ":"Unsocketed ")+rec.name+".");persist();render();notify(rec.name+": "+rec.status);return;
 }
 if(op==="meditate-mana"){
  const gain=Math.max(12,Math.round(Number(data.runtime?.maxMp||150)*0.25));
  window.AutoBattleBridge?.restoreMana?.(gain);
  addHistory("Channeled meditation for +"+gain+" MP.");persist();render();notify("Restored +"+gain+" Mana.");return;
 }
 if(op==="open-skills-page"){
  if(typeof window.goPage==="function")window.goPage("skills");
  else document.querySelector('#nav button[data-page="skills"]')?.click();
  return;
 }
 if(op==="practice-cast"){
  const target=rec||rows[0];if(!target)return;
  if(window.AutoBattleBridge?.spendMana){
   const ok=window.AutoBattleBridge.spendMana(10);
   if(!ok){notify("Not enough Mana (need 10 MP). Meditate first.");return}
  }
  addHistory("Executed "+target.name+" (-10 MP · "+(target.cost||target.cooldown||"ready")+").");
  notify("Cast "+target.name+" (-10 MP)!");render();return;
 }
 if(op==="toggle-equip-rec"&&rec){
  const activeWord=pid==="talents"?"Selected":pid==="wardrobe"?"Applied":"Equipped";
  if(pid==="mounts"||pid==="pets"||pid==="companions"){
   if(rec.status==="Locked"){notify(rec.name+" is currently locked.");return}
   rows.forEach(x=>{if(x.status==="Active")x.status="Owned"});rec.status="Active";if("bond" in rec)rec.bond=Number(rec.bond||1)+1;
  }else if(pid==="talents"){
   const tier=Number(rec.tier||1);
   const hasPrereq=tier<=1||rows.some(x=>Number(x.tier||1)<tier&&Number(x.rank||0)>0);
   if(rec.status==="Locked"&&!hasPrereq){notify("Unlock a Tier "+(tier-1)+" talent first.");return}
   const maxRank=Number(rec.maxRank||5);
   if(Number(rec.rank||0)>=maxRank){notify(rec.name+" is already at max rank ("+maxRank+").");return}
   rec.status="Selected";
   rec.rank=Math.min(maxRank,Number(rec.rank||0)+1);
  }else{
   rec.status=rec.status===activeWord?"Available":activeWord;
  }
  addHistory("Updated "+rec.name+" -> "+rec.status+".");persist();render();notify(rec.name+": "+rec.status);return;
 }
 function parseRewardString(text){
  const str=String(text||"");
  const xpMatch=str.match(/(\d+)\s*xp/i);
  const goldMatch=str.match(/(\d+)\s*gold/i);
  return {xp:xpMatch?Number(xpMatch[1]):50,gold:goldMatch?Number(goldMatch[1]):25};
 }
 if(op==="open-world-page"){
  if(typeof window.goPage==="function")window.goPage("world");
  else document.querySelector('#nav button[data-page="world"]')?.click();
  return;
 }
 if(op==="open-quests-page"){
  if(typeof window.goPage==="function")window.goPage("quests");
  else document.querySelector('#nav button[data-page="quests"]')?.click();
  return;
 }
 if(op==="hero-bounty-accept"&&id){
  if(window.AutoBattleBridge?.acceptBounty?.(id)){addHistory("Accepted frontier bounty contract.");persist();render();notify("Bounty contract accepted.")}
  else notify("Could not accept bounty (limit 3 active contracts).");
  return;
 }
 if(op==="hero-bounty-abandon"&&id){
  if(window.AutoBattleBridge?.abandonBounty?.(id)){addHistory("Abandoned bounty contract.");persist();render();notify("Contract returned to board.")}
  return;
 }
 if(op==="hero-bounty-claim"&&id){
  if(window.AutoBattleBridge?.claimBounty?.(id)){addHistory("Claimed bounty contract reward.");persist();render();notify("Bounty reward claimed!")}
  return;
 }
 if(op==="hero-bounty-refresh"){
  if(window.AutoBattleBridge?.refreshBounties?.()){addHistory("Refreshed Bounty Board.");persist();render();notify("Bounty Board refreshed.")}
  return;
 }
 if(op==="explore-zone"&&val!==undefined){
  const hero=window.AutoBattleBridge?.getState?.();
  if(hero&&window.AutoBattleBridge?.exploreLandmark){
   const zi=Number(val),done=new Set(hero.exploredLandmarks||[]);
   const nextLm=[0,1,2].find(li=>!done.has(zi+":"+li));
   if(nextLm===undefined){notify("All landmarks in this region are already scouted.");return}
   if(window.AutoBattleBridge.exploreLandmark(zi,nextLm)){addHistory("Scouted regional landmark.");persist();render();notify("Landmark charted!")}
   else notify("Unable to scout (check region unlock & Exploration Supplies).");
  }
  return;
 }
 if(op==="harvest-node"&&rec){
  const res=rec.resource||"iron",qty=Number(rec.yield||1);
  if(window.AutoBattleBridge?.getState?.()){
   window.AutoBattleBridge.addReward?.({materials:{[res]:qty},xp:15,note:"Harvested "+qty+" "+res+" from "+rec.name});
   window.AutoBattleBridge.trackExternalProgress?.({kind:"gather",amount:1});
  }
  rec.status="Tracked";addHistory("Harvested "+qty+" "+res+" at "+rec.name+".");
  persist();render();notify("Harvested +"+qty+" "+res+".");return;
 }
 if(op==="travel-zone"){
  const hero=window.AutoBattleBridge?.getState?.();
  if(hero&&val!==undefined&&window.AutoBattleBridge?.setZone){
   const ok=window.AutoBattleBridge.setZone(Number(val));
   if(!ok){notify("Defeat more monsters to unlock this region.");return}
   if(rec)rec.status="Visited";
   addHistory("Travelled to region #"+(Number(val)+1)+".");persist();render();notify("Travelled to region.");return;
  }
  if(rec){rec.status="Visited";addHistory("Travelled to "+rec.name+".");persist();render();notify("Visited "+rec.name+".");return}
  return;
 }
 if(op==="join-event"&&rec){
  if(rec.status==="Completed"){notify(rec.name+" is already completed.");return}
  const lv=Math.max(1,Number(rec.level||1));
  const xpGain=30+lv*10,goldGain=15+lv*6;
  rec.status="Completed";
  window.AutoBattleBridge?.addReward?.({xp:xpGain,gold:goldGain,note:"Completed event: "+rec.name});
  window.AutoBattleBridge?.trackExternalProgress?.({kind:"explore",amount:1});
  addHistory("Completed world event: "+rec.name+" (+"+xpGain+" XP, +"+goldGain+" gold).");
  persist();render();notify("Event complete: +"+xpGain+" XP, +"+goldGain+" gold.");return;
 }
 if(op==="reinforce-hold"&&rec){
  rec.defenses=Number(rec.defenses||100)+15;rec.status="Allied";
  window.AutoBattleBridge?.addReward?.({xp:25,note:"Reinforced "+rec.name+" garrison"});
  addHistory("Reinforced "+rec.name+" defenses ("+rec.defenses+").");persist();render();notify(rec.name+" reinforced!");return;
 }
 if(op==="run-encounter"&&rec){
  if(rec.status==="Locked"){rec.status="Available";addHistory("Unlocked "+rec.name+".");persist();render();notify(rec.name+" unlocked!");return}
  rec.status=/boss/i.test(pid)?"Defeated":"Completed";
  window.AutoBattleBridge?.addReward?.({xp:65,gold:40,materials:{crystal:1},note:"Cleared "+rec.name});
  window.AutoBattleBridge?.trackExternalProgress?.({kind:"dungeon",amount:1});
  addHistory("Cleared encounter "+rec.name+" (+65 XP, +40 gold).");persist();render();notify("Victory: "+rec.name+"!");return;
 }
 if(op==="bounty-refresh"){
  rows.forEach(r=>{if(r.status==="Claimed"){r.status="Available"}});
  addHistory("Refreshed local bounty contracts.");persist();render();notify("Bounties refreshed.");return;
 }
 if(op==="quest-step"&&rec){
  if(rec.status==="Claimed"){notify("Reward already claimed.");return}
  if(rec.status==="Available"){
   rec.status=pid==="bounties"?"Accepted":"Active";
   addHistory("Accepted "+rec.name+".");persist();render();notify("Accepted: "+rec.name);return;
  }
  if(!/completed/i.test(rec.status||"")){
   rec.status="Completed";
   addHistory("Completed objective: "+rec.name+".");persist();render();notify("Objective complete — ready to claim!");return;
  }
  rec.status="Claimed";
  const parsed=parseRewardString(rec.reward);
  window.AutoBattleBridge?.addReward?.({xp:parsed.xp,gold:parsed.gold,note:"Claimed "+rec.name});
  addHistory("Claimed "+rec.name+" (+"+parsed.xp+" XP, +"+parsed.gold+" gold).");persist();render();notify("Claimed +"+parsed.xp+" XP, +"+parsed.gold+" gold!");return;
 }
 if(op==="eval-ach"){
  const hero=window.AutoBattleBridge?.getState?.();
  const kills=Number(hero?.kills??data.runtime?.kills??0),lvl=Number(hero?.level??data.profile.level??1);
  const itemCount=(hero?.items||data.inventory||[]).length;
  const landmarks=(hero?.exploredLandmarks||[]).length;
  const bountiesDone=Number(hero?.bountiesCompleted||0);
  const crafted=(hero?.completed||[]).includes("craft")||(hero?.craftCount||0)>0||(data.records.craftQueue||[]).some(x=>x.status==="Completed");
  let unlocked=0;
  rows.forEach(a=>{
   if(a.status==="Completed"||a.status==="Claimed")return;
   const c=String(a.criteria||"");
   if((/1 monster/i.test(c)&&kills>=1)||(/5\+/i.test(c)&&itemCount>=5)||(/craft/i.test(c)&&crafted)||(/Level 5/i.test(c)&&lvl>=5)||(/landmark/i.test(c)&&landmarks>=3)||(/bount/i.test(c)&&bountiesDone>=1)){
    a.status="Completed";unlocked++;
   }
  });
  addHistory("Evaluated milestones ("+unlocked+" newly completed).");persist();render();notify("Checked achievements: "+unlocked+" unlocked.");return;
 }
 if(op==="craft-recipe"&&rec){
  const item={id:"craft-"+Date.now().toString(36),name:rec.name,type:"Crafted",rarity:"Uncommon",quantity:1,level:data.profile.level||1,slot:/charm/i.test(rec.name)?"accessory":"weapon",power:6};
  data.inventory.push(item);window.AutoBattleBridge?.addItem?.(item);
  rec.status="Completed";addHistory("Crafted "+rec.name+".");persist();render();notify("Crafted "+rec.name+"!");return;
 }
 if(op==="refine-batch"&&rec){
  window.AutoBattleBridge?.addReward?.({materials:{crystal:1},xp:15,note:"Refined "+rec.name});
  rec.status="Completed";addHistory("Completed refining: "+rec.name+".");persist();render();notify("Refined "+rec.name+".");return;
 }
 if(op==="buy-listing"&&rec){
  const cost=Number(rec.price||10);
  if(data.runtime&&data.runtime.gold<cost){notify("Not enough Hero Gold ("+data.runtime.gold+" < "+cost+").");return}
  window.AutoBattleBridge?.addReward?.({gold:-cost,note:"Purchased "+rec.name+" for "+cost+" gold"});
  window.AutoBattleBridge?.addItem?.({name:rec.name,type:"Trade",rarity:"Uncommon",slot:"accessory",power:4});
  rec.status="Sold";addHistory("Bought "+rec.name+" for "+cost+" gold.");persist();render();notify("Purchased "+rec.name+".");return;
 }
 if(op==="train-prof"&&rec){
  const cap=Number(rec.cap||100);
  if(Number(rec.skill||1)>=cap){rec.skill=cap;rec.status="Mastered";persist();render();notify(rec.name+" is already at cap ("+cap+").");return}
  rec.skill=Math.min(cap,Number(rec.skill||1)+1);
  rec.status=rec.skill>=cap?"Mastered":"Active";
  addHistory("Trained "+rec.name+" to Skill "+rec.skill+" / "+cap+".");persist();render();notify(rec.name+" -> Skill "+rec.skill+"/"+cap);return;
 }
 if(op==="send-chat"){
  const ch=$("abChatChan")?.value||"Party",msg=$("abChatText")?.value.trim();
  if(!msg){notify("Type a message first.");return}
  rows.push({id:"ch-"+Date.now().toString(36),name:data.profile.name,type:ch,message:msg,status:"Sent"});
  addHistory("["+ch+"] "+msg);persist();render();notify("Sent to local "+ch+" feed.");return;
 }
 if(op==="social-ready"){
  rows.forEach(r=>{r.status=pid==="party"?"Ready":pid==="friends"?"Online":"Member"});
  addHistory("Updated "+pageTitle(pid)+" roster states.");persist();render();notify("Roster updated.");return;
 }
 if(op==="sim-pvp"){
  const win=Math.random()>.35,delta=win?18:-10;
  const r=rec||rows[0];if(r){r.rating=Math.max(0,Number(r.rating||1000)+delta);r.result=win?"Victory":"Defeat";if("wins" in r)win?r.wins++:r.losses++;r.status="Completed"}
  addHistory("Simulated PvP match: "+(win?"Victory (+18 rating)":"Defeat (-10 rating)")+".");persist();render();notify(win?"Practice Victory! (+18)":"Practice Defeat (-10)");return;
 }
 if(op==="rep-boost"&&rec){
  rec.points=Number(rec.points||0)+100;rec.standing=rec.points>=500?"Exalted":rec.points>=300?"Honored":"Friendly";
  addHistory("Earned +100 reputation with "+rec.name+".");persist();render();notify(rec.name+": "+rec.points+" pts");return;
 }
 if(op==="lore-read"&&rec){
  rec.status="Completed";addHistory("Recorded lore dossier: "+rec.name+".");persist();render();notify("Completed: "+rec.name);return;
 }
 if(op==="advance-rec"&&rec){setStatus(rec);addHistory("Updated "+rec.name+" -> "+rec.status+".");persist();render();return}
 if(op==="toggle-log-dock"){const d=$("adventureLogDock");if(d)d.open=!d.open;notify("Toggled Adventure Log.");return}
 if(op==="game-speed"){const sp=Number(val)||3000;window.AutoBattleBridge?.setSettings?.({speed:sp});addHistory("Autobattle speed set to "+sp+"ms.");notify("Autobattle speed: "+sp+"ms");return}
 if(op==="test-toast"){notify("Test alert delivered from "+pageTitle(pid)+".");return}
 if(op==="run-diag"){
  const checks=[
   ["LocalStorage Engine","OK","Writable", "Passed"],
   ["PQGUI Modules","OK",groups().length+" modules / "+groups().reduce((n,m)=>n+m.pages.length,0)+" pages","Passed"],
   ["Hero Bridge","OK",window.AutoBattleBridge?.getState()?"Active hero loaded":"Idle at title/lobby","Passed"]
  ];
  Promise.all([
   fetch("elden-ring-items.json").then(r=>r.ok?"Loaded":"Error").catch(()=>"Error"),
   fetch("/health").then(r=>r.ok?"HTTP 200":"Offline").catch(()=>"Offline")
  ]).then(([cat,api])=>{
   data.records.diagnostics=[
    ...checks.map((x,i)=>({id:"diag-"+(i+1),name:x[0],category:"Build",result:x[1],details:x[2],status:x[3]})),
    {id:"diag-4",name:"Elden Item Catalog",category:"Compatibility",result:cat,details:"elden-ring-items.json",status:cat==="Loaded"?"Passed":"Warning"},
    {id:"diag-5",name:"REST API /health",category:"Network",result:api,details:"/health endpoint",status:api==="HTTP 200"?"Passed":"Warning"}
   ];
   addHistory("Ran live workspace diagnostics (API: "+api+").");persist();render();notify("Diagnostics complete.");
  });
 }
}

function runAction(action,id){
 const c=active(),pid=c.p.id,rows=recordList(pid);
 if(action==="add"){currentTab="manage";render();$("abRecordForm")?.querySelector("input")?.focus();return}
 if(action==="records"){currentTab="records";render();return}
 if(action==="history"){currentTab="history";render();return}
 if(action==="refresh"){render();notify("Workspace refreshed.");return}
 if(action==="clear-history"){data.history=[];persist();render();notify("Activity history cleared.");return}
 if(action==="save"){persist();notify("Character workspace saved.");return}
 if(action==="edit-profile"){currentTab="manage";render();return}
 if(action==="allocate"){
  if(window.AutoBattleBridge?.getState?.()){
   if(!window.AutoBattleBridge.allocateStat?.("strength",1)){notify("No unspent attribute points.");return}
   addHistory("Allocated +1 Strength on active hero.");render();notify("Attribute point allocated.");return;
  }
  if(data.stats.points>0){data.stats.strength++;data.stats.points--;addHistory("Allocated one attribute point to Strength.");render();notify("Attribute point allocated.")}else notify("No unspent attribute points.");return;
 }
 if(action==="reset-stats"){
  if(window.AutoBattleBridge?.resetStats?.()){
   addHistory("Reset hero attributes to base values.");render();notify("Attributes reset.");return;
  }
  data.stats=JSON.parse(JSON.stringify(seed.stats));addHistory("Reset attributes to starting values.");persist();render();notify("Attributes reset.");return;
 }
 if(action==="sort"){data.inventory.sort((a,b)=>String(a.rarity).localeCompare(String(b.rarity)));addHistory("Sorted inventory by rarity.");render();return}
 if(action==="equip-best"){const best=[...data.gear].sort((a,b)=>Number(b.power||0)-Number(a.power||0))[0];if(best){data.profile.activeWeapon=best.name;addHistory("Equipped highest-power gear: "+best.name);persist();render();notify(best.name+" selected.")}else notify("No gear available.");return}
 if(action==="queue"||action==="discover"){let target=(pid==="tower"||pid==="fortress"||pid==="worldtiers")?rows.find(x=>x.status==="Available"||x.status==="Unlocked"||x.status==="In progress")||rows.find(x=>x.status==="Locked"):rows[0];if(target){advanceRecord(pid,target,rows);persist();render();notify("Local progression state updated.")}else notify("No available activity records.");return}
 const r=recordById(pid,id);if(!r)return;
 if(action==="delete"){const arr=targetArray(pid);const ix=arr.findIndex(x=>x.id===id);if(ix>=0)arr.splice(ix,1);if((pid==="bags"||pid==="inventory")&&window.AutoBattleBridge)window.AutoBattleBridge.removeItem(id);selectedId=null;addHistory("Deleted record "+(r.name||id));persist();render();notify("Record deleted.");return}
 if(action==="toggle-status"){advanceRecord(pid,r,rows);persist();render();notify("Status updated.");return}
 if(action==="equip"){
  if(pid==="inventory"||pid==="bags"||pid==="equipment"){
   if(pid==="inventory"||pid==="bags"){
    const normSlot=normalizeGearSlot(r.slot||"accessory");
    data.gear=data.gear.filter(g=>normalizeGearSlot(g.slot)!==normSlot);
    data.gear.push({...r,id:r.id||("gear-"+Date.now()),slot:normSlot,power:Number(r.power||r.level||1)});
    if(window.AutoBattleBridge)window.AutoBattleBridge.equipItem(r.id);
   }else data.profile.activeWeapon=r.name;
   addHistory("Equipped / activated "+r.name);persist();render();notify("Equipment updated.");
  }else{
   r.status="Equipped";addHistory("Activated "+r.name);persist();render();notify("Loadout updated.");
  }
 }
}

function saveRecord(id,form){
 const fields=cfgFields(id),fd=new FormData(form),obj={id:"rec-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,6)};
 for(const [key,,type] of fields){
  let v=fd.get(key);if(v===null||String(v).trim()==="")continue;
  obj[key]=type==="number"?Number(v):String(v).trim();
  if(typeof obj[key]==="number"&&(Number.isNaN(obj[key])||obj[key]<0)){notify("Numeric values cannot be negative.");return}
 }
 if(!obj.name&&id!=="attributes"){notify("Enter a name before saving.");return}
 if(id==="profile"){Object.assign(data.profile,obj);delete data.profile.id;if(window.AutoBattleBridge)window.AutoBattleBridge.updateProfile(obj);addHistory("Updated character profile.")}
 else if(id==="attributes"){for(const [k,v] of Object.entries(obj))if(k!=="id")data.stats[k]=v;if(window.AutoBattleBridge)window.AutoBattleBridge.updateStats(obj);addHistory("Updated character attributes.")}
 else{const arr=targetArray(id);arr.push(obj);if((id==="inventory"||id==="bags")&&window.AutoBattleBridge)window.AutoBattleBridge.addItem(obj);addHistory("Created "+(obj.name||"record")+" in "+pageTitle(id)+".")}
 persist();selectedId=obj.id;currentTab="records";render();showSelected(id);notify("Changes saved to this browser.");
}

function bindForms(id){
 const form=$("abRecordForm");form?.addEventListener("submit",e=>{e.preventDefault();saveRecord(id,form)});
 $("abSearch")?.addEventListener("input",e=>{filterText=e.target.value;const pos=e.target.selectionStart;render();const input=$("abSearch");input?.focus();input?.setSelectionRange(pos,pos)});
 $("abEldenQuickSearch")?.addEventListener("input",e=>{filterText=e.target.value;const pos=e.target.selectionStart;render();const input=$("abEldenQuickSearch");input?.focus();input?.setSelectionRange(pos,pos)});
 if(selectedId)showSelected(id);
}

document.addEventListener("click",e=>{
 const tab=e.target.closest("[data-ab-tab]");if(tab){currentTab=tab.dataset.abTab;render();return}
 const select=e.target.closest("[data-ab-select]");if(select){selectedId=select.dataset.abSelect;currentTab="records";render();showSelected(active().p.id);return}
 const slot=e.target.closest("[data-ab-slot]");if(slot){currentTab="records";selectedId=null;filterText=slot.dataset.abSlot;render();notify("Equipment slot selected: "+slot.dataset.abSlot+". Use Manage to assign gear.");return}
 const op=e.target.closest("[data-ab-op]");if(op){runInteractiveOp(op.dataset.abOp,op.dataset.id,op.dataset.val);return}
 const action=e.target.closest("[data-ab-action]");if(action){runAction(action.dataset.abAction,action.dataset.id);return}
});

const baseNavigate=window.PQGUI?.navigate;
if(window.PQGUI&&baseNavigate){window.PQGUI.navigate=function(m,p){baseNavigate.call(this,m,p);currentTab="overview";filterText="";selectedId=null;requestAnimationFrame(render)};window.PQGUI.on("page:render",()=>requestAnimationFrame(render));window.PQGUI.on("navigate",()=>requestAnimationFrame(render));}

document.addEventListener("DOMContentLoaded",()=>{
 const gameEl=$("game");
 const layout=document.querySelector(".layout");
 if(layout)layout.classList.add("ab-left-nav");
 const topbar=document.querySelector("#game .shelltop");
 const nav=document.querySelector(".layout>.menu");
 const navList=$("nav");
 const backdrop=$("navDrawerBackdrop");
 const collapseBtn=$("navCollapseBtn");
 const drawerClose=$("navDrawerClose");
 const mobileBar=$("mobileQuickNav");
 const NAV_COLLAPSE_KEY="pqcli-nav-collapsed";
 const isMobile=()=>window.matchMedia("(max-width: 900px)").matches;
 const syncTopbarHeight=()=>{
  if(!topbar||!gameEl||gameEl.hidden)return;
  const h=topbar.offsetHeight;
  if(h>0)gameEl.style.setProperty("--ab-topbar-h",h+"px");
 };
 if(topbar&&typeof ResizeObserver==="function"){
  new ResizeObserver(syncTopbarHeight).observe(topbar);
 }
 window.addEventListener("resize",syncTopbarHeight);
 window.addEventListener("autobattle:state",syncTopbarHeight);
 const syncExpandLabel=()=>{
  const btn=$("abExpandNav");
  if(!btn||!nav)return;
  const gs=[...nav.querySelectorAll("details.navgroup")].filter(g=>!g.hidden);
  btn.textContent=gs.length&&gs.every(g=>g.open)?"Collapse":"Expand";
 };
 const setDrawer=(open,persistDesktop=true)=>{
  if(!nav)return;
  const menuQuickBtn=mobileBar?.querySelector("[data-quick-menu]");
  if(isMobile()){
   nav.classList.toggle("drawer-open",open);
   if(backdrop)backdrop.hidden=!open;
   document.body.classList.toggle("nav-drawer-open",open);
   if(menuQuickBtn)menuQuickBtn.classList.toggle("is-open",open);
   if(collapseBtn)collapseBtn.setAttribute("aria-expanded",String(open));
  }else if(layout){
   nav.classList.remove("drawer-open");
   if(backdrop)backdrop.hidden=true;
   document.body.classList.remove("nav-drawer-open");
   if(menuQuickBtn)menuQuickBtn.classList.remove("is-open");
   layout.classList.toggle("nav-collapsed",!open);
   if(collapseBtn)collapseBtn.setAttribute("aria-expanded",String(open));
   if(persistDesktop){
    try{localStorage.setItem(NAV_COLLAPSE_KEY,open?"0":"1")}catch{}
   }
  }
 };
 window.addEventListener("resize",()=>{
  if(!isMobile()&&nav?.classList.contains("drawer-open")){
   const desktopOpen=localStorage.getItem(NAV_COLLAPSE_KEY)!=="1";
   setDrawer(desktopOpen,false);
  }
 });
 if(!isMobile()){
  try{
   if(localStorage.getItem(NAV_COLLAPSE_KEY)==="1")setDrawer(false,false);
  }catch{}
 }
 const syncMobileActive=key=>{
  if(!mobileBar)return;
  mobileBar.querySelectorAll("button").forEach(b=>{
   const match=(b.dataset.quickPage&&b.dataset.quickPage===key)||(b.dataset.quickGui&&b.dataset.quickGui===key);
   b.classList.toggle("active",Boolean(match));
  });
 };
 if(nav){
  nav.querySelectorAll(".navgroup:not([data-gui-group])").forEach(g=>{if(!g.querySelector('[data-page="overview"]'))g.remove()});
  nav.setAttribute("aria-label","Game navigation");
  if(!nav.querySelector("#abNavSearch")){
   nav.insertAdjacentHTML("afterbegin",'<div class="ab-nav-brand"><span>AUTO BATTLE</span><small>ADVENTURER CONSOLE</small></div><div class="ab-nav-tools"><input id="abNavSearch" type="search" placeholder="Find a page..." aria-label="Find a menu page"><button type="button" id="abExpandNav">Expand</button></div>');
  }
  let emptyMsg=$("abNavEmpty");
  if(!emptyMsg&&navList){
   emptyMsg=document.createElement("div");
   emptyMsg.id="abNavEmpty";
   emptyMsg.className="ab-nav-empty small";
   emptyMsg.hidden=true;
   emptyMsg.textContent="No matching pages found.";
   navList.append(emptyMsg);
  }
  nav.addEventListener("input",e=>{
   if(e.target.id!=="abNavSearch")return;
   const q=e.target.value.trim().toLowerCase();
   let totalVisibleGroups=0;
   nav.querySelectorAll(".navgroup").forEach(g=>{
    const headText=(g.querySelector("summary, .navgroup-head")?.textContent||"").toLowerCase();
    const groupMatch=Boolean(q)&&headText.includes(q);
    let visible=0;
    g.querySelectorAll("button[data-gui-page],button[data-page]").forEach(b=>{
     const show=!q||groupMatch||b.textContent.toLowerCase().includes(q);
     b.hidden=!show;
     if(show)visible++;
    });
    g.hidden=visible===0;
    if(visible>0)totalVisibleGroups++;
    if(g.tagName==="DETAILS"){
     if(q)g.open=visible>0;
     else g.open=Boolean(g.querySelector('button.active,button[aria-current="page"]'));
    }
   });
   if(emptyMsg)emptyMsg.hidden=totalVisibleGroups>0;
   syncExpandLabel();
  });
  $("abExpandNav")?.addEventListener("click",()=>{
   const gs=[...nav.querySelectorAll("details.navgroup")].filter(g=>!g.hidden);
   const shouldOpen=gs.some(g=>!g.open);
   gs.forEach(g=>g.open=shouldOpen);
   syncExpandLabel();
  });
  nav.addEventListener("toggle",e=>{
   if(e.target.matches("details.navgroup"))syncExpandLabel();
  },true);
  nav.addEventListener("click",e=>{
   const btn=e.target.closest("button[data-page],button[data-gui-page]");
   if(!btn)return;
   if(btn.dataset.page)syncMobileActive(btn.dataset.page);
   if(btn.dataset.guiPage)syncMobileActive(btn.dataset.guiPage);
   if(isMobile())setDrawer(false);
  });
 }
 collapseBtn?.addEventListener("click",()=>{
  if(isMobile())setDrawer(!nav?.classList.contains("drawer-open"));
  else setDrawer(layout?.classList.contains("nav-collapsed"));
 });
 drawerClose?.addEventListener("click",()=>setDrawer(false));
 backdrop?.addEventListener("click",()=>setDrawer(false));
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav?.classList.contains("drawer-open"))setDrawer(false)});
 mobileBar?.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  if(b.dataset.quickMenu){setDrawer(!nav?.classList.contains("drawer-open"));return}
  if(b.dataset.quickPage){
   if(typeof window.goPage==="function")window.goPage(b.dataset.quickPage);
   else document.querySelector('#nav button[data-page="'+b.dataset.quickPage+'"]')?.click();
   syncMobileActive(b.dataset.quickPage);
   return;
  }
  if(b.dataset.quickGui&&window.PQGUI){
   const [m,p]=b.dataset.quickGui.split(":");
   window.PQGUI.navigate(m,p);
   syncMobileActive(b.dataset.quickGui);
  }
 });
 window.PQGUI?.on("navigate",({module,page})=>{syncMobileActive(module+":"+page);syncExpandLabel()});
 window.PQGUI?.on("core:page",({page})=>syncMobileActive(page));
 window.addEventListener("autobattle:page",e=>{if(e.detail?.page)syncMobileActive(e.detail.page)});
 syncTopbarHeight();
 syncExpandLabel();
 requestAnimationFrame(render);
});

window.addEventListener("autobattle:state",e=>{
 const g=e.detail;if(!g||typeof g!=="object")return;
 data.profile={...data.profile,name:g.name||data.profile.name,race:g.race||data.profile.race,className:g.klass||data.profile.className,subclass:g.subclass||data.profile.subclass,level:Number(g.level||data.profile.level)};
 data.stats={...data.stats,...(g.stats||{})};
 if(typeof g.statPoints==="number")data.stats.points=g.statPoints;
 data.runtime={hp:g.hp,maxHp:g.maxHp||g.hp,mp:g.mp??150,maxMp:g.maxMp||150,mpRegen:g.mpRegen||8,talentPoints:g.talentPoints??0,skills:g.skills||{},equippedSkills:g.equippedSkills||[],passives:g.passives||{},xp:g.xp||0,gold:g.gold||0,kills:g.kills||0,zone:g.zone||0,exploreCharges:g.exploreCharges??3,exploredLandmarks:g.exploredLandmarks||[],surveyedZones:g.surveyedZones||[],bounties:g.bounties||[],bountiesCompleted:g.bountiesCompleted||0};
 if(Array.isArray(g.items))data.inventory=g.items.map((x,i)=>({...x,id:x.id||"runtime-item-"+i,type:x.type||"Gear",rarity:x.rarity||"Common",quantity:Number(x.quantity||1),level:Number(x.level||g.level||1),slot:x.slot||"",power:Number(x.power||x.defense||0)}));
 if(g.equipmentSlots&&typeof g.equipmentSlots==="object"){data.gear=Object.entries(g.equipmentSlots).map(([slot,itemId])=>{const item=(g.items||[]).find(x=>x.id===itemId);return item?{...item,slot,power:Number(item.power||item.defense||0)}:{id:String(itemId),name:String(itemId),slot,rarity:"Unknown",level:g.level||1,power:0}})}
 persist();const p=active().p?.id;if(["profile","attributes","inventory","equipment","bags","skills","talents","abilities","spellbook","map","biomes","worldtiers","events","fortresses","gathering","journal","quests","bounties","campaign","achievements"].includes(p))requestAnimationFrame(render);
});

window.AutoBattleUI={version:"3.0",get data(){return JSON.parse(JSON.stringify(data))},save:()=>{persist();return true},navigate:(moduleId,pageId)=>window.PQGUI.navigate(moduleId,pageId),addRecord:(pageId,record)=>{const arr=targetArray(pageId);arr.push({id:"api-"+Date.now(),...record});persist();addHistory("API added record to "+pageId);return true},seedRecords:(pageId,records)=>{if(!Array.isArray(records)||!records.length)return 0;const arr=targetArray(pageId);const seen=new Set(arr.map(x=>x.id));let added=0;for(const rec of records){if(!rec?.id||seen.has(rec.id))continue;seen.add(rec.id);arr.push(rec);added++}if(added>0){persist();const cur=active().p?.id;if(cur===pageId||(pageId==="quests"&&cur==="journal")||(pageId==="professions"&&cur==="book"))requestAnimationFrame(render)}return added},getRecords:pageId=>JSON.parse(JSON.stringify(recordList(pageId))),getActiveWorldTier:()=>{const activeTier=(data.records?.worldtiers||[]).find(x=>x.status==="Active");return activeTier?JSON.parse(JSON.stringify(activeTier)):{id:"world-tier-1",name:"Adventurer",tier:1,minLevel:1,enemyScale:100,xpBonus:100,lootBonus:100,status:"Active"}}};
persist();
})();