const exercises=window.PAST_EXERCISES||[];
let currentExerciseIndex=null,currentQuestionIndex=0,score=0,mistakes=[],answered=false;
const menuView=document.getElementById("menuView"),quizView=document.getElementById("quizView"),resultView=document.getElementById("resultView"),reviewView=document.getElementById("reviewView");
const menuSections=document.getElementById("menuSections"),exerciseGroup=document.getElementById("exerciseGroup"),exerciseTitle=document.getElementById("exerciseTitle"),progress=document.getElementById("progress"),liveScore=document.getElementById("liveScore"),questionText=document.getElementById("questionText"),answerInput=document.getElementById("answerInput"),checkBtn=document.getElementById("checkBtn"),nextBtn=document.getElementById("nextBtn"),menuBtn=document.getElementById("menuBtn"),feedback=document.getElementById("feedback"),explanationBox=document.getElementById("explanation"),passageBox=document.getElementById("passageBox"),passageTitle=document.getElementById("passageTitle"),passageText=document.getElementById("passageText");

function normalize(v){return String(v).trim().toLowerCase().replace(/[’‘`]/g,"'").replace(/[,/|–—-]+/g," ").replace(/\s+/g," ").replace(/[.?!]+$/g,"").trim()}
function add(set,v){const n=normalize(v);if(n)set.add(n)}
function showOnly(view){[menuView,quizView,resultView,reviewView].forEach(v=>v.classList.add("hidden"));view.classList.remove("hidden")}
function middleText(text){const p=text.split("________");return p.length>=3?normalize(p[1]):""}

function contractions(answer,set){
  const n=normalize(answer);
  const starts=[[/^had /,"'d "],[/^was not /,"wasn't "],[/^were not /,"weren't "],[/^did not /,"didn't "],[/^had not /,"hadn't "]];
  starts.forEach(([r,x])=>{if(r.test(n))add(set,n.replace(r,x))});
}

function twoGapVariants(item,answer,set){
  if((item.text.match(/________/g)||[]).length<2)return;
  const n=normalize(answer),mid=middleText(item.text);
  if(mid){
    const padded=" "+n+" ",target=" "+mid+" ";
    if(padded.includes(target)){
      const reduced=normalize(padded.replace(target," "));
      add(set,reduced);contractions(reduced,set);
    }
  }
}

function accepted(item){
  const set=new Set();
  item.answers.forEach(a=>{add(set,a);contractions(a,set);twoGapVariants(item,a,set)});
  return [...set];
}

function buildMenu(){
  menuSections.innerHTML="";
  ["Esercizi per ripetizioni","Construction","Choosing the correct tense","Texts"].forEach(group=>{
    const sec=document.createElement("section");sec.className="menu-section";
    const h=document.createElement("h2");h.textContent=group;sec.appendChild(h);
    const grid=document.createElement("div");grid.className="menu-grid";
    exercises.forEach((e,i)=>{if(e.group===group){const b=document.createElement("button");b.className="exercise-button";b.textContent=e.title;b.onclick=()=>startExercise(i);grid.appendChild(b)}});
    sec.appendChild(grid);menuSections.appendChild(sec);
  });
}

function startExercise(i){currentExerciseIndex=i;currentQuestionIndex=0;score=0;mistakes=[];showOnly(quizView);render()}
function renderPassage(e){
  if(e.group!=="Texts"){passageBox.classList.add("hidden");return}
  passageBox.classList.remove("hidden");passageTitle.textContent=e.passage_title||e.title;
  let p=e.passage;
  for(let i=1;i<=e.questions.length;i++)p=p.split(`[[${i}]]`).join(i===currentQuestionIndex+1?'<span class="current-gap">________</span>':'________');
  passageText.innerHTML=p;
}
function render(){
  const e=exercises[currentExerciseIndex],item=e.questions[currentQuestionIndex];
  exerciseGroup.textContent=e.group;exerciseTitle.textContent=e.title;progress.textContent=`Question ${currentQuestionIndex+1} / ${e.questions.length}`;liveScore.textContent=`${score} / ${currentQuestionIndex}`;questionText.textContent=item.text;renderPassage(e);
  answerInput.value="";answerInput.disabled=false;answerInput.focus();feedback.className="feedback";feedback.textContent="";explanationBox.classList.add("hidden");explanationBox.textContent="";checkBtn.classList.remove("hidden");nextBtn.classList.add("hidden");answered=false;
}
function check(){
  if(answered)return;
  const e=exercises[currentExerciseIndex],item=e.questions[currentQuestionIndex],u=normalize(answerInput.value);
  if(!u){feedback.className="feedback incorrect";feedback.textContent="Type an answer first.";return}
  const ok=accepted(item).includes(u);answered=true;answerInput.disabled=true;checkBtn.classList.add("hidden");nextBtn.classList.remove("hidden");
  if(ok){score++;feedback.className="feedback correct";feedback.textContent="Correct!"}
  else{mistakes.push({question:item.text,userAnswer:answerInput.value.trim(),correctAnswer:item.answers[0],explanation:item.explanation||""});feedback.className="feedback incorrect";feedback.textContent=`Incorrect. The correct answer is: ${item.answers[0]}`}
  if(item.explanation){explanationBox.textContent=item.explanation;explanationBox.classList.remove("hidden")}
  liveScore.textContent=`${score} / ${currentQuestionIndex+1}`;nextBtn.focus();
}
function next(){const e=exercises[currentExerciseIndex];currentQuestionIndex++;if(currentQuestionIndex>=e.questions.length)results();else render()}
function results(){const t=exercises[currentExerciseIndex].questions.length,p=Math.round(score/t*100);document.getElementById("finalScore").textContent=`${score} / ${t}`;document.getElementById("finalPercent").textContent=`${p}%`;document.getElementById("reviewBtn").disabled=!mistakes.length;showOnly(resultView)}
function esc(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function review(){
  const list=document.getElementById("mistakesList");list.innerHTML="";
  if(!mistakes.length)list.innerHTML="<p>No mistakes to review.</p>";
  else mistakes.forEach((m,i)=>{const d=document.createElement("div");d.className="mistake";d.innerHTML=`<div class="mistake-question">${i+1}. ${esc(m.question)}</div><div class="mistake-detail">Your answer: ${esc(m.userAnswer||"—")}</div><div class="mistake-detail">Correct answer: <strong>${esc(m.correctAnswer)}</strong></div>${m.explanation?`<div class="mistake-detail">${esc(m.explanation)}</div>`:""}`;list.appendChild(d)});
  showOnly(reviewView);
}
checkBtn.onclick=check;nextBtn.onclick=next;menuBtn.onclick=()=>showOnly(menuView);
document.getElementById("restartBtn").onclick=()=>startExercise(currentExerciseIndex);
document.getElementById("reviewBtn").onclick=review;
document.getElementById("resultMenuBtn").onclick=()=>showOnly(menuView);
document.getElementById("reviewRestartBtn").onclick=()=>startExercise(currentExerciseIndex);
document.getElementById("reviewMenuBtn").onclick=()=>showOnly(menuView);
answerInput.addEventListener("keydown",e=>{if(e.key==="Enter"){if(!answered)check();else next()}});
buildMenu();
