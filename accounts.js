'use strict';
// VAYCHESS local accounts and privacy. Loaded after the game script.
(()=>{
const NV=1,ITER=600000; // raise NV when the notice or terms change
const readA=()=>{const o=JSON.parse(localStorage.getItem('vcA')||'{}');if(!o||typeof o!='object'||Array.isArray(o))throw Error();return o};
const find=id=>{const a=readA();return Object.hasOwn(a,id)?a[id]:null};
const consented=()=>{try{return JSON.parse(localStorage.getItem('vcC')).v===NV}catch{return false}};
const consent=()=>{try{localStorage.setItem('vcC',JSON.stringify({v:NV,t:new Date().toISOString()}))}catch{}app.inert=false;modal('')};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const derive=async(pw,salt,iter)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(salt.match(/../g),x=>parseInt(x,16)),iterations:iter},k,256))};
const same=(a,b)=>{let d=a.length^b.length;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return!d};
const name=()=>{try{return find(uid())?.n}catch{return null}};
const use=id=>{id?sessionStorage.setItem('vcU',id):sessionStorage.removeItem('vcU');
Object.assign(S,DEF,id?{name:name()}:{},load('vcS',{}));M=load('vcM',[]);clean();if(id)save('vcS',S);theme();A.home()};

const gate=()=>{app.inert=true;modal(`<h2>Before you play</h2><p>VAYCHESS saves your profile and games in this browser. It loads fonts from Google and the chess engine from jsDelivr, which can see your IP address.</p>${btn('ACCEPT AND CONTINUE','accept','account','main')}${btn('ACCEPT AND PLAY AS GUEST','accept','guest')}${btn('PRIVACY AND TERMS','legal')}`)};
const home=A.home;
A.home=()=>{if(uid()&&!name())return use('');home();const n=name();
$('.menu').insertAdjacentHTML('beforeend',btn(n?'ACCOUNT: '+esc(n):'SIGN IN OR CREATE ACCOUNT','account')+btn('PRIVACY AND TERMS','legal'));
if(!consented())gate()};

const tools=()=>btn(uid()?'EXPORT MY DATA':'EXPORT GUEST DATA','exp')+btn('DELETE ALL VAYCHESS DATA','nuke')+btn('BACK','home');
const field2=(id,label,type,auto)=>`<p><label>${label}<br><input id="${id}" type="${type}" maxlength="${type=='text'?16:128}" autocomplete="${auto}"></label></p>`;
const form=isNew=>{page(`<h2>${isNew?'Create account':'Sign in'}</h2><div class="panel">${field2('un','Username','text','username')}${field2('pw','Password','password',isNew?'new-password':'current-password')}${isNew?field2('pw2','Confirm password','password','new-password')+'<p><label><input type="checkbox" id="ok"> I accept the Terms and Privacy Notice</label></p><p>There is no password recovery. Keep your password safe.</p>':''}<p id="msg" role="alert"></p>${isNew?btn('CREATE ACCOUNT','signup','','main')+btn('I HAVE AN ACCOUNT','account'):btn('SIGN IN','signin','','main')+btn('CREATE ACCOUNT','create')}<hr>${tools()}</div>`)};
const say=t=>{const m=$('#msg');if(m)m.textContent=t};
let busy=0;
const submit=async isNew=>{if(busy)return;const n=$('#un').value.trim(),p=$('#pw').value,id=n.toLowerCase(),p2=isNew&&$('#pw2').value,ok=isNew&&$('#ok').checked;
if(!/^[a-z]\w{2,15}$/i.test(n))return say('Username: 3 to 16 letters, numbers or _, starting with a letter.');
if(isNew&&p.length<8)return say('Use at least 8 characters for the password.');
if(isNew&&p!==p2)return say('The passwords do not match.');
if(isNew&&!ok)return say('Accept the Terms and Privacy Notice to continue.');
if(!crypto.subtle)return say('Secure sign-in needs HTTPS, localhost or a local file.');
document.querySelectorAll('input[type=password]').forEach(i=>i.value='');busy=1;say('Checking…');
try{const r=find(id);
if(isNew){if(r)return say('That username is already used on this browser.');
const salt=hex(crypto.getRandomValues(new Uint8Array(16))),hash=await derive(p,salt,ITER),a=readA();
if(Object.hasOwn(a,id))return say('That username is already used on this browser.');
a[id]={n,salt,hash,iter:ITER,created:new Date().toISOString()};localStorage.setItem('vcA',JSON.stringify(a));consent()}
else{const h=await derive(p,r?r.salt:'00'.repeat(16),r?r.iter:ITER);if(!r||!same(h,r.hash))return say('Wrong username or password.')}
use(id)}catch{say('Account storage is damaged, full or blocked. Nothing was changed.')}finally{busy=0}};

