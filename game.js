const $=s=>document.querySelector(s),app=$('#app'),md=$('#md');
const SF_URL='https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js';
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>sessionStorage.getItem('vcU')||'',uk=k=>uid()?k+':'+uid():k;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(uk(k)))||d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(uk(k),JSON.stringify(v))}catch{}};
const DEF={sound:1,music:0,anim:1,theme:'Maple',name:'Player 1',p2:'Player 2',min:10,inc:0,lvl:'Intermediate',col:'w',hints:1,history:1,lastAI:''};
const S=Object.assign({},DEF,load('vcS',{}));
let M=load('vcM',[]),G,g={id:0},cfg,timer,sf=null,thinking=0,skip=0,score=0,drag=null;
const THEMES={Maple:['#e6c795','#7a4a28'],Rosewood:['#efd3b0','#80392d'],Tournament:['#e9e3c6','#58713f']};
const LV={Beginner:[0,1,50],Intermediate:[5,5,300],Advanced:[12,10,900],Expert:[20,18,2500]};
const SF_HASH='723fda70117bfa8d5053a7bc4ae50cdc96dc9e3fd41b57627e4dfa0a0025957a';
const FN='Daniel,Oliver,Ethan,Lucas,Noah,James,Henry,Liam,Sophia,Emma,Charlotte,Amelia,Olivia,Priya,Arjun,Mia'.split(','),LN='Carter,Bennett,Brooks,Walker,Mitchell,Parker,Cooper,Foster,Morgan,Anderson,Collins,Hayes,Turner,Sharma,Reed,Price'.split(',');
const IC={crown:'M3 19h18v3H3zM2 6l5.5 4L12 2l4.5 8L22 6l-2 11H4z',bars:'M4 11h4v10H4zM10 3h4v18h-4zM16 8h4v13h-4z',gear:'M10 2h4l.5 3 2 1 2.7-1.500 2 3.500-2.500 2v2l2.500 2-2 3.500-2.700-1.500-2 1-.5 3h-4l-.5-3-2-1-2.700 1.500-2-3.500 2.500-2v-2L2.800 8l2-3.500L7.500 6l2-1zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',door:'M4 3h10v6h-2V5H6v14h6v-4h2v6H4zM16 7l6 5-6 5v-4H9v-2h7z',user:'M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM3 21c0-5 4-7 9-7s9 2 9 7z',users:'M8 5a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zM17 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM1 20c0-4 3-6 7-6s7 2 7 6zM16 14c4-1 7 1 7 6h-6c0-2 0-4-1-6z',robot:'M11 2h2v4h5a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3h5zM8.500 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM15.500 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 16v2h8v-2z',puzzle:'M9 5a2.500 2.500 0 0 1 5 0h5v5a2.500 2.500 0 0 1 0 5v6h-6a2.500 2.500 0 0 0-5 0H3v-6a2.500 2.500 0 0 0 0-5V5z',cap:'M12 3 1 9l11 6 9-4.900V17h2V9zM5 13v4c3 4 11 4 14 0v-4l-7 4z',home:'M12 3 2 12h3v9h5v-6h4v6h5v-9h3z',swords:'M3 3h4l12 12-4 4L3 7zM21 3v4l-5 5-4-4 5-5zM8 12l4 4-2 2-1-1-3 4-3-3 4-3-1-1z',bulb:'M12 2a7 7 0 0 1 4 12.700V17H8v-2.300A7 7 0 0 1 12 2zM8 19h8v2H8z',star:'m12 2 3 6.500 7 .8-5.200 4.800 1.500 7-6.300-3.600L5.700 21l1.500-7L2 9.300l7-.8z',flag:'M4 2h2v20H4zM7 3h13l-3 5 3 5H7z',trophy:'M7 3h10v2h4c0 4-2 6-5 7l-3 2v4h3v3H8v-3h3v-4l-3-2C5 11 3 9 3 5h4z'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24"><path fill-rule="evenodd" d="${IC[n]}"/></svg>`;
const TIPS=['Control the centre early.','Castle before you attack.','Develop knights and bishops first.','Rooks belong on open files.','Before moving, check what your opponent threatens.'];
let nextAI='';const rnd=a=>a[Math.random()*a.length|0];
function newAI(){let n;do n=rnd(FN)+' '+rnd(LN);while(n==S.lastAI);S.lastAI=n;save('vcS',S);return n}
function clean(){for(const k in DEF)if(typeof S[k]!=typeof DEF[k])S[k]=DEF[k];
S.lvl={Easy:'Beginner',Medium:'Intermediate',Hard:'Advanced'}[S.lvl]||S.lvl;
if(!Object.hasOwn(LV,S.lvl))S.lvl=DEF.lvl;if(!Object.hasOwn(THEMES,S.theme))S.theme=DEF.theme;
if(!['w','b','r'].includes(S.col))S.col='w';S.name=S.name.slice(0,16);S.p2=S.p2.slice(0,16);
if(!(S.min>=0&&S.min<=30))S.min=10;if(!(S.inc>=0&&S.inc<=10))S.inc=0;
M=(Array.isArray(M)?M:[]).filter(m=>m&&['w','b','d'].includes(m.r)&&['d','w','b','why'].every(k=>typeof m[k]=='string')&&Array.isArray(m.h)&&m.h.every(x=>typeof x=='string')&&Number.isInteger(m.n)&&Number.isFinite(m.s))}
clean();
const theme=()=>{const t=THEMES[S.theme]||THEMES.Maple,r=document.documentElement.style;r.setProperty('--l',t[0]);r.setProperty('--d',t[1])};
const other=c=>c=='w'?'b':'w',colName=c=>c=='w'?'White':'Black';
const ico=k=>`<svg class="${k[0]}" viewBox="0 0 40 40"><use href="#${k}"/></svg>`;
const sleep=t=>new Promise(r=>setTimeout(r,t));
const clock=s=>{s=Math.ceil(s);return(s/60|0)+':'+String(s%60).padStart(2,'0')};
const fmt=t=>!g.min?'∞':t<10000?(Math.max(0,t)/1000).toFixed(1):clock(t/1000);

let AC,note=0;
function tone(f,d,v,at=0){if(!AC)return;const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime+at;o.type='triangle';o.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(AC.destination);o.start(t);o.stop(t+d)}
const SND={click:[520],move:[180],cap:[140,90],check:[660,880],win:[523,659,784,1047],draw:[440,349]};
const snd=k=>{if(S.sound)SND[k].forEach((f,i)=>tone(f,k=='win'?.7:.12,.2,i*.11))};
addEventListener('pointerdown',()=>{try{AC=AC||new AudioContext;AC.resume()}catch{}},true);
setInterval(()=>{if(S.music&&!document.hidden)tone([220,277,330,415,330,277][note++%6],2.2,.035)},900);

const btn=(t,a,v='',c='')=>`<button class="${c}" data-a="${a}" data-v="${v}">${t}</button>`;
const page=h=>{app.innerHTML=`<div class="scr">${h}</div>`};
const chips=(k,l)=>'<div>'+l.map(([v,t])=>btn(t,'set',k+':'+v,S[k]==v?'on':'')).join('')+'</div>';
const field=(t,h)=>`<h3>${t}</h3>${h}`;
const modal=h=>{md.innerHTML=h?`<div class="modal"><div class="panel">${h}</div></div>`:''};
const ask=(q,b)=>modal(`<p>${q}</p>${b}`);
const OK=btn('OK','close');
const timeUI=()=>field('Minutes per player',chips('min',[1,3,5,10,15,30].map(n=>[n,n]).concat([[0,'Unlimited']])))+field('Increment (seconds)',chips('inc',[0,1,2,3,5,10].map(n=>[n,n?'+'+n:'None'])));

const A={
set(b){const[k,v]=b.dataset.v.split(':');S[k]=isNaN(v)?v:+v;save('vcS',S);for(const x of b.parentNode.children)x.classList.toggle('on',x==b);theme()},
close(){modal('');if(g.on)render()},
home(){stop();const n=S.name,mine=M.filter(m=>m.h.includes(n)),t=mine.length,w=mine.filter(m=>m[m.r]==n).length,m=M[M.length-1],me=m&&m.h.includes(n);
const nav=(a,i,l,c='')=>`<button class="${c}" data-a="${a}">${ic(i)}<span>${l}</span></button>`,card=(a,i,h,d)=>`<button class="gc" ${a?`data-a="${a}"`:'disabled'}>${ic(i)}<b>${h}</b><span>${d}</span></button>`,pc=(k,c)=>ico(k).replace('class="','class="'+c+' ');
app.innerHTML=`<div class="lob${S.anim?'':' still'}"><div class="sc"><i></i></div>
<header class="lh"><div class="sd"><button class="pf gd" data-a="account"><em>${ico('wn')}</em><div><b>${esc(n)}</b><span>Level ${1+(w/3|0)}</span><u><s style="width:${w%3*100/3}%"></s></u><span>${w%3*100} / 300 XP</span></div></button><div class="wing">${pc('wn','p1')}${pc('wk','big')}</div></div>
<div class="mid"><div class="logo">${ic('crown')}<h1>VAYCHESS</h1><p>SPEED BEYOND LIMITS</p></div><h2>WELCOME, CHALLENGER!</h2><p>Your next chess battle awaits.</p><div class="pw"><button class="main pn" data-a="play">PLAY NOW</button></div></div><div class="sd r"><nav class="tn">${nav('stats','bars','Statistics')}${nav('settings','gear','Settings')}${uid()?nav('logout','door','Logout'):nav('account','door','Sign in')}</nav><div class="wing">${pc('bk','big')}${pc('bn','p4')}</div></div></header>
<section class="gcs">${card('puzzles','puzzle','Chess Puzzles','50 offline tactics to solve.')}${card('help','cap','Learn Chess','Ten lessons, from first move to endgame.')}</section>
<section class="dps"><div class="dp gd"><h3>${ic('crown')}Your Stats<button data-a="stats">View all →</button></h3><div class="st3"><div>${ic('trophy')}<b>${w}</b>Wins</div><div>${ico('wp')}<b>${t}</b>Games</div><div>${ic('star')}<b>${t?Math.round(w*100/t):0}%</b>Win rate</div></div></div>
<div class="dp gd"><h3>${ic('bulb')}Daily Chess Tip</h3><p>${TIPS[new Date().getDate()%TIPS.length]}</p></div>
<div class="dp gd"><h3>${ic('flag')}Last Match</h3>${m?`<p><b>${m.r=='d'?'Draw':me?(m[m.r]==n?'Victory':'Defeat'):esc(m[m.r])+' won'}</b> ${esc(me?'vs '+(m.w==n?m.b:m.w):m.w+' vs '+m.b)}<br>${esc(m.why.toLowerCase())}, ${m.n} moves, ${esc(m.d)}</p>`:'<p>NO MATCHES YET!</p>'}</div></section>
<div class="menu"></div><nav class="bn gd">${nav('home','home','Home','on')}${nav('play','swords','Play')}${nav('stats','bars','Stats')}${nav('account','user','Profile')}</nav></div>`},
play(){stop();const card=(a,i,t,d)=>`<button class="card" data-a="${a}"><i>${i}</i><b>${t}</b><span>${d}</span></button>`;page(`<h2>Choose your game</h2><div class="cards">${card('bot',ico('bn'),'PLAY WITH BOT','Face a Stockfish AI, from Beginner to Expert.')}${card('friend',ico('wk')+ico('bk'),'PLAY WITH FRIEND','Two players take turns on this device.')}</div>${btn('BACK','home')}`)},
bot(){nextAI=newAI();page(`<h2>Play with bot</h2><div class="panel"><p>Your AI opponent: <b>${nextAI}</b></p>${sf?'':'<p>Stockfish did not load, so bot games are unavailable. Check your connection and reload.</p>'}<input id="n1" maxlength="16" aria-label="Your name" value="${esc(S.name)}">${field('Difficulty',chips('lvl',Object.keys(LV).map(k=>[k,k])))}${field('Your colour',chips('col',[['w','White'],['b','Black'],['r','Random']]))}${timeUI()}<hr>${btn('START GAME','startBot','','main')}${btn('BACK','play')}</div>`)},
friend(){const sel=(id,o)=>`<select id="${id}">${o.map(v=>`<option value="${v}">${{w:'White',b:'Black',r:'Random'}[v]}</option>`).join('')}</select>`;
page(`<h2>Play with friend</h2><div class="panel"><p>Local two-player: share this device and take turns. This is not online multiplayer.</p><div><input id="n1" maxlength="16" aria-label="Player 1 name" value="${esc(S.name)}">${sel('c1',['w','b','r'])}</div><div><input id="n2" maxlength="16" aria-label="Player 2 name" value="${esc(S.p2)}">${sel('c2',['b','w','r'])}</div>${timeUI()}<hr>${btn('START GAME','startFriend','','main')}${btn('BACK','play')}</div>`)},
startBot(){if(!sf)return ask('Stockfish is not loaded. Reload with an internet connection, or play with a friend.',OK);S.name=$('#n1').value.trim()||'Player 1';save('vcS',S);cfg={bot:1,n1:S.name,col:S.col};start()},
startFriend(){const n1=$('#n1').value.trim()||'Player 1';let n2=$('#n2').value.trim()||'Player 2';if(n2==n1)n2+=' (2)';S.name=n1;S.p2=n2;save('vcS',S);cfg={bot:0,n1,n2,col:$('#c1').value};start()},
stats(){const card=n=>{let t=0,w=0,d=0,run=0,best=0,mate=0,to=0,rs=0,mv=0,sec=0;
for(const m of M){if(!m.h.includes(n))continue;t++;mv+=m.n;sec+=m.s;if(m.r=='d'){d++;run=0}else if(m[m.r]==n){w++;best=Math.max(best,++run);mate+=m.why=='CHECKMATE';to+=m.why=='TIMEOUT'}else{run=0;rs+=m.why=='RESIGNATION'}}
const rows={'Level (one per 3 wins)':1+(w/3|0),'Matches':t,'Against AI':M.filter(m=>m.h.length==1&&m.h[0]==n).length,'Wins / losses / draws':`${w} / ${t-w-d} / ${d}`,'Win rate':(t?Math.round(w*100/t):0)+'%','Best winning streak':best,'Checkmates delivered':mate,'Timeout wins':to,'Resignations':rs,'Total moves':mv,'Average game':clock(t?sec/t:0)};
return`<div class="panel"><h3>${esc(n)}</h3><table>${Object.entries(rows).map(([k,v])=>`<tr><td>${k}<td>${v}`).join('')}</table></div>`};
page(`<h2>Profile and statistics</h2>${[...new Set([S.name,...M.flatMap(m=>m.h)])].map(card).join('')}<div class="panel"><h3>Match history</h3>${M.slice(-15).reverse().map(m=>`<p>${esc(m.d)}: ${esc(m.w)} vs ${esc(m.b)}. ${m.r=='d'?'Draw':esc(m[m.r])+' won'} (${esc(m.why.toLowerCase())}, ${m.n} moves)</p>`).join('')||'<p>No matches yet. Finish a game to see it here.</p>'}</div>${btn('BACK','home')}`)},
settings(){const on=[[1,'On'],[0,'Off']];page(`<h2>Settings</h2><div class="panel">${field('Sound effects',chips('sound',on))}${field('Background music',chips('music',on))}${field('Piece animation',chips('anim',on))}${field('Legal-move hints',chips('hints',on))}${field('Move history',chips('history',on))}${field('Board wood',chips('theme',Object.keys(THEMES).map(k=>[k,k])))}<hr>${btn('RESET STATISTICS','reset')}${btn('BACK','home')}</div>`)},
reset(){ask('Erase all statistics and match history? This cannot be undone.',btn('ERASE','wipe')+btn('CANCEL','close'))},
wipe(){M=[];save('vcM',M);modal('')},
again(){start()},
mute(b){S.sound=S.sound?0:1;save('vcS',S);b.textContent=S.sound?'SOUND ON':'SOUND OFF'},
pgn(){G.setHeader('White',g.names.w);G.setHeader('Black',g.names.b);ask('Select and copy your PGN',`<textarea readonly rows="8" style="width:100%">${esc(G.pgn())}</textarea>${btn('CLOSE','close')}`)},
flip(){g.flip=!g.flip;layout();render()},
quit(b){const v=b.dataset.v;if(!g.over)ask('Abandon this game? It will not be recorded.',btn('ABANDON',v)+btn('KEEP PLAYING','close'));else A[v]()},
undo(){if(g.over||g.bot||!G.history().length)return;tick();if(g.over)return;G.undo();if(g.min)g.t[G.turn()]-=g.inc*1000;g.sel=null;render()},
resign(){if(g.over)return;const c=g.bot?other(g.bot):G.turn();ask(`${esc(g.names[c])}, do you resign?`,btn('RESIGN','yes',c)+btn('CANCEL','close'))},
yes(b){modal('');end(other(b.dataset.v),'RESIGNATION')},
draw(){if(g.over)return;if(!g.bot)return ask(`${esc(g.names[G.turn()])} offers a draw. ${esc(g.names[other(G.turn())])}, do you accept?`,btn('ACCEPT','agree')+btn('DECLINE','close'));if(G.history().length>39&&score<=20)A.agree();else ask('Stockfish declines the draw.',OK)},
agree(){modal('');end('d','AGREEMENT')},
promo(b){modal('');doMove(...g.pend,b.dataset.v)}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){snd('click');A[b.dataset.a](b)}});
app.addEventListener('change',e=>{const i=e.target.id;if(i=='c1'||i=='c2')$(i=='c1'?'#c2':'#c1').value={w:'b',b:'w',r:'r'}[e.target.value]});

