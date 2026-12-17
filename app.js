import {affairs} from './affairs.js';
import {guides} from './guides.js';
import {openStore,score} from './store.js';
const app=document.querySelector('#app'),nav=document.querySelector('nav');
const themeToggle=document.querySelector('#theme-toggle');
const pages=['Dashboard','Learn','PYQs','Quick Review','Practice','Mock tests','Previous papers','Current affairs','Revision','Study planner','Analytics','Physical tests','Settings'];
const te=['డాష్‌బోర్డ్','పాఠాలు','PYQs','సంక్షిప్త పునశ్చరణ','సాధన','నమూనా పరీక్షలు','గత ప్రశ్నపత్రాలు','వర్తమాన అంశాలు','పునశ్చరణ','అధ్యయన ప్రణాళిక','విశ్లేషణ','దేహదారుఢ్య పరీక్షలు','సెట్టింగులు'];
const fresh=()=>({version:1,history:[],active:null,notes:{},stars:[],completed:[],revision:{},runs:[],tasks:{},settings:{date:'2026-12-20',goal:25,hours:2,weak:'Telangana',lang:'English',dark:true,size:17,penalty:.2}});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,value='',cls='')=>'<button class="'+cls+'" data-act="'+action+'" data-v="'+esc(value)+'">'+esc(label)+'</button>';
const card=(title,body)=>'<article><h3>'+esc(title)+'</h3>'+body+'</article>';
const sel=(id,values)=>'<select id="'+id+'">'+values.map(v=>'<option>'+esc(v)+'</option>').join('')+'</select>';
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const day=()=>new Date().toLocaleDateString('en-CA'),board='https://www.tgprb.in/',pdf='https://doc.tgprb.in/PC+(Civil+et+al)+2026+Notification+dated+29-07-2026.pdf';
let papers,lessons,review,db,s,bank,byId,topics,subjects,page,learnSubject,filter='',last=null;
const save=()=>db.save(s).catch(()=>{document.querySelector('#storage').textContent='Save failed • export a backup'});
const items=t=>t.ids.map(id=>byId[id]);
const entries=()=>s.history.flatMap(t=>items(t).map((q,i)=>({q,a:t.answers[i],t})));
const topicBank=(topic,subject)=>bank.filter(q=>q.topic===topic&&(!subject||q.subject===subject));
const label=t=>t.topic+' · '+t.subject;
function stats(rows){const a=rows.filter(x=>x.a!=null);return {n:a.length,p:a.length?Math.round(100*a.filter(x=>x.a===x.q.key).length/a.length):0}}
function due(){return Object.keys(s.revision).filter(t=>s.revision[t].date<=Date.now())}
function plan(){return topics.filter(t=>!s.completed.includes(t)||due().includes(t)).sort((a,b)=>priority(b)-priority(a))}
function priority(t){let r=stats(entries().filter(x=>x.q.topic===t));return 10*Number(due().includes(t))+4*Number(topicBank(t)[0].subject===s.settings.weak)+(r.n>=5?(100-r.p)/25:0)}
function balanced(list,n){
 const groups=new Map();
 for(const q of shuffle(list)){if(!groups.has(q.subject))groups.set(q.subject,[]);groups.get(q.subject).push(q)}
 const picked=[];while(picked.length<Math.min(n,list.length)){for(const group of groups.values()){if(group.length&&picked.length<n)picked.push(group.pop())}}
 return shuffle(picked)
}
function start(list,n,mode,title,minutes){if(s.active){if(!confirm('Replace your unfinished session?'))return}if(!list.length){alert('No questions match this selection.');return}let ids=balanced(list,n).map(q=>q.id);s.active={ids,title,mode,answers:Array(ids.length).fill(null),flags:[],visited:[0],at:0,start:Date.now(),deadline:mode==='Exam'?Date.now()+minutes*60000:0,penalty:s.settings.penalty};last=null;save();location.hash='Session';render()}
function result(t){let qs=items(t),r=score(qs,t.answers,t.penalty);return '<div class="hero"><h2>'+esc(t.title)+'</h2><b>'+r.marks+' / '+qs.length+' marks</b> · '+r.accuracy+'% accuracy</div><p>'+r.right+' correct · '+r.wrong+' incorrect · '+r.blank+' skipped · '+Math.round(100*r.attempted/qs.length)+'% attempted · '+Math.round((t.end-t.start)/1000)+' seconds</p><p>Positive '+r.right+' · deduction '+(r.wrong*t.penalty).toFixed(2)+'</p>'+qs.map((q,i)=>'<details><summary>'+ (i+1)+'. '+esc(promptText(q))+'</summary><p>Your answer: '+esc(q.options[t.answers[i]]??'Skipped')+'</p>'+explain(q)+mark(q)+'</details>').join('')}
function promptText(q){return s.settings.lang==='తెలుగు'?(q.te||q.q+' · English only'):q.q}
function explain(q){return '<p><b>'+esc(q.options[q.key])+'</b></p><p>'+esc(s.settings.lang==="తెలుగు"&&q.whyTe?q.whyTe:q.why)+'</p><small>'+esc(q.source)+'</small>'}
function mark(q){return btn(s.stars.includes(q.id)?'★ Bookmarked':'☆ Bookmark','star',q.id)+note(q.id)}
function note(id){return '<label>Personal note<textarea data-note="'+esc(id)+'">'+esc(s.notes[id])+'</textarea></label>'}
function finish(){const t=s.active;if(!t)return;t.end=t.deadline?Math.min(Date.now(),t.deadline):Date.now();s.history.push(t);for(const topic of new Set(items(t).map(q=>q.topic))){const rows=items(t).map((q,i)=>({q,a:t.answers[i]})).filter(x=>x.q.topic===topic&&x.a!=null);if(!rows.length)continue;const prev=s.revision[topic],stage=stats(rows).p<80?0:Math.min(4,(prev?.stage??-1)+1);s.revision[topic]={stage,date:t.end+[1,3,7,15,30][stage]*86400000}}last=t;s.active=null;save();location.hash='Results';render()}
function session(){let t=s.active;if(!t)return '<p>No active session.</p>'+btn('Choose practice','go','Practice');let i=t.at,q=byId[t.ids[i]],learn=t.mode==='Learn';return '<div class="row"><b>'+esc(t.title)+'</b><span class="clock" id="clock"></span></div>'+card('Question '+(i+1)+' of '+t.ids.length,'<small>'+esc(label(q))+'</small><h2>'+esc(promptText(q))+'</h2>'+q.options.map((o,j)=>btn(String.fromCharCode(65+j)+'. '+o,'answer',j,'option '+(t.answers[i]===j?'sel':''))).join('')+(learn&&t.answers[i]!=null?explain(q):'')+btn(t.flags.includes(i)?'Unmark review':'Mark for review','flag')+' '+btn('Clear response','clear')+' '+btn(s.stars.includes(q.id)?'★ Saved':'☆ Bookmark','star',q.id))+'<div class="row">'+btn('Previous','jump',Math.max(0,i-1))+btn('Save and next','jump',Math.min(i+1,t.ids.length-1),'primary')+btn('Submit session','finish')+'</div><details><summary>Question navigator</summary><p>✓ Answered · ○ Visited · ⚑ Review</p><div class="palette">'+t.ids.map((_,j)=>btn((t.flags.includes(j)?'⚑':t.answers[j]!=null?'✓':t.visited.includes(j)?'○':'')+(j+1),'jump',j,t.flags.includes(j)?'flag':t.answers[j]!=null?'answered':'')).join('')+'</div></details>'}
const learnLink=(subject,topic)=>'#Learn/'+encodeURIComponent(subject)+(topic?'/'+encodeURIComponent(topic):'');
const reviewLink=subject=>'#Quick%20Review/'+encodeURIComponent(subject);
const countLabel=(count,label)=>count+' '+label+(count===1?'':'s');

