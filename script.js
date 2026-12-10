const Q=['PLAYER_TURN','RESOLVE_ACTION','ENEMY_TURN','VICTORY','DEFEAT','ESCAPED'];
const FINAL=['VICTORY','DEFEAT','ESCAPED'];
const SIGMA=['FIGHT','ITEM','SWITCH','RUN','ENEMY_FAINTED','CAPTURED','ESCAPED_OK','ACTION_DONE','ALL_FAINTED','ENEMY_DONE','RESTART'];
const T=Object.freeze({
 PLAYER_TURN:{FIGHT:'RESOLVE_ACTION',ITEM:'RESOLVE_ACTION',SWITCH:'RESOLVE_ACTION',RUN:'RESOLVE_ACTION'},
 RESOLVE_ACTION:{ENEMY_FAINTED:'VICTORY',CAPTURED:'VICTORY',ESCAPED_OK:'ESCAPED',ACTION_DONE:'ENEMY_TURN'},
 ENEMY_TURN:{ALL_FAINTED:'DEFEAT',ENEMY_DONE:'PLAYER_TURN'},
 VICTORY:{RESTART:'PLAYER_TURN'},DEFEAT:{RESTART:'PLAYER_TURN'},ESCAPED:{RESTART:'PLAYER_TURN'}
});
const $=id=>document.getElementById(id), sleep=ms=>new Promise(r=>setTimeout(r,ms));
let S, logs=[];
const BG="assets/images/Background.jpeg";
const IMG={Murad:"assets/images/Murad.png",Baim:"assets/images/Baim.png",Bigsan:"assets/images/Bigsan.png"};
$('se').src=IMG.Bigsan;document.querySelector('.field').style.backgroundImage='url('+BG+')';

function fresh(){return{state:'PLAYER_TURN',act:0,menu:'main',potion:2,ball:2,gone:false,
 party:[{n:'Murad',max:100,hp:100,mv:'Attack',d:22,e:'🦎'},{n:'Baim',max:85,hp:85,mv:'Attack',d:18,e:'🐦'}],
 en:{n:'Bigsan',max:120,hp:120,d:26},msg:'Bigsan muncul! Apa yang akan dilakukan Murad?'}}
function log(t,c){logs.push([t,c]);const L=$('log');L.innerHTML=logs.map(([t,c])=>`<div class="${c}">${t}</div>`).join('');L.scrollTop=L.scrollHeight}
function send(i){
 const nx=(T[S.state]||{})[i];
 if(!nx){log(`✖ Input ${i} ditolak di state ${S.state}`,'l-x');return false}
 log(`δ(${S.state}, ${i}) -&gt; ${nx}`,'l-d');S.state=nx;render();return true}
