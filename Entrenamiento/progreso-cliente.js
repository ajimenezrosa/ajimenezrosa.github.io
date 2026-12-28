/* Avances publicados y cambios personales de este navegador. */
(() => {
  "use strict";
  const DATA=window.DBA_PUBLIC_PROGRESS||{};
  const AKEY="ruta-dba:academia:idiomas:v1", OLD="ruta-dba:idiomas:2027:v1";
  const CKEY="ruta-dba:cursos:progreso:v2", LEGACY="ruta-dba:cursos:progreso:v1";
  const LEVELS=["A1","A2","B1","B2","C1","C2"];
  const clamp=n=>Math.max(0,Math.min(100,Math.round(Number(n)||0)));
  const read=key=>{try{const obj=JSON.parse(localStorage.getItem(key)||"{}");return obj&&typeof obj==="object"&&!Array.isArray(obj)?obj:{}}catch{return {}}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
  function publishedLanguage(id){
    const x=DATA.languages?.[id];return LEVELS.includes(x?.level)?{level:x.level,percent:clamp(x.percent)}:null;
  }
  const langStamp=id=>{const p=publishedLanguage(id);return p?p.level+":"+p.percent:""};
  function getLanguage(id){
    const old=read(AKEY)[id]||{};
    const legacy=read(OLD)[id]||{};
    const p=publishedLanguage(id);
    const stamp=langStamp(id);
    if(p && old.publicStamp!==stamp) return {...old,level:p.level,pct:{...old.pct,[p.level]:p.percent},done:Array.isArray(old.done)?old.done:[],publicStamp:stamp};
    const fallback=LEVELS.includes(legacy.cefr)?legacy.cefr:"";
    return {...old,level:LEVELS.includes(old.level)?old.level:old.level===""?"":fallback,pct:old.pct||{},done:Array.isArray(old.done)?old.done:[],publicStamp:stamp};
  }
  function saveLanguage(id,state){
    const all=read(AKEY);all[id]={...state,publicStamp:langStamp(id)};return write(AKEY,all);
  }
  const publishedCourse=(id,initial)=>typeof DATA.courses?.[id]==="number"?clamp(DATA.courses[id]):clamp(initial);
  function getCourse(id,initial){
    const base=publishedCourse(id,initial),rec=read(CKEY)[id];
    if(rec && typeof rec.value==="number")return rec.publicBase===base?clamp(rec.value):base;
    const legacy=read(LEGACY)[id];
    return base===clamp(initial)&&typeof legacy==="number"?clamp(legacy):base;
  }
  function saveCourse(id,value,initial){
    const all=read(CKEY);all[id]={value:clamp(value),publicBase:publishedCourse(id,initial)};return write(CKEY,all);
  }
  function buildPublic(courses){
    const result={languages:{...(DATA.languages||{})},courses:{...(DATA.courses||{})}};
    for(const id of ["en","de","it","ru"]){
      const entry=getLanguage(id);
      if(LEVELS.includes(entry.level))result.languages[id]={level:entry.level,percent:clamp(entry.pct?.[entry.level])};
      else delete result.languages[id];
    }
    for(const node of courses){
      const id=node.dataset.courseProgressId;
      if(id&&node.hasAttribute("data-completado"))result.courses[id]=getCourse(id,node.dataset.completado);
    }
    return "// Progreso público de Entrenamiento 2027. Edita los valores y guarda en GitHub.\n// No contiene credenciales ni notas personales.\nwindow.DBA_PUBLIC_PROGRESS = "+JSON.stringify(result,null,2)+";\n";
  }
  window.DBAProgress={getLanguage,saveLanguage,getCourse,saveCourse,publishedLanguage,publishedCourse,buildPublic,languageKey:AKEY,courseKey:CKEY};
})();
