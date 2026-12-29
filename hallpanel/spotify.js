(function(){
var $=function(i){return document.getElementById(i)};
var REDIRECT=location.origin+location.pathname.replace(/index\.html$/,'');
var SCOPES='user-read-playback-state user-modify-playback-state user-library-read user-read-recently-played';
var get=function(k){return localStorage.getItem('sp_'+k)},set=function(k,v){localStorage.setItem('sp_'+k,v)},del=function(k){localStorage.removeItem('sp_'+k)};
var playing=false,refreshing=null;
 if(!get('cid'))set('cid','d37af9bc9ff04d63bc695099c6cbe64e');
function b64(buf){return btoa(String.fromCharCode.apply(null,new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function random(){return b64(crypto.getRandomValues(new Uint8Array(48)))}
function msg(a,b){$('track').textContent=a;$('artist').textContent=b||''}
function token(body){
 return fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(body)}).then(function(r){return r.json().then(function(j){
  if(!r.ok){var e=new Error(j.error_description||j.error);e.code=j.error;throw e}
  set('access',j.access_token);set('until',Date.now()+(j.expires_in-60)*1000);if(j.refresh_token)set('refresh',j.refresh_token);return j.access_token})})
}
function access(){
 if(get('access')&&Date.now()<+get('until'))return Promise.resolve(get('access'));
 if(!get('refresh'))return Promise.reject(new Error('inte inloggad'));
 if(!refreshing)refreshing=token({grant_type:'refresh_token',refresh_token:get('refresh'),client_id:get('cid')}).then(function(t){refreshing=null;return t},function(e){refreshing=null;if(e.code==='invalid_grant'){del('refresh');del('access');loggedOut('Inloggningen har gått ut','Logga in igen')}throw e});
 return refreshing;
}
function api(method,path,body){
 return access().then(function(t){return fetch('https://api.spotify.com/v1'+path,{method:method,headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined})}).then(function(r){
  if(!r.ok){var e=new Error('Spotify svarade '+r.status);e.status=r.status;throw e}
  return r.text().then(function(x){try{return JSON.parse(x)}catch(_){return null}})})
}
function loggedOut(a,b){$('login').style.display='';$('dev').style.display='none';msg(a,b)}
function fail(e){
 if(e.status===404)msg('Ingen aktiv enhet','Öppna Spotify på iPaden, spela en sekund och kom tillbaka');
 else if(e.status===403)msg('Spotify nekade','Kräver Premium, och kontot måste få använda appen');
 else msg('Något gick fel',e.message);
}
function device(){var d=$('dev').value;return d?'?device_id='+encodeURIComponent(d):''}
function later(){setTimeout(refresh,900)}
function refresh(){
 if(!get('refresh')||document.hidden)return;
 api('GET','/me/player/devices').then(function(j){
  var sel=$('dev'),keep=sel.value||get('device');sel.innerHTML='';
  (j.devices||[]).forEach(function(d){var o=document.createElement('option');o.value=d.id;o.textContent=d.name;sel.appendChild(o);if(d.id===keep||(!keep&&d.is_active))o.selected=true});
  if(!sel.options.length){var o=document.createElement('option');o.value='';o.textContent='Ingen enhet';sel.appendChild(o)}
  return api('GET','/me/player/currently-playing')}).then(function(n){
  playing=!!(n&&n.is_playing);$('play').textContent=playing?'❚❚':'▶';
  if(n&&n.item)msg(n.item.name,(n.item.artists||[]).map(function(a){return a.name}).join(', '));else msg('Inget spelas','Välj ett album');
 }).catch(fail);
}
function albums(){
 Promise.all([api('GET','/me/player/recently-played?limit=30'),api('GET','/me/albums?limit=20')]).then(function(r){
  var seen={},list=[];
  (r[0].items||[]).map(function(x){return x.track.album}).concat((r[1].items||[]).map(function(x){return x.album})).forEach(function(a){if(a&&!seen[a.id]){seen[a.id]=1;list.push(a)}});
  var box=$('albums');box.innerHTML='';
  list.slice(0,20).forEach(function(a){
   var b=document.createElement('button');b.type='button';b.className='alb';
   var i=document.createElement('img');i.alt='';i.src=(a.images[1]||a.images[0]||{}).url||'';
   var n=document.createElement('span');n.textContent=a.name;b.appendChild(i);b.appendChild(n);
   b.onclick=function(){api('PUT','/me/player/play'+device(),{context_uri:a.uri}).then(later).catch(fail)};
   box.appendChild(b)});
 }).catch(fail);
}
function connected(){$('login').style.display='none';$('dev').style.display='';refresh();albums()}
function login(){
 var v=random();set('verifier',v);var state=random();set('state',state);
 crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)).then(function(h){
  location.href='https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id:get('cid'),response_type:'code',redirect_uri:REDIRECT,scope:SCOPES,state:state,code_challenge_method:'S256',code_challenge:b64(h)})});
}
$('redir').textContent=REDIRECT;
$('login').onclick=function(){$('cid').value=get('cid')||'';$('setup').classList.add('show')};
$('sclose').onclick=function(){$('setup').classList.remove('show')};
$('cf').onsubmit=function(e){e.preventDefault();var id=$('cid').value.trim();if(!/^[0-9a-f]{32}$/i.test(id)){$('serr').textContent='Client ID ska vara 32 tecken.';return}set('cid',id);login()};
$('play').onclick=function(){if(!get('refresh'))return $('login').onclick();api('PUT','/me/player/'+(playing?'pause':'play')+device()).then(later).catch(fail)};
$('next').onclick=function(){api('POST','/me/player/next'+device()).then(later).catch(fail)};
$('prev').onclick=function(){api('POST','/me/player/previous'+device()).then(later).catch(fail)};
$('dev').onchange=function(){set('device',this.value)};
var q=new URLSearchParams(location.search),code=q.get('code');
if(location.search)history.replaceState(null,'',location.pathname);
if(code&&q.get('state')===get('state'))token({grant_type:'authorization_code',code:code,redirect_uri:REDIRECT,client_id:get('cid'),code_verifier:get('verifier')}).then(function(){del('verifier');del('state');connected()}).catch(function(e){loggedOut('Inloggningen misslyckades',e.message)});
else if(get('refresh'))connected();else loggedOut('Spotify är inte kopplad','Tryck på Logga in');
setInterval(refresh,5000);setInterval(function(){if(get('refresh'))albums()},300000);
document.addEventListener('visibilitychange',refresh);
})();