function say(t){S.msg=t;log(t,'l-b');render()}
const A=()=>S.party[S.act];
function flash(id){const e=$(id);e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')}
function cls(h,m){const p=h/m;return p>.5?'':p>.2?'m':'l'}
function render(){
 $('states').innerHTML=Q.map(q=>`<span class="chip ${FINAL.includes(q)?'final':''} ${q} ${S.state===q?'on':''}">${q}${FINAL.includes(q)?' ◎':''}</span>`).join('');
 const a=A(),e=S.en;
 $('pn').textContent=a.n;if($('sp').dataset.n!==a.n){$('sp').dataset.n=a.n;$('sp').src=IMG[a.n];$('sp').alt=a.n}
 $('pb').style.width=a.hp/a.max*100+'%';$('pb').className=cls(a.hp,a.max);$('pt').textContent=`${a.hp}/${a.max}`;
 $('eb').style.width=e.hp/e.max*100+'%';$('eb').className=cls(e.hp,e.max);$('et').textContent=`${e.hp}/${e.max}`;
 $('se').className='spr e'+(S.gone?' gone':e.hp<=0?' faint':'');
 $('sp').className='spr p'+(a.hp<=0?' faint':'');
 $('msg').textContent=S.msg;
 $('party').innerHTML=S.party.map((p,i)=>`<div class="mate ${i===S.act?'act':''}"><span><img class="th" src="${IMG[p.n]}" alt=""> ${p.n}${i===S.act?' (aktif)':p.hp<=0?' (pingsan)':' (cadangan)'}</span><div class="bar"><i class="${cls(p.hp,p.max)}" style="width:${p.hp/p.max*100}%"></i></div><span>${p.hp}/${p.max}</span></div>`).join('');
 $('bag').textContent=`Potion ×${S.potion}  ·  Poke Ball ×${S.ball}`;
 const my=S.state==='PLAYER_TURN',b=(a,t,c,off)=>`<button data-a="${a}" class="${c||''}" ${my&&!off?'':'disabled'}>${t}</button>`;
 let m='';
 if(S.menu==='main')m=b('menu-fight','Fight','fight')+b('menu-bag','Bag','bag')+b('menu-sw','Pokemon','mon')+b('run','Run','run');
 else if(S.menu==='fight')m=b('fight',`${a.mv} (-${a.d})`,'fight')+b('back','Kembali','back');
 else if(S.menu==='bag')m=b('potion',`Potion ×${S.potion}`,'bag',S.potion<1||a.hp>=a.max)+b('ball',`Poke Ball ×${S.ball}`,'bag',S.ball<1)+b('back','Kembali','back');
 else m=S.party.map((p,i)=>b('sw'+i,`${p.n} ${p.hp}/${p.max}`,'mon',i===S.act||p.hp<=0)).join('')+b('back','Kembali','back');
 $('menu').innerHTML=FINAL.includes(S.state)?'<div style="grid-column:1/-1;padding:8px">Pertarungan selesai. Tekan Restart.</div>':m;
 $('restart').disabled=!FINAL.includes(S.state);
 document.querySelectorAll('#tt tr[data-state]').forEach(tr=>tr.classList.toggle('active-state',tr.dataset.state===S.state));
}
function enemyHP(d){S.en.hp=Math.max(0,S.en.hp-d)}
async function act(input,fn){
 if(S.state!=='PLAYER_TURN')return;
 if(!send(input))return; S.menu='main'; render();
 const r=await fn(); await sleep(700); send(r);
 if(S.state==='ENEMY_TURN')await enemyTurn(); else finish();
}
async function enemyTurn(){
 await sleep(700);const a=A();
 say(`${S.en.n} menyerang ${a.n}! (-${S.en.d} HP)`);
 a.hp=Math.max(0,a.hp-S.en.d);flash('sp');render();await sleep(900);
 if(a.hp<=0){say(`${a.n} pingsan!`);await sleep(800);
  const nx=S.party.findIndex(p=>p.hp>0);
  if(nx<0){send('ALL_FAINTED');finish();return}
  S.act=nx;say(`Maju, ${A().n}!`);await sleep(600)}
 send('ENEMY_DONE');say(`Giliranmu! Apa yang akan dilakukan ${A().n}?`)}
function finish(){
 if(S.state==='VICTORY')say(S.gone?'Selamat! Bigsan berhasil ditangkap. VICTORY!':'Bigsan pingsan! VICTORY!');
 else if(S.state==='DEFEAT')say('Semua Pokemonmu pingsan... DEFEAT.');
 else if(S.state==='ESCAPED')say('Berhasil kabur dengan selamat. ESCAPED.')}
const doFight=()=>act('FIGHT',async()=>{const a=A();say(`${a.n} memakai ${a.mv}! (-${a.d} HP)`);enemyHP(a.d);flash('se');render();await sleep(700);
 if(S.en.hp<=0){say('Bigsan pingsan!');return'ENEMY_FAINTED'}return'ACTION_DONE'});
const doPotion=()=>act('ITEM',async()=>{S.potion--;const a=A(),h=Math.min(30,a.max-a.hp);a.hp+=h;say(`Potion dipakai pada ${a.n}. (+${h} HP)`);return'ACTION_DONE'});
const doBall=()=>act('ITEM',async()=>{S.ball--;const e=S.en,p=.15+.75*(1-e.hp/e.max);say(`Poke Ball dilempar! (peluang tangkap ${Math.round(p*100)}%)`);await sleep(900);
 if(Math.random()<p){S.gone=true;return'CAPTURED'}say('Bigsan lolos dari Poke Ball!');return'ACTION_DONE'});
const doSwitch=i=>act('SWITCH',async()=>{const old=A().n;S.act=i;say(`Kembali, ${old}! Maju, ${A().n}!`);return'ACTION_DONE'});
const doRun=()=>act('RUN',async()=>{say('Mencoba kabur...');await sleep(800);
 if(Math.random()<.5)return'ESCAPED_OK';say('Gagal kabur!');return'ACTION_DONE'});
$('menu').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled||S.state!=='PLAYER_TURN')return;
 const a=b.dataset.a;
 if(a.startsWith('menu-')){S.menu=a.slice(5);render()}
 else if(a==='back'){S.menu='main';render()}
 else if(a==='fight')doFight();else if(a==='potion')doPotion();else if(a==='ball')doBall();
 else if(a==='run')doRun();else if(a.startsWith('sw'))doSwitch(+a.slice(2))});
