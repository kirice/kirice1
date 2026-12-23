const form=document.querySelector("#cardForm");
const panel=document.querySelector("#creatorPanel");
const result=document.querySelector("#cardResult");
const messageField=document.querySelector("#cardMessage");
const charCount=document.querySelector("#charCount");
const resultMessage=document.querySelector("#resultMessage");
const resultMood=document.querySelector("#resultMood");
const resultArt=document.querySelector("#resultArt");
const resultSymbol=document.querySelector("#resultSymbol");
const resultStatus=document.querySelector("#resultStatus");
const moodInfo={
  warm:{label:"ТЕПЛО",symbol:"☀",intro:"Немного тепла — просто так."},
  calm:{label:"СПОКОЙСТВИЕ",symbol:"☾",intro:"Пусть внутри станет потише."},
  brave:{label:"СМЕЛОСТЬ",symbol:"✦",intro:"Ты справишься со своим темпом."},
  joy:{label:"РАДОСТЬ",symbol:"✳",intro:"Пусть сегодня будет светло."}
};
const maxLength=240;
function validMood(value){return Object.hasOwn(moodInfo,value)?value:"warm";}
function showCard(message,mood){
  const safeMessage=String(message).slice(0,maxLength).trim();
  if(!safeMessage)return false;
  const safeMood=validMood(mood);
  resultMessage.textContent=safeMessage;
  resultMood.textContent=moodInfo[safeMood].label;
  resultArt.dataset.mood=safeMood;
  resultSymbol.textContent=moodInfo[safeMood].symbol;
  panel.hidden=true;
  result.hidden=false;
  document.title="Тебе маленькая открытка — Просто привет";
  return true;
}
function showCreator(){
  result.hidden=true;
  panel.hidden=false;
  document.title="Создать открытку — Просто привет";
  const url=new URL(window.location.href);
  url.search="";
  window.history.replaceState({}, "", url);
}
function makeCardUrl(message,mood){
  const url=new URL(window.location.href);
  url.searchParams.set("message",message.slice(0,maxLength));
  url.searchParams.set("mood",validMood(mood));
  return url.toString();
}
messageField?.addEventListener("input",()=>{
  if(charCount)charCount.textContent=messageField.value.length+" / "+maxLength;
});
form?.addEventListener("submit",event=>{
  event.preventDefault();
  const message=messageField.value.trim();
  const mood=new FormData(form).get("mood")||"warm";
  if(!message){messageField.focus();return;}
  const url=makeCardUrl(message,mood);
  window.history.pushState({}, "", url);
  showCard(message,mood);
  resultStatus.textContent="Открытка готова. Теперь можно отправить ссылку.";
});
async function copyLink(){
  try{
    await navigator.clipboard.writeText(window.location.href);
    resultStatus.textContent="Ссылка скопирована. Отправляй её тому, кому адресовано пожелание.";
    return true;
  }catch(error){
    resultStatus.textContent="Не получилось скопировать автоматически. Скопируй ссылку из адресной строки.";
    return false;
  }
}
document.querySelector("#copyCardLink")?.addEventListener("click",copyLink);
document.querySelector("#shareCard")?.addEventListener("click",async()=>{
  if(navigator.share){
    try{
      await navigator.share({title:"Маленькая открытка",text:"Для тебя — несколько добрых слов.",url:window.location.href});
      resultStatus.textContent="Спасибо, что делишься.";
      return;
    }catch(error){if(error?.name==="AbortError")return;}
  }
  await copyLink();
});
document.querySelector("#makeAnother")?.addEventListener("click",showCreator);
window.addEventListener("popstate",()=>{
  const params=new URLSearchParams(window.location.search);
  const message=params.get("message");
  if(message)showCard(message,params.get("mood"));
  else showCreator();
});
const params=new URLSearchParams(window.location.search);
const initialMessage=params.get("message");
if(initialMessage)showCard(initialMessage,params.get("mood"));
const year=document.querySelector("#createYear");
if(year)year.textContent=String(new Date().getFullYear());