function formulaList(formulas){
 return '<dl class="formula-list">'+formulas.map(([name,formula])=>
  '<div><dt>'+esc(name)+'</dt><dd>'+esc(formula)+'</dd></div>'
 ).join('')+'</dl>';
}

function chapter(topic,subject,open){
 const reference=review[subject]?.[topic];
 const qs=topicBank(topic,subject),done=s.completed.includes(topic);
 const reading=lessons[subject][topic].map(({heading,text})=>
  '<section><h3>'+esc(heading)+'</h3><p>'+esc(text)+'</p></section>'
 ).join('');
 return '<details class="chapter" data-topic="'+esc(topic)+'"'+(open?' open':'')+'><summary><span>'+esc(topic)+'</span><small>'+
  (done?'✓ Complete · ':'')+countLabel(qs.length,'drill')+'</small></summary><div class="chapter-content">'+
  (reference?.formulas?'<section class="lesson-formulas" lang="en"><h3>Exam formulas</h3><p>'+
   esc(reference.takeaway)+'</p>'+formulaList(reference.formulas)+'</section>':'')+
  '<div class="lesson-reading" lang="en">'+reading+'</div><div class="row chapter-actions">'+
  btn('Practise chapter','topic',topic,'primary')+btn(done?'Mark incomplete':'Mark complete','complete',topic)+
  '</div>'+note('chapter/'+topic)+'</div></details>';
}

