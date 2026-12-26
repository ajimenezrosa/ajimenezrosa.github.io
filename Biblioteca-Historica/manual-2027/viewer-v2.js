(() => {
'use strict';
const $ = id => document.getElementById(id);
const root = document.documentElement.dataset.root;
const defaultBook = document.documentElement.dataset.mode === 'book';
const expected = 'biblioteca-historica-2027-v1';
const state = { chapters: [], index: 0, book: defaultBook, renderedBook: false, unlocked:false, epoch:0 };
let busy = false;
function bytes(value) { if(typeof value !== 'string' || value.length > 40000000) throw new Error('Formato inválido'); return Uint8Array.from(atob(value), c => c.charCodeAt(0)); }
async function decodeBundle(encrypted, password) {
 if (!globalThis.isSecureContext || !crypto.subtle) throw new Error('Se requiere HTTPS o localhost para desencriptar.');
 if(encrypted.version !== expected || encrypted.cipher !== 'AES-256-GCM' || encrypted.kdf !== 'PBKDF2-SHA256' || encrypted.iterations !== 600000) throw new Error('Formato de biblioteca no válido.');
 const salt=bytes(encrypted.salt), iv=bytes(encrypted.iv), cipher=bytes(encrypted.ciphertext);
 if(salt.length!==16||iv.length!==12||cipher.length<16) throw new Error('Archivo inválido.');
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password), 'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:encrypted.iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
 let clear; try { clear=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(expected),tagLength:128},key,cipher); } catch (_) { throw new Error('KEY_INVALID'); }
 if(encrypted.compression==='gzip'){if(typeof DecompressionStream!=='function')throw new Error('Navegador incompatible');clear=await new Response(new Blob([clear]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}else if(encrypted.compression && encrypted.compression!=='none')throw new Error('Compresión no válida');
 const parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(clear));
 if(parsed.version!==expected||!Array.isArray(parsed.chapters)||parsed.chapters.length<2||parsed.chapters.length>300||parsed.chapters.some(c=>!c||typeof c.id!=='string'||typeof c.html!=='string'||typeof c.title!=='string'||typeof c.group!=='string'||typeof c.text!=='string')) throw new Error('Biblioteca inválida.');
 if(new Set(parsed.chapters.map(c=>c.id)).size!==parsed.chapters.length) throw new Error('Capítulos duplicados.');
 return parsed;
}
function searchable(value) { return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); }
function closeMenu(){ $('sidebar').classList.remove('open'); $('sidebar-overlay').classList.remove('visible'); $('mobile-menu-button').setAttribute('aria-expanded','false'); }
function buildMenu(query='') {
 const words=searchable(query).trim().split(/\s+/).filter(Boolean);
 $('menu').replaceChildren();
 const groups=new Map();let total=0;
 state.chapters.forEach((c,i)=>{
 const hay=searchable(c.title+' '+c.group+' '+c.text);
 if(words.length&&!words.every(w=>hay.includes(w)))return;
 total++;
 if(!groups.has(c.group)){const d=document.createElement('details');const s=document.createElement('summary');s.textContent=c.group;d.append(s);$('menu').append(d);groups.set(c.group,d);}
 const d=groups.get(c.group);const button=document.createElement('button');button.type='button';button.dataset.index=String(i);button.textContent=c.title;button.setAttribute('aria-label','Abrir '+c.title);
 if(i===state.index){button.classList.add('active');button.setAttribute('aria-current','page');d.open=true;}if(words.length)d.open=true;
 button.addEventListener('click',()=>{showChapter(i);closeMenu()});d.append(button);
 });
 $('search-result').textContent=words.length ? total+' capítulo(s) encontrado(s)' : state.chapters.length+' capítulos · índice por área';
 if(!total){let p=document.createElement('p');p.textContent='Sin resultados. Intenta un término distinto.';p.style.padding='10px';$('menu').append(p);}
}
function activeMenu(){
 for(const btn of $('menu').querySelectorAll('button[data-index]')) {
 const selected=Number(btn.dataset.index)===state.index;btn.classList.toggle('active',selected);
 if(selected){btn.setAttribute('aria-current','page');btn.closest('details').open=true;}else btn.removeAttribute('aria-current');
 }
}
function addCopyButtons(parent) {
 parent.querySelectorAll('pre').forEach(pre=>{if(pre.querySelector('.copy-button'))return;let b=document.createElement('button');b.type='button';b.className='copy-button';b.textContent='Copiar';b.addEventListener('click',async()=>{try{const code=pre.querySelector('code');await navigator.clipboard.writeText(code?code.textContent:pre.textContent.replace(/^Copiar/,'').trim());b.textContent='Copiado';b.classList.add('copied');setTimeout(()=>{b.textContent='Copiar';b.classList.remove('copied')},1200);}catch{b.textContent='No disponible';}});pre.prepend(b)})
}
function tocFor(section) {
 const nav=$('toc-links');nav.replaceChildren();
 if(!section)return;
 for(const h of section.querySelectorAll('h2[id],h3[id]')) {let a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent;a.className=h.tagName==='H3'?'depth-3':'';nav.append(a);}
 $('toc').hidden=!nav.childElementCount;
}
function renderOne(c) {
 let article=document.createElement('article');article.id='chapter-'+c.id;article.className='book-chapter';
 let kicker=document.createElement('span');kicker.className='chapter-kicker';kicker.textContent=c.group;article.append(kicker);
 let wrapper=document.createElement('div');wrapper.innerHTML=c.html;article.append(wrapper);return article;
}
function showChapter(index, anchor) {
 if(!state.unlocked||index<0||index>=state.chapters.length)return;
 state.index=index;const c=state.chapters[index]; const area=$('article');
 if(state.book){if(!state.renderedBook){area.replaceChildren(...state.chapters.map(renderOne));area.id='article';area.classList.add('bookmode');state.renderedBook=true;addCopyButtons(area)}}else{area.replaceChildren(renderOne(c));area.classList.remove('bookmode');state.renderedBook=false;addCopyButtons(area);}
 const current=document.getElementById('chapter-'+c.id);tocFor(current);
 $('mode-title').textContent=state.book?'Libro técnico · lectura continua':'Manual operativo · consulta por capítulos';
 $('mode-toggle').textContent=state.book?'Modo manual':'Modo libro';
 $('chapter-position').textContent=(index+1)+' / '+state.chapters.length+' · '+c.title;
 $('prev').disabled=index===0;$('next').disabled=index===state.chapters.length-1;
 activeMenu();
 if(anchor){const target=document.getElementById(anchor); if(target)target.scrollIntoView({block:'start'});else if(state.book)current?.scrollIntoView({block:'start'});else $('content').scrollTop=0;}
 else if(state.book&&index>0)current?.scrollIntoView({block:'start'});else $('content').scrollTop=0;
}
function reset(){
 state.epoch++;state.unlocked=false;state.chapters=[];state.index=0;state.renderedBook=false;state.book=defaultBook;busy=false;
 $('article').replaceChildren();$('menu').replaceChildren();$('toc-links').replaceChildren();$('chapter-position').textContent='';$('chapter-search').value='';$('search-result').textContent='';
 $('app').classList.remove('unlocked');$('app').hidden=true;
 $('login').hidden=false;$('password-input').value='';$('password-input').type='password';$('error-message').textContent='';
 $('submit-button').disabled=false;$('submit-button').textContent='Ingresar a la documentación';
 $('password-input').focus();closeMenu()
}
async function login(){
 if(busy)return; const password=$('password-input').value.trim();
 if(!password.trim()){$('error-message').textContent='Introduce la clave de acceso.';$('password-input').focus();return;}
 busy=true;const epoch=++state.epoch;$('submit-button').disabled=true;$('submit-button').textContent='Desencriptando…';$('error-message').textContent='';
 try{
 const response=await fetch(root+'manual-2027-v2.enc.json',{cache:'no-store',credentials:'same-origin'});
 if(!response.ok)throw new Error('No se encontró el archivo cifrado.');
 const parsed=await decodeBundle(await response.json(),password);
 if(epoch!==state.epoch)return;
 state.chapters=parsed.chapters;state.unlocked=true;state.book=defaultBook;state.renderedBook=false;
 $('password-input').value='';$('login').hidden=true;$('app').hidden=false;$('app').classList.add('unlocked');
 buildMenu();showChapter(0); $('app').focus();
 }catch(e){if(epoch===state.epoch){$('error-message').textContent=e?.message==='KEY_INVALID'?'Clave incorrecta. Copia únicamente la clave de Biblioteca histórica.':e?.message?.includes('HTTPS')?'Abre esta página mediante HTTPS o localhost.':'No se pudo cargar o interpretar la biblioteca. Actualiza la página e inténtalo de nuevo.';$('password-input').select();}}
 finally{if(epoch===state.epoch){busy=false;$('submit-button').disabled=false;$('submit-button').textContent='Ingresar a la documentación';}}
}
$('submit-button').addEventListener('click',login);
$('password-input').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();login()}});
$('toggle-password').addEventListener('click',()=>{const field=$('password-input');field.type=field.type==='password'?'text':'password';$('toggle-password').setAttribute('aria-pressed',field.type==='text'?'true':'false');});
$('password-input').addEventListener('input',()=>{$('error-message').textContent=''});
$('search-box').addEventListener('submit',e=>e.preventDefault());
$('chapter-search').addEventListener('input',e=>buildMenu(e.target.value));
$('lock').addEventListener('click',reset);
$('index-button').addEventListener('click',()=>showChapter(0));
$('prev').addEventListener('click',()=>showChapter(state.index-1));
$('next').addEventListener('click',()=>showChapter(state.index+1));
$('mode-toggle').addEventListener('click',()=>{state.book=!state.book;state.renderedBook=false;showChapter(state.index)});
$('theme-toggle').addEventListener('click',()=>{const active=$('app').classList.toggle('dark');$('theme-toggle').textContent=active?'Tema claro':'Tema oscuro'});
$('mobile-menu-button').addEventListener('click',()=>{const open=$('sidebar').classList.toggle('open');$('sidebar-overlay').classList.toggle('visible',open);$('mobile-menu-button').setAttribute('aria-expanded',String(open));});
$('sidebar-overlay').addEventListener('click',closeMenu);
$('article').addEventListener('click',e=>{const a=e.target.closest('a[data-chapter]');if(!a)return;e.preventDefault();const i=state.chapters.findIndex(c=>c.id===a.dataset.chapter);if(i>=0)showChapter(i,a.dataset.anchor||'')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
window.addEventListener('pagehide',()=>{if(state.unlocked)reset()});
})();

