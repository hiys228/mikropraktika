const ids = questions.map(q => q.id);
const slot = 'micropractice-verbatim-v1';
const fresh = (queue, review=false) => ({queue,review,index:0,answers:[]});
function restore(){
  try{
    const s=JSON.parse(localStorage.getItem(slot));
    if(s && Array.isArray(s.queue) && s.queue.length && s.queue.every(id=>ids.includes(id)) &&
      new Set(s.queue).size===s.queue.length && Number.isInteger(s.index) && s.index>=0 && s.index<=s.queue.length &&
      Array.isArray(s.answers) && s.answers.length>=s.index && s.answers.length<=Math.min(s.index+1,s.queue.length) &&
      s.answers.every((v,i)=>questions[s.queue[i]-1].key===null ? v===null : Number.isInteger(v)&&v>=0&&v<questions[s.queue[i]-1].options.length)){
      return s;
    }
  }catch{}
  return fresh(ids);
}
let state=restore();
const $=id=>document.getElementById(id);
function update(){
  try{localStorage.setItem(slot,JSON.stringify(state))}catch{}
  render();
}
function label(id){
  return questions[id-1].label;
}
function render(){
  const {queue,answers,index,review}=state;
  const total=queue.length, done=index===total, n=answers.length;
  const graded=queue.slice(0,n).filter(id=>questions[id-1].key!==null);
  const wrong=queue.slice(0,n).filter((id,i)=>questions[id-1].key!==null && questions[id-1].key!==answers[i]);
  $('percent').textContent=Math.round(100*n/total)+'%';
  $('count').textContent=n+' из '+total;
  $('bar').style.width=100*n/total+'%';
  $('correct').textContent=graded.length-wrong.length;
  $('incorrect').textContent=wrong.length;
  $('grid').innerHTML=queue.map((id,i)=>{const status=i<n?(questions[id-1].key===null?'ungraded':answers[i]===questions[id-1].key?'right':'wrong'):'';return '<span title="'+label(id)+'" class="tile '+status+(i===index?' current':'')+'"></span>'}).join('');
  $('mistakes').innerHTML=wrong.length?wrong.map(id=>'<span class="chip">'+label(id)+'</span>').join(' '):'Пока пусто';
  if(done){
    $('card').innerHTML='<div class="eyebrow">'+(review?'Повтор ошибок':'Полный тест')+'</div><h2>Тест пройден</h2><p class="summary">'+(graded.length-wrong.length)+' / '+graded.length+'</p><p>Правильных ответов — '+(graded.length-wrong.length)+'. Ошибок — '+wrong.length+'. Без оценки — '+(n-graded.length)+'.</p><div class="endbuttons"><button class="next" id="restart">Перерешать тест</button><button class="secondary" id="retry" '+(wrong.length?'':'disabled')+'>Перерешать неправильные вопросы</button></div>';
    $('restart').onclick=()=>start(ids);
    $('retry').onclick=()=>start(wrong,true);
    return;
  }
  const q=questions[queue[index]-1], pick=answers[index], locked=pick!==undefined;
  const result=q.key===null?'Без оценки':!locked?'Выбери один ответ':pick===q.key?'✓ Правильно':'✕ Неправильно. Верный ответ — '+q.markers[q.key]+'.';
  $('card').innerHTML='<div class="meta"><span class="pill">Вопрос '+(index+1)+' из '+total+'</span><span>'+(review?'Повтор ошибок · ':'')+label(q.id)+'</span></div><h2>'+q.title+'</h2><div class="choices">'+q.options.map((opt,i)=>{
    const status=locked && q.key!==null?(i===q.key?'good':i===pick?'bad':''):'';
    return '<button class="opt '+status+'" data-i="'+i+'" '+(locked||q.key===null?'disabled':'')+'><span class="letter">'+q.markers[i]+'</span>'+opt+(status?'<span class="mark" aria-label="'+(status==='good'?'Верно':'Ошибка')+'">'+(status==='good'?'✓':'✕')+'</span>':'')+'</button>';
  }).join('')+'</div>'+(q.note?'<p class="note">'+q.note+'</p>':'')+'<div class="actions"><span role="status">'+result+'</span><button class="next" id="next" '+(locked||q.key===null?'':'disabled')+'>'+(index===total-1?'Посмотреть результат':'Дальше')+'</button></div>';
  $('card').querySelectorAll('[data-i]').forEach(button=>button.onclick=()=>{
    if(state.answers.length!==state.index)return;
    state.answers.push(Number(button.dataset.i));update();$('next').focus({preventScroll:true});
  });
  $('next').onclick=()=>{if(!locked && q.key!==null)return;if(q.key===null && !locked)state.answers.push(null);state.index++;update();window.scrollTo(0,0)};
}
function start(queue,review=false){state=fresh([...queue],review);update();window.scrollTo(0,0)}
render();