function currentReading(){
 const minutes=Math.ceil(affairs.reduce((sum,[,cue,body])=>sum+(cue+" "+body).split(/\s+/).length,0)/180);
 const lines=affairs.map(([date,cue,body,source])=>{
  const url=typeof source==='number'?'https://www.pib.gov.in/PressReleasePage.aspx?PRID='+source:source;
  return '<p><small>'+esc(date)+'</small> <strong>'+esc(cue)+'</strong><br>'+esc(body)+
   ' <a class="citation" aria-label="'+esc('Source for '+cue)+'" href="'+esc(url)+'">Source ↗</a></p>';
 });
 return '<article class="lesson-reading annual" lang="en"><p>18 December 2025 – 17 December 2026 · '+lines.length+
  ' selected briefs · about '+minutes+' minutes</p><p>Read through once. On your second pass, pause at each bold phrase and say the matching place, person or number before reading on.</p>'+
  lines.join('')+'<p><strong>One last memory check</strong><br>Explain the difference between $135 and $150 for SpaceX. Name the three Hyderabad corporations, the winners of both T20 tournaments and the two countries on either side of the Strait of Hormuz.</p></article>';
}

function unresolvedMistakes(){
 const latest=new Map();
 for(const {q,a} of entries())if(a!=null)latest.set(q.id,a);
 return bank.filter(q=>latest.has(q.id)&&latest.get(q.id)!==q.key);
}

function revisionRound(){
 const mistakes=unresolvedMistakes().length;
 const steps=[
  ['8 min','Read the four priority lessons','Close each lesson and retell it in three sentences. Start with Telangana.','Learn'],
  ['7 min','Scan the current affairs headlines','Recall a detail for each bold cue. Read the explanation wherever you get stuck.','Current affairs'],
  ['5 min','Review PYQ topics','Recall the key facts before reading the reminders.','PYQs'],
  ['5 min','Refresh arithmetic','Write the percentage, profit and work formulas from memory, then check them.','Quick Review']
 ];
 return card('30-minute revision round',steps.map(([time,title,tip,route])=>
  '<p><small>'+time+'</small> · <a href="#'+encodeURIComponent(route)+'">'+title+'</a><br>'+tip+'</p>').join('')+
  '<p><small>5 min</small> · Test yourself. Repeat missed facts tonight and again tomorrow morning.</p>'+
  (s.active?btn('Resume session','go','Session','primary'):btn(mistakes?'Retry up to 5 mistakes':'Try 5 mixed questions','sprint','','primary')));
}

function guideLinks(){
 return '<h2>Study first</h2><ul class="subject-grid">'+guides.map(g=>
  '<li><a class="subject-card" href="'+learnLink(g.subject,g.title)+'"><small>'+esc(g.subject)+
  '</small><div class="subject-title"><h2>'+esc(g.title)+'</h2><span aria-hidden="true">→</span></div></a></li>'
 ).join('')+'</ul><a class="lesson-link" href="#PYQs">What to revise from past papers →</a><h2>All subjects</h2>';
}

function guideReading(g,open){
 return '<details class="chapter"'+(open?' open':'')+'><summary><span>'+esc(g.title)+
  '</span><small>Study first</small></summary><div class="chapter-content lesson-reading" lang="en">'+
  g.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'<p><strong>Recall first</strong> · Look away and explain the sequence in your own words. Then check these points.</p><p><strong>Remember for the exam</strong><br>'+
  esc(g.recall)+'</p>'+note('guide/'+g.title)+'</div></details>';
}

function pastTopics(){
 return '<p class="page-intro">Short on time? Read these points first. They come from selected items in the 28 August 2022 constable preliminary paper, Series B. One paper cannot predict topic frequency.</p>'+
  guides.map(g=>card(g.title,'<small>'+esc(g.subject)+' · Paper items '+esc(g.refs)+'</small><div class="lesson-reading" lang="en"><p>'+
   esc(g.focus)+'</p><p><strong>Revise</strong> · '+esc(g.recall)+'</p></div><a class="lesson-link" href="'+
   learnLink(g.subject,g.title)+'">Read the short lesson →</a>')).join('')+
  '<a class="lesson-link" href="#Previous%20papers">Paper sources →</a>';
}