$('restart').onclick=()=>{if(!FINAL.includes(S.state))return;logs=[];const st=S.state;S=fresh();S.state=st;
 log(`δ(${st}, RESTART) -&gt; PLAYER_TURN`,'l-d');S.state='PLAYER_TURN';say('Liar Bigsan muncul! Apa yang akan dilakukan Murad?')};
const TT_ROWS=[
 ['PLAYER_TURN','PLAYER_TURN (q₀)','FIGHT','RESOLVE_ACTION','Pemain memilih menyerang musuh'],
 ['PLAYER_TURN','PLAYER_TURN (q₀)','ITEM','RESOLVE_ACTION','Pemain memakai Potion atau Poke Ball'],
 ['PLAYER_TURN','PLAYER_TURN (q₀)','SWITCH','RESOLVE_ACTION','Pemain mengganti Pokemon aktif'],
 ['PLAYER_TURN','PLAYER_TURN (q₀)','RUN','RESOLVE_ACTION','Pemain mencoba kabur dari pertarungan'],
 ['RESOLVE_ACTION','RESOLVE_ACTION','ENEMY_FAINTED','VICTORY','HP Bigsan turun hingga 0'],
 ['RESOLVE_ACTION','RESOLVE_ACTION','CAPTURED','VICTORY','Poke Ball berhasil menangkap Bigsan'],
 ['RESOLVE_ACTION','RESOLVE_ACTION','ESCAPED_OK','ESCAPED','Percobaan kabur (RUN) berhasil'],
 ['RESOLVE_ACTION','RESOLVE_ACTION','ACTION_DONE','ENEMY_TURN','Aksi selesai tetapi pertarungan belum berakhir (serangan gagal/lolos/kabur gagal/ganti/potion)'],
 ['ENEMY_TURN','ENEMY_TURN','ALL_FAINTED','DEFEAT','Semua Pokemon di tim pemain kehabisan HP'],
 ['ENEMY_TURN','ENEMY_TURN','ENEMY_DONE','PLAYER_TURN','Giliran serangan musuh selesai dan masih ada Pokemon yang siap bertarung'],
 ['VICTORY','VICTORY (final)','RESTART','PLAYER_TURN','Tombol Restart ditekan setelah menang (reset ke kondisi awal)'],
 ['DEFEAT','DEFEAT (final)','RESTART','PLAYER_TURN','Tombol Restart ditekan setelah kalah (reset ke kondisi awal)'],
 ['ESCAPED','ESCAPED (final)','RESTART','PLAYER_TURN','Tombol Restart ditekan setelah kabur (reset ke kondisi awal)']
];
$('tt').innerHTML='<table><tr><th>State (Q)</th><th>Simbol Input / Event</th><th>State Tujuan δ(q,σ)</th><th>Kondisi / Pemicu di Game</th></tr>'+TT_ROWS.map(([st,q,inp,nx,desc])=>`<tr data-state="${st}"><td>${q}</td><td>${inp}</td><td>${nx}</td><td>${desc}</td></tr>`).join('')+`</table><p style="font-size:11px">Σ = ${SIGMA.join(', ')}</p>`;
const bgm=$('bgm'),bgmSelect=$('bgm-select');bgm.volume=.4;let musicOn=true,started=false;
function syncMute(){$('mute').textContent=musicOn?'🔊 Musik: ON':'🔇 Musik: OFF';$('mute').setAttribute('aria-pressed',musicOn)}
function startMusic(){if(started||!musicOn)return;bgm.play().then(()=>{started=true}).catch(()=>{})}
if(bgmSelect){
 bgmSelect.addEventListener('change',()=>{
  bgm.pause();
  bgm.currentTime=0;
  bgm.src=encodeURI(bgmSelect.value);
  bgm.load();
  if(musicOn){
   const tryPlay=()=>bgm.play().then(()=>{started=true}).catch(()=>{});
   bgm.addEventListener('canplay',tryPlay,{once:true});
   tryPlay();
  }
 });
}
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,startMusic));
$('mute').onclick=()=>{musicOn=!musicOn;if(musicOn){bgm.play().then(()=>{started=true}).catch(()=>{})}else bgm.pause();syncMute()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)bgm.pause();else if(musicOn&&started)bgm.play().catch(()=>{})});
S=fresh();log('Initial state: PLAYER_TURN','l-b');log(S.msg,'l-b');render();
