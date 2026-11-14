import {ocllHtml,fillOcll,setupOcllPlayer} from './3x3_2.intermediate-oll.js';
const topics=[
 {id:'cross',title:'Cross',pages:[{title:'Cross'}]},
 {id:'f2l',title:'유도 F2L',pages:[{title:'유도 F2L'}]},
 {id:'oll',title:'2Look OLL',pages:[{title:'2Look OLL',menuTitle:'L·T, H·Pi',kind:'ocll',lessonPage:0},{title:'2Look OLL',menuTitle:'Sune·AntiSune, U',kind:'ocll',lessonPage:1}]},
 {id:'pll',title:'2Look PLL',pages:[{title:'2Look PLL'}]}
];
const contents=document.getElementById('contents'),topicView=document.getElementById('topic-view'),printButton=document.getElementById('print-topic');
const pagePicker=document.getElementById('topic-page-picker'),previous=document.getElementById('topic-previous'),next=document.getElementById('topic-next');
let currentTopic=null,currentPage=0;
const printSelection=new Set(topics.flatMap(topic=>topic.pages.map((_,i)=>topic.id+'/'+i)));
const ocllSimulator=setupOcllPlayer(document.getElementById('ocll-simulator'),()=>document.getElementById('face-symbols').checked);
function fillPaper(paper,topic,n,i,interactive=true){
 const page=topic.pages[i];paper.querySelector('h1').textContent=`[${n+1}단계] ${page.title}`;
 paper.querySelector('.topline span').textContent=`STEP ${String(n+1).padStart(2,'0')} / ${String(topics.length).padStart(2,'0')}`;
 paper.querySelector('.foot span:last-child').textContent=`${String(i+1).padStart(2,'0')} / ${String(topic.pages.length).padStart(2,'0')}`;
 paper.querySelector('.page-content').innerHTML=page.kind==='ocll'?ocllHtml(page.lessonPage):'<section class="empty-note"><h2>강의 내용 준비 중</h2><p>이 항목의 설명·사례 그림·공식·시뮬레이터는 추후 추가됩니다.</p></section>';
 if(page.kind==='ocll')fillOcll(paper,document.getElementById('face-symbols').checked,interactive);
}
function pageHash(index){return '#'+currentTopic.id+(index?'/'+(index+1):'');}
function showTopic(focus=false){
 ocllSimulator.close();
 const [id,pageNumber]=location.hash.slice(1).split('/'),index=topics.findIndex(topic=>topic.id===id),topic=topics[index];
 currentTopic=topic;currentPage=topic?Math.max(0,Math.min(topic.pages.length-1,(Number.parseInt(pageNumber,10)||1)-1)):0;
 contents.hidden=!!topic;topicView.hidden=!topic;
 pagePicker.disabled=!topic||topic.pages.length===1;
 document.getElementById('select-current').disabled=!topic;
 document.getElementById('contents-link').toggleAttribute('aria-current',!topic);
 if(!topic)document.getElementById('contents-link').setAttribute('aria-current','page');
 for(const link of document.querySelectorAll('.topic-tabs a')){if(link.hash==='#'+id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
 if(topic){
  fillPaper(document.querySelector('#topic-view .paper'),topic,index,currentPage);
  pagePicker.replaceChildren(...topic.pages.map((page,i)=>new Option(page.menuTitle||page.title,String(i))));pagePicker.value=String(currentPage);
  previous.disabled=currentPage===0;next.disabled=currentPage===topic.pages.length-1;
  document.getElementById('topic-counter').textContent=`${String(currentPage+1).padStart(2,'0')} / ${String(topic.pages.length).padStart(2,'0')}`;
 }else{
  pagePicker.replaceChildren(new Option('중급 목차',''));previous.disabled=true;next.disabled=true;
  document.getElementById('topic-counter').textContent='';
 }
 document.title=`${topic?topic.title+' · ':''}3×3 큐브 중급해법`;
 if(focus){document.getElementById(topic?'topic-title':'contents-title').focus({preventScroll:true});window.scrollTo(0,0);}
 resize();
}
function resize(){document.documentElement.style.setProperty('--toolbar-height',document.querySelector('.lesson-nav').offsetHeight+'px');document.documentElement.style.setProperty('--page-scale',Math.min(1.4,(innerWidth-24)/(210*96/25.4)));}
pagePicker.onchange=()=>{location.hash=pageHash(Number(pagePicker.value));};
previous.onclick=()=>{if(currentPage>0)location.hash=pageHash(currentPage-1);};
next.onclick=()=>{if(currentTopic&&currentPage<currentTopic.pages.length-1)location.hash=pageHash(currentPage+1);};
document.getElementById('face-symbols').onchange=event=>{document.documentElement.toggleAttribute('data-face-symbols',event.target.checked);if(currentTopic?.id==='oll')fillOcll(document.querySelector('#topic-view .paper'),event.target.checked);ocllSimulator.redraw();};
for(const button of document.querySelectorAll('[data-close]'))button.onclick=()=>document.getElementById(button.dataset.close).close();
document.getElementById('shortcuts').onclick=()=>document.getElementById('shortcut-dialog').showModal();
function fullscreen(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();}
document.getElementById('fullscreen').onclick=fullscreen;
function printOptions(){
 const root=document.getElementById('print-options');root.replaceChildren();
 topics.forEach((topic,n)=>{
  const group=document.createElement('fieldset'),legend=document.createElement('legend'),toggle=document.createElement('button');
  legend.append(`[${n+1}단계] ${topic.title} `);toggle.type='button';toggle.textContent='묶음 선택';legend.append(toggle);group.append(legend);
  toggle.onclick=()=>{const keys=topic.pages.map((_,i)=>topic.id+'/'+i),all=keys.every(key=>printSelection.has(key));keys.forEach(key=>all?printSelection.delete(key):printSelection.add(key));printOptions();};
  topic.pages.forEach((page,i)=>{const label=document.createElement('label'),input=document.createElement('input'),key=topic.id+'/'+i;input.type='checkbox';input.checked=printSelection.has(key);input.onchange=()=>{input.checked?printSelection.add(key):printSelection.delete(key);updatePrintCount();};label.append(input,page.menuTitle||page.title);group.append(label);});root.append(group);
 });updatePrintCount();
}
function updatePrintCount(){document.getElementById('print-count').textContent=`${printSelection.size}페이지 선택 · A4 ${printSelection.size}장`;document.getElementById('start-print').disabled=printSelection.size===0;}
function preparePrint(){
 const papers=[];
 topics.forEach((topic,n)=>topic.pages.forEach((page,i)=>{if(!printSelection.has(topic.id+'/'+i))return;const paper=document.querySelector('#topic-view .paper').cloneNode(true);fillPaper(paper,topic,n,i,false);paper.removeAttribute('aria-labelledby');for(const element of paper.querySelectorAll('[id]'))element.removeAttribute('id');papers.push(paper);}));
 document.getElementById('print-root').replaceChildren(...papers);
}
printButton.onclick=()=>{printOptions();document.getElementById('print-dialog').showModal();};
document.getElementById('select-all').onclick=()=>{topics.forEach(topic=>topic.pages.forEach((_,i)=>printSelection.add(topic.id+'/'+i)));printOptions();};
document.getElementById('select-none').onclick=()=>{printSelection.clear();printOptions();};
document.getElementById('select-current').onclick=()=>{if(!currentTopic)return;printSelection.clear();printSelection.add(currentTopic.id+'/'+currentPage);printOptions();};
document.getElementById('start-print').onclick=async()=>{preparePrint();await document.fonts.ready;document.getElementById('print-dialog').close();window.print();};
addEventListener('beforeprint',preparePrint);
addEventListener('keydown',event=>{
 if(document.querySelector('dialog[open]')||event.ctrlKey||event.metaKey||event.altKey||['SELECT','INPUT','TEXTAREA'].includes(event.target.tagName))return;
 if(['BUTTON','A'].includes(event.target.tagName)&&[' ','Enter'].includes(event.key))return;
 if(currentTopic&&['ArrowLeft','ArrowRight',' '].includes(event.key)){event.preventDefault();const index=currentPage+(event.key==='ArrowLeft'?-1:1);if(index>=0&&index<currentTopic.pages.length)location.hash=pageHash(index);}
 if(event.key.toLowerCase()==='f')fullscreen();if(event.key.toLowerCase()==='g')document.body.classList.toggle('hide-controls');
 if(event.key.toLowerCase()==='h'||event.key==='?')document.getElementById('shortcut-dialog').showModal();
});
addEventListener('hashchange',()=>showTopic(true));addEventListener('resize',resize);
showTopic();resize();