function learn(openTopic){
 if(!learnSubject){
  return guideLinks()+'<p class="page-intro">Choose a subject to read its lessons and practise what you learn.</p>'+
   '<ul class="subject-grid" aria-label="Subjects">'+subjects.map(subject=>{
    const subjectTopics=topics.filter(topic=>topicBank(topic,subject).length);
    const completed=subjectTopics.filter(topic=>s.completed.includes(topic)).length;
    return '<li><a class="subject-card" href="'+learnLink(subject)+'"><div class="subject-title"><h2>'+esc(subject)+
     '</h2><span aria-hidden="true">→</span></div><p>'+countLabel(subjectTopics.length,'topic')+' · '+completed+
     ' complete</p><progress max="'+subjectTopics.length+'" value="'+completed+'" aria-label="Topics completed"></progress></a></li>';
   }).join('')+'</ul>';
 }
 return '<p class="page-intro">Open a topic to read the lesson, take notes or start a practice drill.'+
  (s.settings.lang==='తెలుగు'?' Lessons are in English.':'')+'</p>'+
  '<label class="chapter-search">Search topics<input type="search" id="search" value="'+esc(filter)+
  '" placeholder="Search lesson titles and text"></label><section id="chapters" aria-label="Topics">'+chapters(openTopic)+'</section>';
}

function chapters(openTopic){
 const query=filter.trim().toLowerCase();
 const guide=guides.find(g=>g.subject===learnSubject && [g.title,g.recall,...g.paragraphs].join(' ').toLowerCase().includes(query));
 const reading=guide?guideReading(guide,guide.title===openTopic):'';
 return reading+topics.filter(topic=>{
  const sections=lessons[learnSubject][topic];
  const reference=review[learnSubject]?.[topic];
  return sections && (topic.toLowerCase().includes(query)||sections.some(({heading,text})=>
   heading.toLowerCase().includes(query)||text.toLowerCase().includes(query)
  )||reference?.formulas?.flat().some(text=>text.toLowerCase().includes(query)));
 }).map(topic=>chapter(topic,learnSubject,topic===openTopic)).join('')||'<p class="empty-state">No topics match your search.</p>';
}
function quickReview(subject){
 const subjects=Object.keys(review);
 const selected=Object.hasOwn(review,subject)?subject:subjects[0];
 return '<p class="page-intro">Scan exam formulas and key facts by subject.</p>'+
  '<div class="review-filters" role="group" aria-label="Review subject">'+subjects.map(name=>
   '<a href="'+reviewLink(name)+'"'+(name===selected?' aria-current="true"':'')+'>'+esc(name)+'</a>'
  ).join('')+'</div><h2>'+esc(selected)+'</h2><div class="review-grid" lang="en">'+
  Object.entries(review[selected]).map(([topic,{takeaway,formulas}])=>
   card(topic,'<p>'+esc(takeaway)+'</p>'+(formulas?formulaList(formulas):'')+
    '<a class="lesson-link" href="'+learnLink(selected,topic)+'">Read lesson <span aria-hidden="true">→</span></a>')
  ).join('')+'</div>';
}

function applyTheme(){
 document.documentElement.dataset.theme=s.settings.dark?'dark':'light';
 document.querySelector('meta[name="theme-color"]').content=s.settings.dark?'#111923':'#f4f6fa';
 themeToggle.setAttribute('aria-checked',String(s.settings.dark));
 themeToggle.disabled=false;
}

themeToggle.onclick=()=>{
 s.settings.dark=!s.settings.dark;
 applyTheme();
 save();
};

