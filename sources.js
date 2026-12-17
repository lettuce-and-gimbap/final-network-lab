{
const book='커뮤니케이션 연구를 위한 네트워크분석_OCR.pdf';
const pdf=(file,start,end=start)=>({file,start,end});
const note=(key,label)=>({key,label});
const entries=[
 ['9주차','매트릭스·하위집단·QAP','엣지리스트에서 행렬을 만들고, 밀도·집중도·클리크·팩션과 순열 결과를 비교합니다.',[pdf('9주차_261030.pdf',1,20),pdf(book,62,75),note('notion-1','10월 30일 강의 노트 · PDF 첨부')],'lab'],
 ['10주차','소셜데이터와 LLM','디지털 흔적, 텍스트 분석의 계보, 페르소나 추정, 쌍 단위 관측, 타당도와 윤리를 연결합니다.',[pdf('10주차.pdf',5,50),pdf(book,133,151),note('notion-2','11월 6일 강의 노트 · PDF 첨부')],'persona'],
 ['11주차','기록 수집·세션·엣지리스트','분석할 방을 정하고 TXT에서 CSV, 연속 발화와 세션 기준에서 방향 가중 관계로 넘어갑니다.',[pdf('11주차.pdf',1,15),pdf(book,29,46),note('notion-3','11월 13일 강의 노트 · PDF 첨부')],'lab'],
 ['12주차','정제·설문 문항·프롬프트','발화량 기준, 세션 민감도, 문항 평균, 역할·입력·작업·출력·제약과 판단불가 규칙을 확인합니다.',[pdf('12주차.pdf',3,26),note('notion-4','11월 20일 강의 노트 · PDF 첨부')],'persona'],
 ['13주차','구조·중심성·속성행렬·QAP','전체 지표와 노드 지표를 구분하고, 노드 속성을 쌍 행렬로 바꿔 r·b·β·p를 보고합니다.',[pdf('13주차.pdf',1,13),pdf(book,52,62),pdf(book,74,75)],'regression'],
 ['14주차','결과 해석과 스토리텔링','방향·계량 여부에 따라 중심성이 달라지는 이유, 활동량과 응집 집단의 차이, 시간대와 질문자 효과를 비교합니다.',[note('notion-5','12월 4일 Notion 강의 노트 · 슬라이드별 정리'),pdf('강의계획서_2026.pdf',4)],'cases'],
 ['기초','노드·엣지·관계 정의·분석 단위','이진과 계량, 방향성과 상호성, 에고와 전체, 일원과 이원, 속성과 관계를 구분합니다.',[pdf('3주차.pdf',1,23),pdf(book,27,46),note('notion-6','9월 18일 강의 노트 · PDF 첨부'),note('notion-7','Notion 교재 2장 해당 절')],'lab'],
 ['기초','연결정도 중심성 · 내향·외향','직접 닿는 상대를 셉니다. 계량 강도는 Weight 합으로, 차수는 상대 수로 보고합니다.',[pdf('5주차.pdf',2,8),pdf(book,52,54),note('notion-8','Notion 교재 2장 해당 절')],'lab'],
 ['기초','근접 중심성 · 거리·도달 가능성','최단거리의 합을 사용합니다. 방향과 도달하지 못하는 상대의 처리 기준을 확인하세요.',[pdf('5주차.pdf',9,13),pdf(book,54,55),note('notion-9','Notion 교재 2장 해당 절')],'lab'],
 ['기초','매개 중심성 · 최단경로와 가교','여러 최단경로가 있으면 해당 노드를 지나는 비율을 더합니다. 다른 무리를 이어 주는 위치를 설명합니다.',[pdf('5주차.pdf',14,18),pdf(book,55,56),pdf('매개중심성_방향성별_계산과_연습문제.pdf',1),note('notion-10','Notion 교재 2장 해당 절')],'lab'],
 ['기초','아이겐벡터 중심성 · 중요한 이웃','중심성이 높은 이웃과 연결된 위치를 반영합니다. 연결 수, 연결 강도, 이웃의 위치는 다른 정보입니다.',[pdf('5주차.pdf',19,23),pdf(book,56,57),note('notion-11','10월 2일 중심성 강의 노트 · PDF 첨부')],'concept'],
 ['기초','밀도·집중도·지니 계수·상호성','연결의 보편성, 중심성이 몰리는 정도, 분포의 불평등, 서로 연결하는 비율을 따로 읽습니다.',[pdf('5_1주차.pdf',1,7),pdf(book,59,62),pdf('13주차.pdf',4,5),note('notion-12','Notion 교재 2장 해당 절')],'lab'],
 ['기초','컴포넌트·클리크·팩션·등위성','경로로 이어진 컴포넌트, 완전 연결 집단, 집단 분할, 관계에서 비슷한 위치를 구분합니다.',[pdf('7주차.pdf',2,12),pdf(book,62,73),note('notion-13','Notion 교재 2장 해당 절'),note('notion-14','Notion 교재 2장 해당 절')],'lab'],
 ['기초','가설검정 · 유유상종과 영향','같은 노드의 관계행렬을 비교하고, 비슷한 사람이 연결됐다는 관찰에서 선택·영향을 구별합니다.',[pdf('7주차.pdf',13,20),pdf(book,74,76),note('notion-15','Notion 교재 2장 해당 절')],'regression'],
 ['연습','중간고사 복습·과제 1·2','중심성 계산을 먼저 풀고, 밀도·하위집단·QAP 과제와 이어서 비교합니다.',[pdf('중심성_연습문제_15문항.pdf',1),pdf('소네마_중간고사_모의고사_문제집_5세트_v3.pdf',1),pdf('소네마_중간고사_모의고사_해설서_5세트_v3.pdf',1),pdf('소네마 과제 1 & 2.pdf',1,4),note('notion-16','10월 16일 중간고사 대비 강의 노트')],'exam'],
 ['교재','교재 전체와 장별 Notion 색인','1장은 관계적 관점, 2장은 분석 방법, 3장은 적용 사례, 4장은 소셜데이터와 의미연결망입니다.',[pdf(book,8,25),pdf(book,26,80),pdf(book,81,132),pdf(book,133,151),note('notion-17','Notion 교재 전체 키워드 색인'),note('notion-18','Notion 과목 자료 모음')],'concept']
];
const library=el('source-library');
library.innerHTML='<p>주차, 개념, 자료명으로 찾으세요. 쪽수는 PDF 뷰어에서 보이는 순서입니다. Notion 링크에는 기존 접근 권한이 적용됩니다.</p><label for="source-search">자료 검색</label><input id="source-search" type="search" placeholder="예: 매개, 14주차, QAP"><label for="source-group">자료 분류</label><select id="source-group"></select><details><summary>내 PDF 연결</summary><p>과목 폴더의 PDF를 여러 개 고르면 이 브라우저에 보관합니다. 연결한 파일은 공개 사이트나 서버로 전송되지 않습니다. 휴대폰에서는 Notion 첨부를 열거나 기기에 있는 PDF를 연결할 수 있습니다.</p><input id="source-files" type="file" accept="application/pdf,.pdf" multiple><button id="source-clear" type="button">이 기기의 PDF 연결 지우기</button><p id="source-status" role="status"></p></details><div id="source-list"></div><dialog id="source-reader" aria-labelledby="source-title"><button id="source-close" type="button">닫기</button><h2 id="source-title"></h2><p><a id="source-external" target="_blank" rel="noopener">새 탭에서 PDF 열기</a></p><iframe id="source-frame" title="PDF 원문 미리보기"></iframe></dialog>';
el('source-group').innerHTML=['전체',...new Set(entries.map(row=>row[0]))].map(v=>'<option>'+v+'</option>').join('');
const linkSetup=document.createElement('details');
linkSetup.innerHTML='<summary>개인 원문 연결 상태</summary><p>개인 연결 주소로 앱을 처음 열면 Drive와 Notion 원문 버튼이 활성화됩니다. 원문을 누르면 각 서비스에서 로그인 여부와 파일 접근 권한을 확인합니다. 이전 연결 파일도 사용할 수 있습니다.</p><input id="notion-link-file" type="file" accept="application/json,.json"><button id="notion-link-clear" type="button">이 기기의 개인 원문 연결 지우기</button><p id="notion-link-status" role="status"></p>';
el('source-list').before(linkSetup);
let privateLinks={};
const allowedKeys=new Set(entries.flatMap(row=>row[3].flatMap(ref=>ref.key?[ref.key]:[])));
const allowedPdfs=new Set(entries.flatMap(row=>row[3].flatMap(ref=>ref.file?[ref.file]:[])));
let driveLinks={};
function safeDrive(data){
  return Object.fromEntries(Object.entries(data??{}).filter(([name,id])=>
    allowedPdfs.has(name)&&typeof id==='string'&&/^[a-zA-Z0-9_-]{15,100}$/.test(id)
  ));
}
function safeLinks(data){
  return Object.fromEntries(Object.entries(data??{}).filter(([key,url])=>
    allowedKeys.has(key)&&typeof url==='string'&&/^https:\/\/app\.notion\.com\/p\/[a-f0-9]{32}(#[a-f0-9]{32})?$/.test(url)
  ));
}
try{privateLinks=safeLinks(JSON.parse(load('sna-private-source-links','{}')))}catch{}
try{driveLinks=safeDrive(JSON.parse(load('sna-private-drive-links','{}')))}catch{}
function showLinkCount(){el('notion-link-status').textContent='이 기기에 연결된 Notion 원문 '+Object.keys(privateLinks).length+'개 · Drive PDF '+Object.keys(driveLinks).length+'개'}
async function connectFromLink(){
  const match=location.hash.match(/^#sources\/connect\/([\w-]+)$/);
  if(!match)return;
  try{
    const encoded=match[1].replace(/-/g,'+').replace(/_/g,'/');
    const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const packet=await new Response(stream).json();
    privateLinks=safeLinks(packet.notion);
    driveLinks=safeDrive(packet.drive);
    save('sna-private-source-links',JSON.stringify(privateLinks));
    save('sna-private-drive-links',JSON.stringify(driveLinks));
    location.replace('#sources');
    showLinkCount();render();
  }catch{el('notion-link-status').textContent='개인 원문 연결 링크를 다시 확인해 주세요.'}
}
el('notion-link-file').onchange=async event=>{
  const file=event.target.files[0];
  if(!file)return;
  try{
    const next=safeLinks(JSON.parse(await file.text()));
    if(!Object.keys(next).length)throw Error();
    privateLinks=next;
    save('sna-private-source-links',JSON.stringify(privateLinks));
    showLinkCount();render();
  }catch{el('notion-link-status').textContent='자료실용 Notion 링크 파일을 확인해 주세요.'}
};
el('notion-link-clear').onclick=()=>{
  privateLinks={};save('sna-private-source-links','{}');
  driveLinks={};save('sna-private-drive-links','{}');
  el('notion-link-file').value='';
  showLinkCount();render();
};
showLinkCount();
let db, activeUrl;
const files=new Map();
const reader=el('source-reader');
function render(){
  const query=el('source-search').value.trim().toLowerCase();
  const group=el('source-group').value;
  const results=entries.filter(row=>(group==='전체'||group===row[0])&&JSON.stringify(row).toLowerCase().includes(query));
  el('source-list').innerHTML=results.map(([tag,title,summary,refs,target])=>'<article class="card"><span class="tag">'+tag+'</span><h3>'+title+'</h3><p>'+summary+'</p><ul>'+refs.map(ref=>ref.key?
    '<li>'+(privateLinks[ref.key]?'<a href="'+privateLinks[ref.key]+'" target="_blank" rel="noopener">'+ref.label+'</a>':ref.label+' <span class="small muted">Notion 연결 가능</span>')+'</li>':
    '<li>'+ref.file+' · '+ref.start+(ref.end===ref.start?'':'–'+ref.end)+'쪽 '+(driveLinks[ref.file]?'<a href="https://drive.google.com/file/d/'+driveLinks[ref.file]+'/view#page='+ref.start+'" target="_blank" rel="noopener">Drive 원문 열기</a>':files.has(ref.file)?'<button type="button" data-pdf="'+ref.file+'" data-start="'+ref.start+'">원문 열기</button>':'<span class="small muted">개인 원문 연결 필요</span>')+'</li>').join('')+'</ul><a class="btn sm" href="#'+target+'">관련 학습 열기</a></article>').join('')||'<p>해당 조건의 자료가 없습니다.</p>';
}
el('source-search').oninput=render;
el('source-group').onchange=render;
el('source-files').onchange=event=>{
  for(const file of event.target.files){
    if(!file.name.toLowerCase().endsWith('.pdf'))continue;
    files.set(file.name,file);
    if(db)db.transaction('pdfs','readwrite').objectStore('pdfs').put(file,file.name);
  }
  el('source-status').textContent='이 기기에 연결된 PDF '+files.size+'개';
  render();
};
el('source-clear').onclick=()=>{
  files.clear();
  el('source-files').value='';
  if(db)db.transaction('pdfs','readwrite').objectStore('pdfs').clear();
  el('source-status').textContent='이 기기의 연결 목록을 비웠습니다.';
  render();
};
el('source-list').onclick=event=>{
  const button=event.target.closest('[data-pdf]');
  if(!button)return;
  activeUrl=URL.createObjectURL(files.get(button.dataset.pdf));
  const url=activeUrl+'#page='+button.dataset.start;
  el('source-title').textContent=button.dataset.pdf+' · '+button.dataset.start+'쪽';
  el('source-external').href=url;
  el('source-frame').src=url;
  reader.showModal();
};
el('source-close').onclick=()=>reader.close();
reader.onclose=()=>{
  el('source-frame').removeAttribute('src');
  if(activeUrl){URL.revokeObjectURL(activeUrl);activeUrl=null}
};
try{
  const request=indexedDB.open('network-lab-sources',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('pdfs');
  request.onsuccess=()=>{
    db=request.result;
    const cursor=db.transaction('pdfs').objectStore('pdfs').openCursor();
    cursor.onsuccess=()=>{
      const row=cursor.result;
      if(row){files.set(row.key,row.value);row.continue()}
      else{el('source-status').textContent='이 기기에 연결된 PDF '+files.size+'개';render()}
    };
  };
}catch{}
render();
connectFromLink();
window.addEventListener('hashchange',connectFromLink);
}