const stopBot=()=>{if(thinking){sf.postMessage('stop');skip++;thinking=0}};
function stop(){clearInterval(timer);stopBot();if(drag)drag.el.remove();drag=null;g={id:g.id+1,over:1};modal('')}
function start(){stop();G=new Chess();const c=cfg.col=='r'?(Math.random()<.5?'w':'b'):cfg.col,ms=S.min*60000;
g={id:g.id+1,on:1,bot:cfg.bot?other(c):null,lvl:S.lvl,names:{[c]:cfg.n1,[other(c)]:cfg.bot?(nextAI||newAI())+' (AI)':cfg.n2},humans:cfg.bot?[cfg.n1]:[cfg.n1,cfg.n2],flip:c=='b',min:S.min,inc:S.inc,t:{w:ms,b:ms},last:performance.now(),began:Date.now()};
nextAI='';score=0;if(g.bot)sf.postMessage('ucinewgame');
app.innerHTML=`<div id="game"><div class="col"><h2 style="text-align:center">VAYCHESS</h2><div id="top"></div><div id="bd"></div><div id="low"></div></div><div class="panel side"><p id="st" aria-live="polite"></p>${g.bot?'':btn('UNDO','undo')}${btn('OFFER DRAW','draw')}${btn('RESIGN','resign')}${btn('FLIP BOARD','flip')}${btn('NEW GAME','quit','play')}${btn('LOBBY','quit','home')}${btn('RESTART','quit','again')}${btn(S.sound?'SOUND ON':'SOUND OFF','mute')}${btn('PGN','pgn')}<div id="hist"></div></div></div>`;
$('#bd').onpointerdown=down;layout();render();timer=setInterval(tick,100);botTurn()}
function layout(){const bd=$('#bd');bd.innerHTML='';for(let i=0;i<64;i++){let r=i>>3,f=i&7;if(g.flip){r=7-r;f=7-f}const d=document.createElement('div');d.dataset.s='abcdefgh'[f]+(8-r);d.dataset.dk=(r+f)%2;bd.append(d)}}
// The board is always redrawn from chess.js, so it cannot drift from the game state.
function render(){const h=G.history({verbose:true}),last=h[h.length-1],legal=g.sel&&S.hints?G.moves({square:g.sel,verbose:true}):[],chk=G.inCheck();
[...$('#bd').children].forEach((d,i)=>{const s=d.dataset.s,p=G.get(s),mv=legal.find(m=>m.to==s);
d.className='sq'+(+d.dataset.dk?' dk':'')+(last&&(s==last.from||s==last.to)?' last':'')+(g.sel==s?' sel':'')+(mv?' mv'+(mv.captured?' cap':''):'')+(chk&&p&&p.type=='k'&&p.color==G.turn()?' chk':'');
d.innerHTML=(p?ico(p.color+p.type):'')+(i%8==0?`<b class="r">${s[1]}</b>`:'')+(i>55?`<b class="f">${s[0]}</b>`:'')});
const bar=c=>`<div class="pl ${!g.over&&G.turn()==c?'act':''}"><div>${ico(c+(c==g.bot?'n':'k'))} <b>${esc(g.names[c])}</b> (${colName(c)})${c==g.bot?', '+g.lvl:''}<br>${h.filter(m=>m.captured&&m.color==c).map(m=>ico(other(c)+m.captured)).join('')}</div><div class="clk" id="k${c}">${fmt(g.t[c])}</div></div>`;
const low=g.flip?'b':'w';$('#top').innerHTML=bar(other(low));$('#low').innerHTML=bar(low);
const wait=!g.over&&G.turn()==g.bot;$('#st').className=wait?'think':'';$('#hist').style.display=S.history?'':'none';
$('#st').textContent=g.over||(wait?`OPPONENT IS THINKING: ${g.names[g.bot]}`:`Move ${G.moveNumber()}: ${colName(G.turn())} to move${chk?' (check)':''}`);
$('#hist').innerHTML=G.history().map((m,i)=>(i%2?'':`<span>${i/2+1}.</span>`)+`<span>${m}</span>`).join('');$('#hist').scrollTop=1e6}
function tick(){if(g.over)return;const n=performance.now(),c=G.turn();if(g.min)g.t[c]-=n-g.last;g.last=n;
if(g.min&&g.t[c]<=0){g.t[c]=0;if(cantMate(other(c)))end('d','TIMEOUT VS INSUFFICIENT MATERIAL');else end(other(c),'TIMEOUT')}else{const k=$('#k'+c);if(k)k.textContent=fmt(g.t[c])}}
// True when side c has no possible mate, even with the opponent's help.
function cantMate(c){const mine=[],theirs=[],shades=new Set;G.board().forEach((r,i)=>r.forEach((p,j)=>{if(!p||p.type=='k')return;(p.color==c?mine:theirs).push(p.type);if(p.type=='b')shades.add((i+j)%2)}));
if(mine.some(t=>'prq'.includes(t)))return false;
if(mine.includes('n'))return mine.length==1&&!theirs.some(t=>t!='q');
if(mine.length)return shades.size==1&&!theirs.some(t=>t=='p'||t=='n');
return true}
function doMove(from,to,promotion){if(g.over)return;tick();if(g.over)return;const c=G.turn();let m;try{m=G.move({from,to,promotion})}catch{return}
if(g.min)g.t[c]+=g.inc*1000;g.sel=null;render();animate(m);snd(G.inCheck()?'check':m.captured?'cap':'move');
if(G.isCheckmate())end(c,'CHECKMATE');else if(G.isStalemate())end('d','STALEMATE');else if(G.isInsufficientMaterial())end('d','INSUFFICIENT MATERIAL');else if(G.isThreefoldRepetition())end('d','REPETITION');else if(G.isDrawByFiftyMoves())end('d','FIFTY-MOVE RULE');else botTurn()}
function animate(m){if(!S.anim)return;const go=(a,b)=>{const x=$(`[data-s=${a}]`),y=$(`[data-s=${b}]`),p=y.querySelector('svg');if(p)p.animate([{transform:`translate(${x.offsetLeft-y.offsetLeft}px,${x.offsetTop-y.offsetTop}px)`},{transform:'none'}],{duration:180,easing:'ease-out'})};
go(m.from,m.to);const r=m.to[1];if(m.flags.includes('k'))go('h'+r,'f'+r);if(m.flags.includes('q'))go('a'+r,'d'+r)}
function end(r,why){if(g.over)return;g.over=r=='d'?'DRAW BY '+why:`${why}: ${colName(r).toUpperCase()} WINS`;clearInterval(timer);stopBot();g.sel=null;
const h=G.history({verbose:true}),n=Math.ceil(h.length/2),s=Math.round((Date.now()-g.began)/1000),taken=h.filter(m=>m.captured);
M.push({d:new Date().toLocaleDateString(),w:g.names.w,b:g.names.b,h:g.humans,r,why,n,s});save('vcM',M);render();snd(r=='d'?'draw':'win');
modal(`<h2 class="glow">${r=='d'?'DRAW':g.bot?(r==g.bot?'YOU LOST':'YOU WON'):colName(r).toUpperCase()+' WINS'}</h2><p>${g.over}</p><p>${r=='d'?'Match drawn':esc(g.names[r])+' wins'}</p><p>${esc(g.names.w)} (White) vs ${esc(g.names.b)} (Black)<br>${n} moves, ${clock(s)}, ${taken.length} captures, ${h.filter(m=>/[+#]/.test(m.san)).length} checks</p><div class="mini">${taken.map(m=>ico(other(m.color)+m.captured)).join('')}</div>${btn('PLAY AGAIN','again','','main')}${btn('RETURN TO LOBBY','home')}${btn('VIEW GAME HISTORY','close')}`)}

