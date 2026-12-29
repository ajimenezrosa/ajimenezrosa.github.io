(()=>{"use strict";
const data=JSON.parse(document.getElementById("encrypted-content").textContent);
const form=document.getElementById("access-form"),pass=document.getElementById("access-password"),error=document.getElementById("access-error"),submit=document.getElementById("access-submit"),toggle=document.getElementById("access-toggle");
const session="ucsd-course-v1:"+data.course;
const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function saved(){try{return sessionStorage.getItem(session)||""}catch{return ""}}
function forget(){try{sessionStorage.removeItem(session)}catch{}}
async function unlock(password,automatic=false){
 if(!password)return false;
 submit.disabled=true;error.textContent=automatic?"":"Abriendo material…";
 try{
  if(!window.isSecureContext||!crypto.subtle)throw new Error("secure");
  const raw=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:from64(data.salt),iterations:data.iterations,hash:"SHA-256"},raw,{name:"AES-GCM",length:256},false,["decrypt"]);
  const decoded=await crypto.subtle.decrypt({name:"AES-GCM",iv:from64(data.iv),additionalData:new TextEncoder().encode(data.aad)},key,from64(data.ciphertext));
  const html=new TextDecoder("utf-8",{fatal:true}).decode(decoded);
  try{sessionStorage.setItem(session,password)}catch{}
  document.open();document.write(html);document.close();
  return true;
 }catch(e){forget();error.textContent=e.message==="secure"?"Abre esta página mediante HTTPS o localhost.":automatic?"":"Contraseña incorrecta. Revisa la clave indicada.";submit.disabled=false;return false}
}
toggle.addEventListener("click",()=>{const show=pass.type==="password";pass.type=show?"text":"password";toggle.textContent=show?"Ocultar":"Mostrar";toggle.setAttribute("aria-pressed",String(show));});
form.addEventListener("submit",e=>{e.preventDefault();unlock(pass.value)});
const previous=saved();if(previous)unlock(previous,true);
})();