const LEGAL=`<h3>Privacy notice</h3><p>Stored only in this browser: username, a random salt and password hash (never the password), player names, settings, match history, puzzle and lesson progress, and when you accepted this notice. VAYCHESS does not send these to any server.</p><p>Network requests go to Google Fonts (font) and jsDelivr (Stockfish engine). Both can see your IP address and request details. No camera, microphone, contacts or location are used.</p><p>Clearing browser data erases everything. Nothing syncs between devices. Export or delete your data from the account screen.</p><p>Local accounts separate players but are not server-grade security: anyone with access to this browser's developer tools or files can read or change stored data.</p><p>The game has animations. You can turn off piece animation in Settings; your device's reduced-motion setting stops screen effects.</p>
<h3>Terms</h3><p>VAYCHESS by VAYNEX is provided as is, without warranties, and with liability limited, as far as the law allows. Play responsibly and do not use it to harm others. You are responsible for your password and copies of your data. Accounts and games can be lost. Third-party code, artwork and fonts keep their own licences. If these terms change, you will be asked to accept again.</p><p>Owner and contact: [YOUR NAME AND EMAIL]. Governing law: [JURISDICTION].</p>`;

Object.assign(A,{
accept(b){const v=b.dataset.v;consent();if(v=='account')A.account()},
legal(){app.inert=true;modal(`<div class="left">${LEGAL}</div>${btn('BACK','unlegal')}`)},
unlegal(){app.inert=false;consented()?modal(''):gate()},
account(){const n=name();if(!n)return form(false);page(`<h2>${esc(n)}</h2><div class="panel"><p>Signed in. Settings and match history are saved to this account.</p>${btn('PROFILE AND STATISTICS','stats','','main')}${btn('LOG OUT','logout')}${btn('DELETE ACCOUNT','del')}<hr>${tools()}</div>`)},
create(){form(true)},
signin(){submit(false)},
signup(){submit(true)},
logout(){use('')},
exp(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'VAYCHESS',version:1,player:name()||'Guest',settings:S,matches:M,learning:load('vcP',{})},null,2)],{type:'application/json'}));a.download='vaychess-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},
del(){ask(`Delete the account ${esc(name())}? Its sign-in, settings and match history will be erased. Export first if you want a copy.`,btn('EXPORT MY DATA','exp')+btn('DELETE FOREVER','delYes')+btn('CANCEL','close'))},
delYes(){const id=uid();try{const a=readA();delete a[id];localStorage.setItem('vcA',JSON.stringify(a));localStorage.removeItem('vcS:'+id);localStorage.removeItem('vcM:'+id);localStorage.removeItem('vcP:'+id)}catch{return ask('Could not delete the account.',OK)}use('')},
nuke(){ask('Erase every VAYCHESS account, setting and match on this browser? This cannot be undone.',btn('ERASE EVERYTHING','nukeYes')+btn('CANCEL','close'))},
nukeYes(){Object.keys(localStorage).filter(k=>/^vc[ACMPS](:|$)/.test(k)).forEach(k=>localStorage.removeItem(k));use('')}
});
app.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id?.startsWith('pw'))$('[data-a=signin],[data-a=signup]')?.click()});
})();