function activityReport(){
 const rows=entries(),all=rows.filter(x=>x.a!=null),seen=new Set(),first=[],again=[];
 for(const x of all){(seen.has(x.q.id)?again:first).push(x);seen.add(x.q.id)}
 const history=s.history.slice(-10),days=new Set(s.history.map(t=>new Date(t.end).toLocaleDateString('en-CA')));
 let streak=0,d=new Date();if(!days.has(day()))d.setDate(d.getDate()-1);
 while(days.has(d.toLocaleDateString('en-CA'))){streak++;d.setDate(d.getDate()-1)}
 const weekly=Array.from({length:7},(_,i)=>{let date=new Date();date.setDate(date.getDate()-6+i);let key=date.toLocaleDateString('en-CA'),n=all.filter(x=>new Date(x.t.end).toLocaleDateString('en-CA')===key).length;return '<details><summary>'+esc(key)+' · '+n+' responses</summary><progress max="'+Math.max(n,s.settings.goal)+'" value="'+n+'"></progress> Daily goal '+s.settings.goal+'</details>'}).join('');
 return card('Study activity',streak+' day streak · '+Math.round(s.history.reduce((a,t)=>a+t.end-t.start,0)/60000)+' elapsed session minutes'+weekly)+card('First and repeat attempts',stats(first).p+'% on '+first.length+' first attempts · '+stats(again).p+'% on '+again.length+' repeat attempts')+card('Recent score trend',history.map(t=>{let r=score(items(t),t.answers,t.penalty);return '<details><summary>'+esc(t.title)+' · '+r.marks+' / '+t.ids.length+'</summary><progress max="100" value="'+r.accuracy+'"></progress>'+r.accuracy+'% accuracy</details>'}).join('')||'Complete a session to see your trend.')
}
function render(){
 const [route,subject,openTopic]=location.hash.slice(1).split('/').map(part=>{
  try{return decodeURIComponent(part)}catch{return ''}
 });
 page=[...pages,'Session','Results'].includes(route)?route:'Dashboard';
 const selected=page==='Learn'&&subjects.includes(subject)?subject:null;
 if(selected!==learnSubject||openTopic)filter='';
 learnSubject=selected;
 const settings=s.settings;
 applyTheme();
 document.body.style.fontSize=settings.size+'px';
 nav.innerHTML=pages.map((p,i)=>'<a'+(p===page?' aria-current="page"':'')+
  ' href="#'+encodeURIComponent(p)+'">'+esc(settings.lang==='తెలుగు'?te[i]:p)+'</a>').join('');
 const rows=entries(),total=stats(rows),active=s.active;
 let h='';
switch(page){
case 'Dashboard':{let days=Math.ceil((new Date(settings.date+'T00:00:00')-new Date(new Date().toDateString()))/86400000);h=revisionRound()+'<div class="hero"><small>YOUR NEXT SESSION</small><h2>'+esc(active?active.title:plan()[0]||'Mixed revision')+'</h2><p>'+Math.max(0,days)+' days to your target (board date tentative) · '+settings.goal+' questions per day</p>'+btn(active?'Resume session':'Start practice',active?'go':'topic',active?'Session':plan()[0]||topics[0],'primary')+'</div><div class="grid">'+[['Attempts',total.n],['Unique questions',new Set(rows.filter(x=>x.a!=null).map(x=>x.q.id)).size],['Accuracy',total.p+'%']].map(([k,v])=>card(k,'<b class="metric">'+v+'</b>')).join('')+'</div>'+card('Chapter progress',s.completed.length+' of '+topics.length+' available chapters complete<progress value="'+s.completed.length+'" max="'+topics.length+'"></progress>')+card('Recent sessions',s.history.slice(-5).reverse().map(t=>btn(t.title+' · '+score(items(t),t.answers,t.penalty).marks+' marks','review',s.history.indexOf(t))).join(' ')||'Your first submitted session will appear here.');break}
case 'PYQs':h=pastTopics();break;
case 'Learn':h=learn(openTopic);break;
case 'Quick Review':h=quickReview(subject);break;
case 'Practice':case 'Mock tests':h=(page==='Mock tests'?papers.map((p,i)=>card(p.title,p.minutes+' minutes · original revision paper '+btn('Begin paper','paper',i))).join(''):'')+card(page==='Practice'?'Build a practice session':'Timed sectional or mixed mock','<label>Subject'+sel('subject',['All subjects',...subjects])+'</label><label>Chapter'+sel('topic',['All chapters',...topics])+'</label><label>Difficulty'+sel('level',['Any','Easy','Moderate'])+'</label><label>Question pool'+sel('pool',['All','Mistakes','Unattempted','Bookmarks','Weak topics'])+'</label><label>Questions<input type="number" id="count" value="'+(page==='Practice'?10:25)+'" min="1" max="'+bank.length+'"></label><label>Mode'+sel('mode',page==='Practice'?['Learn','Exam']:['Exam'])+'</label><label>Exam time in minutes<input type="number" id="minutes" value="'+(page==='Practice'?10:23)+'" min="1" max="360"></label>'+btn('Start session','start','','primary'))+'<p>Available pool: '+bank.length+' original questions. Numerical drills share methods across different inputs. Mixed mocks use this pool and have no official subject weighting.</p>';break;
case 'Previous papers':h=card('Board papers and answer keys','<p>Use the board’s recruitment archive for official releases. This edition contains original practice only.</p><a href="'+board+'">Open recruitment board ↗</a><p><a href="https://merupulu.com/wp-content/uploads/2022/08/ts-constables-questionpaper-B-series-2022-time-557_watermark.pdf">28 August 2022 preliminary paper (external scan) ↗</a></p><a href="https://previousyearquestions.app/tslprb/2022/">2022 final key archive (match booklet code) ↗</a>');break;
case 'Current affairs':h=currentReading();break;
case 'Revision':h=card('Due for revision',due().map(t=>btn(t,'topic',t)).join(' ')||'No topics due today.')+card('Mistake notebook',rows.filter(x=>x.a!=null&&x.a!==x.q.key).length+' incorrect responses. '+btn('Reattempt mistakes','mistakes'))+card('Bookmarked questions',s.stars.map(id=>'<details><summary>'+esc(byId[id].q)+'</summary>'+explain(byId[id])+mark(byId[id])+'</details>').join('')||'Bookmark a question during practice to keep it here.')+'<h2>Quick recall</h2>'+topics.map(t=>'<details><summary>'+esc(topicBank(t)[0].q)+'</summary>'+explain(topicBank(t)[0])+'</details>').join('');break;
case 'Study planner':h='<p>'+settings.hours+' hours available per day · daily goal '+settings.goal+' questions. Missed chapters stay eligible on the next day.</p>'+Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()+i);let date=d.toLocaleDateString('en-CA'),list=plan(),t=list[i%list.length];return card(d.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'}),t?'<b>'+esc(t)+'</b><p>Read the lesson in Learn, solve up to '+Math.min(settings.goal,topicBank(t).length)+' available drills, then review errors.</p>'+btn('Open practice','topic',t)+' '+btn(s.tasks[date+'|'+t]?'Completed ✓':'Mark task done','task',date+'|'+t):'Review bookmarked material.')}).join('');break;
case 'Analytics':h=activityReport()+'<p>Lifetime accuracy '+total.p+'% · Last 50 attempted '+stats(rows.filter(x=>x.a!=null).slice(-50)).p+'%. Topic recommendations start after five responses.</p>'+[...subjects,...topics].map(t=>{let r=stats(rows.filter(x=>x.q.subject===t||x.q.topic===t));return r.n?card(t,r.n+' attempts · '+r.p+'% accuracy<progress max="100" value="'+r.p+'"></progress>'+(r.n>=5&&r.p<70?btn('Revise this area','go','Learn'):'')):''}).join('')+btn('Export scores CSV','csv');break;
case 'Physical tests':h=card('2026 Civil and equivalent posts','<p>Run → height measurement → long jump and shot put. Men: 1,600 m in 7:15 (ex-servicemen 9:30). Women: 800 m in 5:20. Run performance counts for codes 22, 23 and 25.</p><p>Standard height: men 167.6 cm, women 152.5 cm. Specified tribal candidates from listed Agency Areas: 160 and 150 cm respectively. See page 28 for the applicable districts and post codes.</p><p>Long jump: men 4 m, ex-servicemen 3.5 m, women 2.5 m. Shot put: men 6 m with 7.26 kg, women 4 m with 4 kg.</p><a href="'+pdf+'#page=27">Official standards ↗</a>')+card('Run log','<label>Distance'+sel('distance',['1600 m','800 m'])+'</label><label>Time in seconds<input id="seconds" type="number" min="1"></label>'+btn('Save run','run')+s.runs.slice(-10).reverse().map(r=>'<p>'+esc(r.join(' · '))+'</p>').join(''));break;
case 'Settings':h=card('Study preferences','<label>Target date<input id="date" type="date" value="'+esc(settings.date)+'"></label><label>Daily questions<input id="goal" type="number" min="1" max="500" value="'+settings.goal+'"></label><label>Daily study hours<input id="hours" type="number" min=".25" max="24" step=".25" value="'+settings.hours+'"></label><label>Focus subject'+sel('weak',[settings.weak,...subjects.filter(t=>t!==settings.weak)])+'</label><label>Navigation language'+sel('lang',[settings.lang,settings.lang==='English'?'తెలుగు':'English'])+'</label><p>Telugu is available for numerical and reasoning drills. Other material is marked English only.</p><label>Wrong-answer deduction per mark<input id="penalty" type="number" min="0" max="1" step=".01" value="'+settings.penalty+'"></label><label>Text size<input id="size" type="number" min="15" max="26" value="'+settings.size+'"></label>'+btn('Save preferences','prefs','','primary'))+card('Device backup','<p>Progress stays in this browser. Clearing site data can erase it. Export a backup regularly.</p>'+btn('Export JSON','backup')+' <label>Restore JSON<input id="import" type="file" accept=".json"></label>'+btn('Reset progress','reset'))+card('Exam profile','<p>Rc No. 189/Rect./Rect-2/2026, 29 July. PWT: 200 questions, 200 marks, 180 minutes. Correct +1, wrong −0.2, blank 0. Minimum: OC/EWS 30%, BC 25%, SC/ST/ex-servicemen/home guards 20%.</p><p>FWE: 200 questions, 180 minutes. Maximum 200 for codes 21/26/27/28 and 100 for 22/23/25. Minimum: OC/EWS 40%, BC 35%, SC/ST/ex-servicemen 30%. Personality topics appear in the final. The app scores custom practice per question.</p><a href="'+pdf+'">Read the official notification ↗</a><p>Intermediate or equivalent by 29 July 2026. Code 26 also requires a valid LMV licence by that date. See paragraph 15 for category and post details. Age limits changed twice after the July notice.</p><a href="https://doc.tgprb.in/Supplementary+Notification+2026++dated+15-08-2026.pdf">15 August amendment ↗</a> · <a href="https://www.tgprb.in/SI_PC_2026/Second%20Supplementary%20Notification%202026%20%20dated10%20Sep%202026.pdf">10 September amendment ↗</a>');break;
case 'Session':h=session();break;case 'Results':h=last?result(last):s.history.length?result(s.history.at(-1)):'No completed test yet.';break}
const breadcrumb=learnSubject?'<a class="back-link" href="#Learn">← All subjects</a>':'';
app.innerHTML=breadcrumb+'<h1 id="page-title" tabindex="-1">'+esc(learnSubject||page)+'</h1>'+h;tick()}
function tick(){let t=s?.active;if(!t?.deadline)return;if(Date.now()>=t.deadline){finish();return}let el=document.querySelector('#clock'),v=Math.ceil((t.deadline-Date.now())/1000);if(el)el.textContent=Math.floor(v/60)+':'+String(v%60).padStart(2,'0')}
function download(name,body,type){let a=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
const field=id=>document.getElementById(id).value;
function validInputs(){return [...app.querySelectorAll('input[type=number],input[type=date]')].every(x=>{x.required=true;return x.reportValidity()})}
function pool(type){let rows=entries(),wrong=new Set(rows.filter(x=>x.a!=null&&x.a!==x.q.key).map(x=>x.q.id)),seen=new Set(rows.filter(x=>x.a!=null).map(x=>x.q.id));let weak=new Set(topics.filter(t=>{let r=stats(rows.filter(x=>x.q.topic===t));return r.n>=5&&r.p<70}));return bank.filter(q=>type==='Mistakes'?wrong.has(q.id):type==='Bookmarks'?s.stars.includes(q.id):type==='Unattempted'?!seen.has(q.id):type==='Weak topics'?weak.has(q.topic):true)}
app.onclick=async e=>{const b=e.target.closest('button');if(!b)return;let {act,v}=b.dataset,t=s.active;
if(t?.deadline&&Date.now()>=t.deadline){finish();return}
switch(act){
case 'go':location.hash=v;return;
case 'topic':start(topicBank(v,learnSubject),s.settings.goal,'Learn',v,0);return;
case 'paper':{let p=papers[+v];start(p.ids.map(id=>byId[id]),p.ids.length,'Exam',p.title,p.minutes)}return;
case 'sprint':{
 const missed=unresolvedMistakes();
 start(missed.length?missed:bank,5,'Learn',missed.length?'Mistake review':'Mixed recall',0);
 return;
}
case 'start':if(!validInputs())return;{let list=pool(field('pool')).filter(q=>(field('subject')==='All subjects'||q.subject===field('subject'))&&(field('topic')==='All chapters'||q.topic===field('topic'))&&(field('level')==='Any'||q.level===field('level')));start(list,+field('count'),field('mode'),field('topic')!=='All chapters'?field('topic'):field('subject')==='All subjects'?'Mixed practice':field('subject'),+field('minutes'))}return;
case 'mistakes':start(pool('Mistakes'),25,'Learn','Mistake review',0);return;
case 'answer':if(t.mode==='Learn'&&t.answers[t.at]!=null)return;t.answers[t.at]=+v;break;
case 'clear':if(t.mode==='Learn'&&t.answers[t.at]!=null){alert('The submitted learning response is recorded.');return}t.answers[t.at]=null;break;
case 'jump':t.at=+v;if(!t.visited.includes(+v))t.visited.push(+v);break;
case 'flag':t.flags=t.flags.includes(t.at)?t.flags.filter(i=>i!==t.at):[...t.flags,t.at];break;
case 'finish':if(confirm('Submit and view results?'))finish();return;
case 'review':last=s.history[+v];location.hash='Results';return;
case 'star':s.stars=s.stars.includes(v)?s.stars.filter(x=>x!==v):[...s.stars,v];break;
case 'complete':{
 s.completed=s.completed.includes(v)?s.completed.filter(x=>x!==v):[...s.completed,v];
 const details=b.closest('.chapter');
 const summary=details.querySelector('summary small');
 const done=s.completed.includes(v);
 summary.textContent=(done?'✓ Complete · ':'')+countLabel(topicBank(v,learnSubject).length,'drill');
 b.textContent=done?'Mark incomplete':'Mark complete';
 await save();
 return;
}
case 'task':s.tasks[v]=!s.tasks[v];break;
case 'run':if(!validInputs())return;s.runs.push([day(),field('distance'),field('seconds')+' s']);break;
case 'prefs':if(!validInputs())return;for(let k of ['date','weak','lang'])s.settings[k]=field(k);for(let k of ['size','penalty','hours','goal'])s.settings[k]=+field(k);break;
case 'backup':download('study-desk-backup.json',JSON.stringify(s),'application/json');return;
case 'csv':download('study-desk-scores.csv',['Session,Questions,Correct,Incorrect,Skipped,Net marks,Accuracy',...s.history.map((t,i)=>{let r=score(items(t),t.answers,t.penalty);return [i+1,t.ids.length,r.right,r.wrong,r.blank,r.marks,r.accuracy].join(',')})].join('\n'),'text/csv');return;
case 'reset':if(!confirm('Erase all study progress on this device?'))return;s=fresh();last=null;break;
default:return}await save();render()};
app.oninput=e=>{if(e.target.id==='search'){filter=e.target.value;document.querySelector('#chapters').innerHTML=chapters()}if(e.target.dataset.note){s.notes[e.target.dataset.note]=e.target.value;save()}};
function validBackup(v){
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),idx=(x,n)=>Number.isInteger(x)&&x>=0&&x<n,range=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
const test=t=>obj(t)&&Array.isArray(t.ids)&&t.ids.length>0&&t.ids.every(id=>typeof id==="string"&&Object.hasOwn(byId,id))&&Array.isArray(t.answers)&&t.answers.length===t.ids.length&&t.answers.every(a=>a===null||idx(a,4))&&idx(t.at,t.ids.length)&&[t.visited,t.flags].every(l=>Array.isArray(l)&&l.every(i=>idx(i,t.ids.length)))&&Number.isFinite(t.start)&&Number.isFinite(t.deadline)&&['Exam','Learn'].includes(t.mode)&&typeof t.title==='string'&&range(t.penalty,0,1);
return obj(v)&&v.version===1&&obj(v.settings)&&/^\d{4}-\d{2}-\d{2}$/.test(v.settings.date)&&range(v.settings.hours,.25,24)&&range(v.settings.goal,1,500)&&range(v.settings.size,15,26)&&range(v.settings.penalty,0,1)&&subjects.includes(v.settings.weak)&&['English','తెలుగు'].includes(v.settings.lang)&&typeof v.settings.dark==='boolean'&&Array.isArray(v.history)&&v.history.every(t=>test(t)&&Number.isFinite(t.end))&&(v.active===null||test(v.active))&&Array.isArray(v.completed)&&v.completed.every(t=>topics.includes(t))&&Array.isArray(v.stars)&&v.stars.every(id=>Object.hasOwn(byId,id))&&obj(v.notes)&&Object.values(v.notes).every(x=>typeof x==='string')&&obj(v.tasks)&&Object.values(v.tasks).every(x=>typeof x==='boolean')&&Array.isArray(v.runs)&&v.runs.every(x=>Array.isArray(x)&&x.length===3&&x.every(y=>typeof y==='string'))&&obj(v.revision)&&Object.entries(v.revision).every(([t,r])=>topics.includes(t)&&obj(r)&&idx(r.stage,5)&&Number.isFinite(r.date))}
app.onchange=async e=>{if(e.target.id!=='import'||!e.target.files.length)return;try{const v=JSON.parse(await e.target.files[0].text());if(!validBackup(v))throw Error();if(confirm('Replace device progress with this backup?')){await db.save(v);s=v;last=null;render()}}catch{alert('Invalid or incompatible backup. Your progress is intact.')}};
try{const parts=await Promise.all(['numerical','concepts'].map(async n=>{const r=await fetch('data/'+n+'.json');if(!r.ok)throw Error(n);return r.json()}));[lessons,papers,review]=await Promise.all(['lessons','papers','review'].map(async n=>(await fetch('data/'+n+'.json')).json()));bank=parts.flat();byId=Object.fromEntries(bank.map(q=>[q.id,q]));topics=[...new Set(bank.map(q=>q.topic))];subjects=[...new Set(bank.map(q=>q.subject))];db=await openStore();s=await db.read()||fresh();window.onhashchange=()=>{
render();
const target=document.querySelector('.chapter[open] > summary')||document.querySelector('#page-title');
target?.focus();
};render();setInterval(tick,500);if('serviceWorker' in navigator){await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;document.querySelector('#storage').textContent='Available offline'}}catch{document.querySelector('#storage').textContent='Could not load app or offline files. Reopen online with browser storage enabled.'}