function pause(){const l=G.moves(),base={Beginner:600,Intermediate:1100,Advanced:1600,Expert:2100}[g.lvl];
const t=l.length<4?500:base*(.6+Math.random()*.9)+l.length*15+(G.inCheck()||l.some(m=>m.includes('x'))?700:0);return g.min?Math.min(t,g.t[g.bot]/30):t}
function botTurn(){const id=g.id;if(!g.bot||g.over||G.turn()!=g.bot)return;g.due=performance.now()+pause();setTimeout(()=>{if(id!=g.id||g.over||thinking)return;const[skill,depth,ms]=LV[g.lvl];
sf.postMessage('setoption name Skill Level value '+skill);sf.postMessage('position startpos moves '+G.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||'')).join(' '));
sf.postMessage(`go depth ${depth} movetime ${g.min?Math.max(20,Math.min(ms,g.t[g.bot]/25)|0):ms}`);thinking=1},50)}
function onSF(e){const s=String(e.data),v=s.match(/score (cp|mate) (-?\d+)/);if(v&&!skip)score=v[1]=='cp'?+v[2]:v[2]*1e5;
if(!s.startsWith('bestmove'))return;if(skip){skip--;return}thinking=0;const id=g.id,u=s.split(' ')[1];
setTimeout(()=>{if(id==g.id&&!g.over&&G.turn()==g.bot)doMove(u.slice(0,2),u.slice(2,4),u[4])},Math.max(0,g.due-performance.now()))}

