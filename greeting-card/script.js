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
const finePointer=window.matchMedia?.("(pointer:fine)").matches;
const reduceMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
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

/* Поделиться: системное меню телефона или копирование ссылки */
const shareButton=document.querySelector("#shareButton");
const shareStatus=document.querySelector("#shareStatus");
shareButton?.addEventListener("click",async()=>{
  const shareData={title:document.title,text:"Небольшое место в интернете. Просто привет.",url:window.location.href};
  try{
    if(navigator.share){
      await navigator.share(shareData);
      if(shareStatus)shareStatus.textContent="Спасибо, что делишься.";
    }else if(navigator.clipboard?.writeText){
      await navigator.clipboard.writeText(window.location.href);
      if(shareStatus)shareStatus.textContent="Ссылка скопирована.";
    }else{
      const temporary=document.createElement("textarea");
      temporary.value=window.location.href;
      temporary.setAttribute("readonly","");
      temporary.style.position="fixed";
      temporary.style.opacity="0";
      document.body.appendChild(temporary);
      temporary.select();
      const copied=document.execCommand("copy");
      temporary.remove();
      if(shareStatus)shareStatus.textContent=copied?"Ссылка скопирована.":"Скопируй адрес сайта из строки браузера.";
    }
  }catch(error){
    if(error?.name!=="AbortError" && shareStatus){
      shareStatus.textContent="Не получилось поделиться. Попробуй скопировать ссылку.";
    }
  }
});

const year=document.querySelector("#currentYear");
if(year)year.textContent=String(new Date().getFullYear());
