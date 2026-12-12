/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CLASSES, ENEMIES, ITEMS, RACES, type Character, type Enemy, type GameItem, createCharacter, nextEnemy, rewardFor } from './data/game';
import { loadGame, saveGame, type SaveData } from './lib/save';
import './game.css';

type Page = 'overview' | 'character' | 'combat' | 'inventory' | 'skills' | 'quests' | 'world' | 'professions' | 'codex';
const NAV: { id: Page; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '⌂' }, { id: 'character', label: 'Character', icon: '♙' },
  { id: 'combat', label: 'Auto Battle', icon: '⚔' }, { id: 'inventory', label: 'Inventory & Gear', icon: '▣' },
  { id: 'skills', label: 'Skills & Talents', icon: '✧' }, { id: 'quests', label: 'Quests', icon: '⚑' },
  { id: 'world', label: 'World & Dungeons', icon: '◇' }, { id: 'professions', label: 'Professions', icon: '⚒' },
  { id: 'codex', label: 'Codex', icon: '▤' },
];
const initial = (): SaveData => ({ character: createCharacter('Wayfarer', 'human', 'warrior'), gold: 50, inventory: ITEMS.slice(0, 4), defeated: 0, potions: 3, zone: 'The Ashen March', log: ['Your journey begins in the Ashen March.'] });

