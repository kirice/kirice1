document.documentElement.classList.add("js");

const menuToggle=document.querySelector("#menuToggle");
const nav=document.querySelector("#nav");

function closeMenu(){
  nav?.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded","false");
  menuToggle?.setAttribute("aria-label","Открыть меню");
}

menuToggle?.addEventListener("click",()=>{
  const open=nav?.classList.toggle("open") ?? false;
  menuToggle.setAttribute("aria-expanded",String(open));
  menuToggle.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");
});

nav?.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
document.addEventListener("click",event=>{
  if(nav?.classList.contains("open") && !nav.contains(event.target) && !menuToggle?.contains(event.target)) closeMenu();
});
window.addEventListener("resize",()=>{
  if(window.innerWidth>640) closeMenu();
},{passive:true});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape" && nav?.classList.contains("open")){
    closeMenu();
    menuToggle?.focus();
  }
});

const revealItems=document.querySelectorAll(".reveal");
if("IntersectionObserver" in window){
  const revealObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },{threshold:.12});
  revealItems.forEach(el=>revealObserver.observe(el));
}else{
  revealItems.forEach(el=>el.classList.add("visible"));
}

const glow=document.querySelector(".cursor-glow");
const finePointer=window.matchMedia?.("(pointer:fine)")?.matches ?? false;
const reduceMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
if(glow && finePointer && !reduceMotion){
  window.addEventListener("pointermove",event=>{
    glow.style.left=event.clientX+"px";
    glow.style.top=event.clientY+"px";
  },{passive:true});
}

/* Прогресс чтения и подсветка текущего раздела */
const progress=document.querySelector("#readingProgress");
const sections=[...document.querySelectorAll("main section[id]")];
const navLinks=[...document.querySelectorAll('.nav a[href^="#"]')];
let scrollTicking=false;

function updateScrollUI(){
  const scrollable=document.documentElement.scrollHeight-window.innerHeight;
  const percent=scrollable>0?(window.scrollY/scrollable)*100:0;
  progress?.style.setProperty("--reading-progress",Math.min(100,Math.max(0,percent))+"%");
  scrollTicking=false;
}
window.addEventListener("scroll",()=>{
  if(!scrollTicking){
    window.requestAnimationFrame(updateScrollUI);
    scrollTicking=true;
  }
},{passive:true});
updateScrollUI();

if("IntersectionObserver" in window && navLinks.length){
  const sectionObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        navLinks.forEach(link=>{
          if(link.getAttribute("href")==="#"+entry.target.id){
            link.setAttribute("aria-current","location");
          }else{
            link.removeAttribute("aria-current");
          }
        });
      }
    });
  },{rootMargin:"-30% 0px -55% 0px"});
  sections.forEach(section=>sectionObserver.observe(section));
}

/* Пожелания без повторов подряд */
const messages=[
  "Ты уже достаточно. Правда.",
  "Можно не торопиться. Хорошее никуда не убежит.",
  "Сегодня тоже может стать хорошим днём.",
  "Сделай глубокий вдох. Ты на своём месте.",
  "Пусть у тебя будет время на то, что любишь.",
  "Не забывай замечать маленькие хорошие вещи.",
  "Ты имеешь право на передышку.",
  "Пусть сегодня найдётся хотя бы одна причина улыбнуться."
];
let previousMessage=-1;
document.querySelector("#surpriseButton")?.addEventListener("click",()=>{
  let next=Math.floor(Math.random()*messages.length);
  if(messages.length>1){
    while(next===previousMessage) next=Math.floor(Math.random()*messages.length);
  }
  previousMessage=next;
  const output=document.querySelector("#surpriseMessage");
  if(!output)return;
  output.textContent=messages[next];
  if(!reduceMotion && typeof output.animate==="function"){
    output.animate(
      [{opacity:0,transform:"translateY(7px)"},{opacity:1,transform:"translateY(0)"}],
      {duration:350,easing:"ease-out"}
    );
  }
});

/* Поделиться: системное меню телефона или надёжное запасное копирование */
const shareButton=document.querySelector("#shareButton");
const shareStatus=document.querySelector("#shareStatus");

async function copyCurrentLink(){
  try{
    if(navigator.clipboard?.writeText){
      await navigator.clipboard.writeText(window.location.href);
      return true;
    }
  }catch(error){
    /* Продолжаем к запасному способу копирования. */
  }

  const temporary=document.createElement("textarea");
  temporary.value=window.location.href;
  temporary.setAttribute("readonly","");
  temporary.style.position="fixed";
  temporary.style.opacity="0";
  temporary.style.pointerEvents="none";
  document.body.appendChild(temporary);
  temporary.select();
  temporary.setSelectionRange(0,temporary.value.length);
  let copied=false;
  try{
    copied=document.execCommand("copy");
  }catch(error){
    copied=false;
  }
  temporary.remove();
  return copied;
}

shareButton?.addEventListener("click",async()=>{
  const shareData={title:document.title,text:"Небольшое место в интернете. Просто привет.",url:window.location.href};

  if(navigator.share){
    try{
      await navigator.share(shareData);
      if(shareStatus)shareStatus.textContent="Спасибо, что делишься.";
      return;
    }catch(error){
      if(error?.name==="AbortError")return;
      /* Если системное меню не сработало, пробуем скопировать ссылку. */
    }
  }

  const copied=await copyCurrentLink();
  if(shareStatus){
    shareStatus.textContent=copied
      ?"Ссылка скопирована."
      :"Не удалось скопировать автоматически. Скопируй адрес сайта из строки браузера.";
  }
});

/* Переключатель темы с сохранением выбора на устройстве */
const themeToggle=document.querySelector("#themeToggle");
const themeColor=document.querySelector('meta[name="theme-color"]');
function applyTheme(theme){
  const light=theme==="light";
  document.documentElement.dataset.theme=light?"light":"dark";
  themeToggle?.setAttribute("aria-pressed",String(light));
  if(themeToggle)themeToggle.textContent=light?"ТЁМНАЯ ТЕМА ◑":"СВЕТЛАЯ ТЕМА ◐";
  themeColor?.setAttribute("content",light?"#f1eee6":"#171713");
}
let savedTheme="dark";
try{
  savedTheme=localStorage.getItem("greeting-card-theme")==="light"?"light":"dark";
}catch(error){
  /* Сайт работает и без доступа к локальному хранилищу. */
}
applyTheme(savedTheme);
themeToggle?.addEventListener("click",()=>{
  const next=document.documentElement.dataset.theme==="light"?"dark":"light";
  applyTheme(next);
  try{localStorage.setItem("greeting-card-theme",next);}catch(error){}
});

/* Маленький секрет в звёздочке */
const secretButton=document.querySelector("#secretButton");
const secretNote=document.querySelector("#secretNote");
secretButton?.addEventListener("click",()=>{
  if(!secretNote)return;
  secretNote.hidden=false;
  secretButton.setAttribute("aria-label","Секрет найден");
  secretButton.classList.add("found");
  if(!reduceMotion && typeof secretNote.animate==="function"){
    secretNote.animate(
      [{opacity:0,transform:"translateY(8px) scale(.97)"},{opacity:1,transform:"translateY(0) scale(1)"}],
      {duration:420,easing:"ease-out"}
    );
  }
});

const year=document.querySelector("#currentYear");
if(year)year.textContent=String(new Date().getFullYear());
