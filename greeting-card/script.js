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

const messages=[
  "Ты уже достаточно. Правда.",
  "Можно не торопиться. Хорошее никуда не убежит.",
  "Сегодня тоже может стать хорошим днём.",
  "Сделай глубокий вдох. Ты на своём месте.",
  "Пусть у тебя будет время на то, что любишь.",
  "Не забывай замечать маленькие хорошие вещи."
];
let messageIndex=-1;
document.querySelector("#surpriseButton")?.addEventListener("click",()=>{
  messageIndex=(messageIndex+1)%messages.length;
  const output=document.querySelector("#surpriseMessage");
  if(!output)return;
  output.textContent=messages[messageIndex];
  if(!reduceMotion && typeof output.animate==="function"){
    output.animate(
      [{opacity:0,transform:"translateY(7px)"},{opacity:1,transform:"translateY(0)"}],
      {duration:350,easing:"ease-out"}
    );
  }
});