export default function App() {
  const [game, setGame] = useState<SaveData>(() => loadGame() ?? initial());
  const [page, setPage] = useState<Page>('overview');
  const [enemy, setEnemy] = useState<Enemy>(() => nextEnemy(1));
  const [running, setRunning] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [draftName, setDraftName] = useState('Wayfarer');
  const [draftRace, setDraftRace] = useState('human');
  const [draftClass, setDraftClass] = useState('warrior');
  const [notice, setNotice] = useState('Welcome, adventurer.');
  const [selectedItem, setSelectedItem] = useState<GameItem | null>(null);
  const [lastTick, setLastTick] = useState(0);

  useEffect(() => { saveGame(game); }, [game]);
  useEffect(() => {
    if (!running || page !== 'combat') return;
    const timer = window.setInterval(() => {
      setGame(g => {
        const c = { ...g.character };
        if (c.hp <= 0) {
          c.hp = Math.max(1, Math.floor(c.maxHp * .5));
          return { ...g, character: c, log: ['You recover at the nearest waystone.', ...g.log].slice(0, 30) };
        }
        const damage = Math.max(1, c.attack + Math.floor(Math.random() * 5) - enemy.armor);
        const remaining = enemy.hp - damage;
        if (remaining <= 0) {
          const reward = rewardFor(enemy, c.level);
          const drop = Math.random() > .58 ? ITEMS[Math.floor(Math.random() * ITEMS.length)] : null;
          const next = { ...g, character: { ...c, xp: c.xp + reward.xp, hp: Math.min(c.maxHp, c.hp + 8) }, gold: g.gold + reward.gold, defeated: g.defeated + 1, inventory: drop ? [...g.inventory, drop] : g.inventory, log: [`Defeated ${enemy.name}: +${reward.xp} XP, +${reward.gold} gold.${drop ? ' Found ' + drop.name + '!' : ''}`, ...g.log].slice(0, 30) };
          const threshold = c.level * 100;
          if (next.character.xp >= threshold && c.level < 720) {
            next.character.xp -= threshold; next.character.level += 1; next.character.maxHp += 12; next.character.hp = next.character.maxHp; next.character.attack += 2;
            next.log.unshift(`LEVEL UP! You reached level ${next.character.level}.`);
          }
          setEnemy(nextEnemy(next.character.level));
          setLastTick(Date.now());
          return next;
        }
        const retaliation = Math.max(1, enemy.attack - c.armor);
        return { ...g, character: { ...c, hp: Math.max(0, c.hp - retaliation) }, log: [`You strike ${enemy.name} for ${damage}. It hits back for ${retaliation}.`, ...g.log].slice(0, 30) };
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [running, page, enemy]);

  const xpPercent = Math.min(100, game.character.xp / (game.character.level * 100) * 100);
  const hpPercent = Math.max(0, game.character.hp / game.character.maxHp * 100);
  const addLog = (message: string) => setGame(g => ({ ...g, log: [message, ...g.log].slice(0, 30) }));
  const usePotion = () => setGame(g => g.potions > 0 ? { ...g, potions: g.potions - 1, character: { ...g.character, hp: Math.min(g.character.maxHp, g.character.hp + 100) }, log: ['Used a healing potion.', ...g.log] } : g);
  const equip = (item: GameItem) => { setGame(g => ({ ...g, character: { ...g.character, attack: g.character.attack + item.attack, armor: g.character.armor + item.armor }, inventory: g.inventory.filter(x => x.id !== item.id), log: [`Equipped ${item.name}.`, ...g.log] })); setSelectedItem(null); };
  const createHero = () => { setGame({ ...initial(), character: createCharacter(draftName || 'Wayfarer', draftRace, draftClass) }); setShowCreate(false); setPage('overview'); setNotice('A new legend is born.'); };

  const content = useMemo(() => {
    const c = game.character;
    if (page === 'overview') return <><div className="hero-banner"><div><span className="eyebrow">THE REALMS AWAIT</span><h2>Forge your legend.</h2><p>Every battle writes another page in your chronicle.</p><button className="primary" onClick={() => setPage('combat')}>Enter Auto Battle <span>→</span></button></div><div className="hero-emblem">✧</div></div><div className="stat-grid"><Stat label="Character level" value={c.level.toLocaleString()} icon="♙"/><Stat label="Enemies defeated" value={game.defeated.toLocaleString()} icon="⚔"/><Stat label="Gold carried" value={game.gold.toLocaleString()} icon="◈"/><Stat label="Items collected" value={game.inventory.length.toString()} icon="▣"/></div><div className="two-col"><section className="panel"><PanelTitle title="Character status" action="View character" onClick={() => setPage('character')}/><CharacterSummary game={game}/></section><section className="panel"><PanelTitle title="Recent activity" action="Full log" onClick={() => setPage('combat')}/><Activity log={game.log.slice(0,5)}/></section></div><section className="panel"><PanelTitle title="Your next milestones"/><div className="milestones"><Milestone title="Reach level 10" detail="Grow stronger through battle." progress={Math.min(100,c.level*10)}/><Milestone title="Defeat 25 enemies" detail="Prove your skill in the Ashen March." progress={Math.min(100,game.defeated*4)}/><Milestone title="Build your armory" detail="Collect equipment and improve your gear." progress={Math.min(100,game.inventory.length*12)}/></div></section></>;
    if (page === 'character') return <><PageHeading title="Character" sub="Your hero, attributes and progression." action={<button className="secondary" onClick={() => setShowCreate(true)}>Create new hero</button>}/><section className="panel character-card"><div className="avatar">♙</div><div className="character-info"><span className="eyebrow">LEVEL {c.level} · {c.race.toUpperCase()}</span><h2>{c.name}</h2><p>{c.className} · {game.zone}</p><Progress label="Experience" value={xpPercent} detail={`${c.xp} / ${c.level*100} XP`}/></div></section><div className="stat-grid"><Stat label="Health" value={c.maxHp.toString()} icon="♥"/><Stat label="Attack" value={c.attack.toString()} icon="⚔"/><Stat label="Armor" value={c.armor.toString()} icon="⬡"/><Stat label="Level cap" value="720" icon="✧"/></div><section className="panel"><PanelTitle title="Core attributes"/><div className="attribute-grid">{Object.entries(c.attributes).map(([k,v])=><div className="attribute" key={k}><span>{k}</span><strong>{v}</strong></div>)}</div></section></>;
    if (page === 'combat') return <><PageHeading title="Auto Battle" sub="Your hero fights automatically while this page is active." action={<button className={running?'secondary':'primary'} onClick={() => setRunning(!running)}>{running?'Pause battle':'Resume battle'}</button>}/><div className="battle-layout"><section className="panel combatant"><span className="eyebrow">YOUR HERO</span><div className="combat-avatar">♙</div><h2>{c.name}</h2><p>Level {c.level} {c.className}</p><Progress label="Health" value={hpPercent} detail={`${c.hp} / ${c.maxHp}`}/><Progress label="Experience" value={xpPercent} detail={`${c.xp} / ${c.level*100} XP`}/><button className="secondary full" onClick={usePotion}>Use healing potion ({game.potions})</button></section><section className="panel enemy-panel"><span className="eyebrow">CURRENT ENCOUNTER</span><div className="enemy-art">{enemy.boss?'♜':'☠'}</div><span className="rarity">{enemy.rank}</span><h2>{enemy.name}</h2><p>Level {enemy.level} · {enemy.zone}</p><Progress label="Enemy health" value={enemy.hp/enemy.maxHp*100} detail={`${enemy.hp} / ${enemy.maxHp}`}/><div className="enemy-stats"><span>Attack <b>{enemy.attack}</b></span><span>Armor <b>{enemy.armor}</b></span></div><p className="muted">{running?'Battle is in progress…':'Battle paused.'}</p></section></div><section className="panel"><PanelTitle title="Battle log"/><Activity log={game.log}/></section></>;
    if (page === 'inventory') return <><PageHeading title="Inventory & Gear" sub="Manage your collected equipment and treasures."/><div className="inventory-grid">{game.inventory.map((item,i)=><button className="item-card" key={item.id+'-'+i} onClick={() => setSelectedItem(item)}><span className={'item-icon '+item.rarity}>✧</span><span className="item-name">{item.name}</span><span className="item-meta">{item.slot} · {item.rarity}</span><span className="item-meta">ATK +{item.attack} · ARM +{item.armor}</span></button>)}</div>{game.inventory.length===0&&<Empty text="Your inventory is empty. Defeat enemies to find equipment."/>}{selectedItem&&<div className="modal-backdrop" onClick={() => setSelectedItem(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={() => setSelectedItem(null)}>×</button><span className="eyebrow">ITEM DETAILS</span><h2>{selectedItem.name}</h2><p>{selectedItem.description}</p><p>Attack +{selectedItem.attack} · Armor +{selectedItem.armor}</p><button className="primary full" onClick={() => equip(selectedItem)}>Equip item</button></div></div>}</>;
    if (page === 'skills') return <><PageHeading title="Skills & Talents" sub="Develop your combat style and specialize your hero."/><div className="skill-grid">{['Weapon Mastery','Battle Focus','Iron Resolve','Second Wind','Precision Strike','Arcane Resistance'].map((s,i)=><div className="panel skill-card" key={s}><span className="skill-icon">✧</span><h3>{s}</h3><p>{['Increase weapon damage.','Improve critical strike chance.','Gain additional armor.','Recover health after victory.','Improve accuracy and burst damage.','Reduce incoming magical damage.'][i]}</p><span className="tag">Talent · Rank {i===0?Math.min(5,Math.floor(c.level/5)+1):1}</span></div>)}</div></>;
    if (page === 'quests') return <><PageHeading title="Quest Journal" sub="Your deeds, objectives and campaign progress."/><section className="panel"><PanelTitle title="Available quests"/>{[{t:'A Clearing in the Ashen March',d:'Defeat 5 enemies in the frontier.',p:Math.min(100,game.defeated*20)},{t:'A Growing Reputation',d:'Reach character level 5.',p:Math.min(100,c.level*20)},{t:'The Adventurer’s Armory',d:'Collect 5 pieces of equipment.',p:Math.min(100,game.inventory.length*20)}].map(q=><div className="quest-row" key={q.t}><div><b>{q.t}</b><p>{q.d}</p><Progress value={q.p} detail={Math.round(q.p)+'%'} label="Progress"/></div><span className="tag">{q.p>=100?'Complete':'In progress'}</span></div>)}</section></>;
    if (page === 'world') return <><PageHeading title="World & Dungeons" sub="Explore regions, dangerous delves and legendary encounters."/><div className="world-grid">{['The Ashen March','Gloamwood','Frostbound Reach','Sunken Kingdom','The Shattered Crown'].map((z,i)=><div className="panel zone-card" key={z}><span className="zone-art">{['♧','♣','❄','♜','✧'][i]}</span><span className="eyebrow">REGION {i+1}</span><h3>{z}</h3><p>Recommended level {i*25+1}–{i*25+25}</p><button className="secondary" onClick={() => {setGame(g=>({...g,zone:z,log:[`Travelled to ${z}.`,...g.log]}));setNotice('Travelled to '+z);}}>Travel to region</button></div>)}</div><section className="panel"><PanelTitle title="Dungeon & raid finder"/><div className="dungeon-list">{['Embervault · Dungeon','The Hollow Crown · Dungeon','Citadel of the Last Dawn · Raid','The Worldroot · World Boss'].map((d,i)=><div className="dungeon-row" key={d}><span className="dungeon-icon">⚔</span><div><b>{d}</b><p>{['5-player · Normal / Heroic','5-player · Veteran / Mythic','10–20 player · Raid','World encounter · Weekly'][i]}</p></div><span className="tag">{['Available','Locked','Locked','Available'][i]}</span></div>)}</div></section></>;
    if (page === 'professions') return <><PageHeading title="Professions & Crafting" sub="Gather resources, refine materials and craft useful gear."/><div className="skill-grid">{['Mining','Herbalism','Skinning','Blacksmithing','Alchemy','Enchanting','Leatherworking','Tailoring'].map((p,i)=><div className="panel profession" key={p}><span className="skill-icon">⚒</span><h3>{p}</h3><p>{i<3?'Gather materials from the world.':'Create upgrades, consumables and equipment.'}</p><span className="tag">Skill {Math.min(100,game.defeated*2+1)} / 100</span></div>)}</div></>;
    return <><PageHeading title="Codex" sub="A growing record of discovered creatures, items and places."/><div className="stat-grid"><Stat label="Creatures defeated" value={game.defeated.toString()} icon="☠"/><Stat label="Items discovered" value={game.inventory.length.toString()} icon="▣"/><Stat label="Regions visited" value="1" icon="◇"/><Stat label="Bosses defeated" value="0" icon="♜"/></div><section className="panel"><PanelTitle title="Known creatures"/>{ENEMIES.map(e=><div className="dungeon-row" key={e.name}><span className="dungeon-icon">☠</span><b>{e.name}</b><span className="tag">{e.rank}</span></div>)}</section></>;
  }, [page, game, enemy, running, xpPercent, hpPercent, selectedItem, lastTick]);

  return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-mark">AB</div><div><b>AUTO BATTLE</b><small>REALMS OF ADVENTURE</small></div></div><div className="side-label">ADVENTURER</div><div className="mini-profile"><div className="mini-avatar">♙</div><div><b>{game.character.name}</b><small>Level {game.character.level} · {game.character.className}</small></div></div><div className="side-label">GAME MENU</div><nav>{NAV.map(n=><button key={n.id} className={page===n.id?'nav-item active':'nav-item'} onClick={()=>setPage(n.id)}><span>{n.icon}</span>{n.label}</button>)}</nav><div className="sidebar-bottom"><div className="save-indicator"><i/> Local save active</div><button className="nav-item" onClick={()=>{saveGame(game);setNotice('Progress saved locally.')}}>⇩ Save progress</button></div></aside><main className="main-area"><header className="topbar"><div><span className="eyebrow">THE CHRONICLES</span><h1>{NAV.find(n=>n.id===page)?.label}</h1></div><div className="top-actions"><span className="gold">◈ {game.gold.toLocaleString()} gold</span><button className="icon-button" title="Save game" onClick={()=>{saveGame(game);setNotice('Progress saved locally.')}}>⇩</button><button className="profile-button" onClick={()=>setPage('character')}>♙ <span>{game.character.name}</span></button></div></header><div className="page-content">{content}<footer> AUTO BATTLE · A FANTASY RPG EXPERIENCE <span>Progress is saved in this browser.</span></footer></div></main>{showCreate&&<div className="modal-backdrop"><div className="modal"><button className="close" onClick={()=>setShowCreate(false)}>×</button><span className="eyebrow">BEGIN A NEW JOURNEY</span><h2>Create character</h2><label>Character name<input value={draftName} onChange={e=>setDraftName(e.target.value)} maxLength={24}/></label><label>Race<select value={draftRace} onChange={e=>setDraftRace(e.target.value)}>{RACES.map(r=><option value={r.id} key={r.id}>{r.name}</option>)}</select></label><label>Class<select value={draftClass} onChange={e=>setDraftClass(e.target.value)}>{CLASSES.map(r=><option value={r.id} key={r.id}>{r.name}</option>)}</select></label><button className="primary full" onClick={createHero}>Create hero</button></div></div>}{notice&&<button className="toast" onClick={()=>setNotice('')}>{notice} <span>×</span></button>}</div>;
}

function Stat({label,value,icon}:{label:string;value:string;icon:string}){return <div className="stat-card"><span>{icon}</span><div><small>{label}</small><strong>{value}</strong></div></div>}
function PanelTitle({title,action,onClick}:{title:string;action?:string;onClick?:()=>void}){return <div className="panel-title"><h3>{title}</h3>{action&&<button onClick={onClick}>{action} →</button>}</div>}
function PageHeading({title,sub,action}:{title:string;sub:string;action?:ReactNode}){return <div className="page-heading"><div><h2>{title}</h2><p>{sub}</p></div>{action}</div>}
function Progress({label,value,detail}:{label:string;value:number;detail:string}){return <div className="progress-wrap"><div><small>{label}</small><small>{detail}</small></div><div className="progress"><i style={{width:Math.max(0,Math.min(100,value))+'%'}}/></div></div>}
function CharacterSummary({game}:{game:SaveData}){return <div className="summary-row"><div className="avatar small">♙</div><div className="summary-main"><b>{game.character.name}</b><p>Level {game.character.level} {game.character.race} {game.character.className}</p><Progress label="Health" value={game.character.hp/game.character.maxHp*100} detail={game.character.hp+'/'+game.character.maxHp}/></div></div>}
function Activity({log}:{log:string[]}){return <div className="activity">{log.length?log.map((l,i)=><div key={i}><i/>{l}</div>):<p className="muted">No activity yet.</p>}</div>}
function Milestone({title,detail,progress}:{title:string;detail:string;progress:number}){return <div className="milestone"><div><b>{title}</b><p>{detail}</p><div className="progress"><i style={{width:progress+'%'}}/></div></div><strong>{Math.round(progress)}%</strong></div>}
function Empty({text}:{text:string}){return <div className="empty">{text}</div>}
