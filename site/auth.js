/* Demo login only. This file is public, so anyone can read these credentials:
   use it for the greeting, never to protect paid or private content. */
{
const USERS={test:{password:'test',name:'Test'}};
const $=s=>document.querySelector(s),KEY='session';
let mem=null; /* fallback when the browser blocks storage */
const get=()=>{try{return localStorage.getItem(KEY)}catch{return mem}};
const set=v=>{mem=v;try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch{}};
const user=()=>{const s=get();return s&&s.startsWith('user:')&&Object.hasOwn(USERS,s.slice(5))?USERS[s.slice(5)]:null};
const loginHref=$('#who a').getAttribute('href'),home=()=>{location.href=$('.brand').getAttribute('href')};
const draw=()=>{const u=user(),who=$('#who');who.textContent='';
 if(u){const s=document.createElement('span'),b=document.createElement('button');s.textContent='Hello '+u.name;b.textContent='Log out';b.className='plain';b.onclick=()=>{set(null);draw();home()};who.append(s,b)}
 else{const a=document.createElement('a');a.href=loginHref;a.textContent='Log in';if(get()=='guest')who.append('Guest');who.append(a)}
 const onLogin=location.hash=='#login'||/\/login(\.html)?$/.test(location.pathname);
 $('.welcome').hidden=!!u||get()=='guest'||onLogin};
document.querySelectorAll('[data-guest]').forEach(b=>b.onclick=()=>{const stay=b.closest('.welcome');set('guest');draw();if(!stay)home()});
const f=$('#login');if(f)f.onsubmit=e=>{e.preventDefault();const n=$('#lg-u').value.trim().toLowerCase(),p=$('#lg-p');
 if(Object.hasOwn(USERS,n)&&USERS[n].password===p.value){$('.err').textContent='';f.reset();set('user:'+n);draw();home()}
 else{$('.err').textContent='That username or password is not right.';p.value='';p.focus()}};
addEventListener('hashchange',draw);draw();
}