const canMove=()=>!g.over&&G.turn()!=g.bot;
function tryMove(from,to){const m=G.moves({square:from,verbose:true}).find(m=>m.to==to);if(!m)return false;
if(m.promotion){g.pend=[from,to];ask('Promote your pawn to',['q','r','b','n'].map(t=>btn(ico(G.turn()+t),'promo',t)).join('')+btn('CANCEL','close'))}else doMove(from,to);return true}
function down(e){const s=e.target.closest('.sq')?.dataset.s;if(!s||e.button||!canMove())return;if(g.sel&&g.sel!=s&&tryMove(g.sel,s))return;
const p=G.get(s);g.sel=p&&p.color==G.turn()?s:null;render();if(!g.sel)return;
const src=$(`[data-s=${s}] svg`),el=src.cloneNode(true),w=src.getBoundingClientRect().width;el.style.cssText=`position:fixed;left:0;top:0;width:${w}px;height:${w}px;pointer-events:none;z-index:7;display:none`;document.body.append(el);drag={s,el,w,x:e.clientX,y:e.clientY}}
addEventListener('pointermove',e=>{if(!drag||!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.moved=1;drag.el.style.display='';drag.el.style.transform=`translate(${e.clientX-drag.w/2}px,${e.clientY-drag.w/2}px)`;const o=$(`[data-s=${drag.s}] svg`);if(o)o.style.opacity=.3});
function drop(e){if(!drag)return;const{s,el,moved}=drag;drag=null;el.remove();if(!moved||!g.on)return;const t=e&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.sq')?.dataset.s;if(!t||t==s||!canMove()||!tryMove(s,t))render()}
addEventListener('pointerup',drop);addEventListener('pointercancel',()=>drop());

async function engine(progress){const ac=new AbortController,to=setTimeout(()=>ac.abort(),25000);
const res=await fetch(SF_URL,{signal:ac.signal});if(!res.ok)throw 0;const rd=res.body.getReader(),parts=[];let got=0,x;
while(!(x=await rd.read()).done){parts.push(x.value);got+=x.value.length;progress(Math.min(95,got/15799))}clearTimeout(to);
const blob=new Blob(parts,{type:'text/javascript'});
if(crypto.subtle&&[...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')!=SF_HASH)throw 0;
const w=new Worker(URL.createObjectURL(blob));
await new Promise((ok,no)=>{setTimeout(no,15000);w.onerror=no;w.onmessage=e=>String(e.data).includes('uciok')&&ok();w.postMessage('uci')});
w.onmessage=onSF;return w}
(async()=>{theme();app.innerHTML='<div class="scr intro"><h1>VAYNEX</h1><p>SPEED BEYOND LIMITS</p></div>';await sleep(3300);
page(`<h1>VAYCHESS</h1><div class="row">${['wr','wn','wb','wq','wk','bk','bq','bb','bn','br'].map(ico).join('')}</div><div class="bar"><i></i></div><p id="pc">Loading the chess engine: 0%</p><p>VAYNEX</p>`);
const progress=p=>{$('.bar i').style.width=p+'%';$('#pc').textContent=`Loading the chess engine: ${p|0}%`};
try{sf=await engine(progress)}catch{sf=null}
progress(100);await sleep(500);A.home()})();
