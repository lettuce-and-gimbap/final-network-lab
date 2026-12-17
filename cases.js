{
const scenarios=[
 {
  title:'AI 개발 오픈채팅 · 소속감과 대화 상대',
  context:'한 개발방에서 A와 B가 반복해서 대화하고 C가 두 무리와 교류합니다. 점수는 가상 소속감입니다.',
  question:'소속감이 비슷한 사람끼리 대화 관계가 많은가? 활동량과 소속감을 분리해 설명할 수 있는가?',
  log:'0,A\n1,B\n2,A\n3,B\n4,C\n5,A\n40,C\n41,D\n42,E\n43,D\n44,C', scores:[5,4,3,2,2], method:'절대차',
  guide:'Y는 방향별 발화 전환 횟수, X는 소속감 절대차로 둘 수 있습니다. 음의 r은 소속감 차이가 작을수록 교류가 강한 방향과 맞습니다. C의 양쪽 연결은 중개 가능성을 보여 주지만, 그 사람이 실제로 정보를 전달했는지는 별도 증거가 필요합니다.'
 },
 {
  title:'스터디 질문방 · 누가 답변을 받는가',
  context:'과제 기간에 A와 B가 질문을 자주 올립니다. 점수는 개인별 질문 활동 수준입니다.',
  question:'질문 활동 수준이 높은 사람에게 답변이 더 많이 향하는가?',
  edges:[[2,0,3],[3,0,2],[2,1,1],[4,1,2],[4,3,1]], scores:[5,4,2,1,2],method:'수신자',
  guide:'이 사례의 A행 B열은 A가 B에게 명시적으로 답한 횟수입니다. 질문 점수를 수신자 속성으로 복제하면 답변이 향하는 쪽의 속성을 검토할 수 있습니다. 인접 발화에서 만든 방향을 쓰면 질문자→후속 발화로 의미가 달라질 수 있습니다.'
 },
 {
  title:'학과 협업 · 두 팀을 잇는 사람',
  context:'A·B는 기획팀, D·E는 개발팀, C는 두 팀을 오가는 조정자입니다. 점수는 역할 범주 코드입니다.',
  question:'발화가 가장 많은 사람과 두 팀의 경로를 이어 주는 사람이 같은가?',
  edges:[[0,1,4],[1,0,3],[1,2,1],[2,1,1],[2,3,1],[3,2,1],[3,4,3],[4,3,4]], scores:[1,1,2,3,3],method:'Identity · 동일성',
  guide:'Weight가 큰 A–B와 D–E에 주목한 뒤, 두 묶음 사이를 잇는 C의 매개중심성을 비교하세요. 컷을 2로 올리면 C의 연결이 제거됩니다. 그 변화는 관계를 남기는 규칙에서 발생합니다.'
 },
 {
  title:'지역 재난 정보 · 서로 겹치는 대응 집단',
  context:'다섯 기관의 상호 공유를 방향별로 집계했습니다. 점수는 기관 유형입니다.',
  question:'중첩된 완전 연결 집단과 배타적으로 나눈 팩션이 각각 무엇을 보여 주는가?',
  edges:[[0,1,2],[1,0,1],[0,2,2],[2,0,1],[1,2,2],[2,1,1],[2,3,2],[3,2,1],[2,4,2],[4,2,1],[3,4,2],[4,3,1]],scores:[1,1,2,3,3],method:'Identity · 동일성',
  guide:'ABC와 CDE는 C를 공유할 수 있습니다. 팩션에선 C를 한 집단에만 배정하므로 분할 비용과 동점 해를 함께 봐야 합니다. 한 노드가 겹치는 구조와 최적 분할은 다른 연구 질문에 답합니다.'
 },
 {
  title:'아침·저녁 오픈채팅 · 시간대별 교류 변화',
  context:'같은 다섯 명의 아침과 저녁 발화 순서입니다. 점수는 고정된 주제 관심 수준입니다.',
  question:'저녁 대화량이 많아질 때 연결 상대의 범위도 넓어지는가?',
  log:'0,A\n1,B\n2,A\n3,B\n4,C\n40,D\n41,E', after:'0,A\n1,B\n2,A\n3,C\n4,D\n5,A\n6,E\n7,B\n8,E\n9,D',
  scores:[5,5,3,2,1],method:'합',
  guide:'같은 ID·세션 기준을 두 시간대에 적용한 뒤 전환 수, 이진 엣지 수, 밀도 차이를 분리해 읽으세요. 관측 시간이나 참여자 범위가 달랐다면 비교 조건을 먼저 맞춥니다.'
 },
 {
  title:'언론 링크 · 출처 인용과 영향력',
  context:'다섯 매체의 기사에서 다른 매체를 출처로 언급한 횟수입니다. 점수는 가상의 발행 빈도 수준입니다.',
  question:'언급을 많이 하는 매체, 많이 언급되는 매체, 중요한 매체에게 인용되는 매체는 어떻게 다른가?',
  edges:[[0,1,3],[0,2,1],[2,1,2],[3,2,2],[4,2,1],[1,3,1]],scores:[4,3,5,2,1],method:'송신자',
  guide:'A→B를 A가 B를 인용한 방향으로 정의합니다. 외향과 내향은 능동적 출처 사용과 주목을 각각 반영합니다. 이웃의 중요성을 반영한 아이겐벡터 해석은 단순 인용 수와 다를 수 있으니 원문 자료의 방향 기준을 확인하세요.'
 }
];
function logFor(s,period='before'){
  if(period==='after'&&s.after)return s.after;
  if(s.log)return s.log;
  // Each pair is isolated to encode an observed source–target event.
  let time=0;
  return s.edges.flatMap(([a,b,count])=>Array.from({length:count},()=>{
    const pair=[time+','+ids[a],(time+1)+','+ids[b]];time+=41;return pair;
  }).flat()).join('\n');
}
function metrics(log){
  const {ties}=build(log,30,'forward',false);
  const count=ties.flat().filter(Boolean).length;
  return {ties,count,weight:ties.flat().reduce((a,b)=>a+b,0),groups:cliques(ties,false,3),bet:betweenness(ties)};
}
const workbench=el('case-workbench');
workbench.innerHTML='<p>가상 사례를 골라 연구자처럼 답해 보세요. 사례별 답은 이 브라우저에 저장됩니다.</p><label for="case-select">연구 주제</label><select id="case-select"></select><div id="case-content"></div>';
el('case-select').innerHTML=scenarios.map((s,i)=>'<option value="'+i+'">'+s.title+'</option>').join('');
el('case-select').value=load('sna-case-choice','0');
function showCase(){
  const index=+el('case-select').value;
  const s=scenarios[index];
  save('sna-case-choice',String(index));
  const prompts=[
    '왜 이 사례를 선택했나요? 개인별 점수나 전체 메시지 수만 보면 무엇이 보이지 않나요?',
    '연구 질문을 한 문장으로 써 보세요. 누가 누구와 맺는 관계인지 분명하게 적으세요.',
    '노드는 누구이고, A→B 한 건은 무엇인가요? 기간, 방향, 제외 규칙과 Weight 단위를 정하세요.',
    '무엇을 Y로 삼고, 어떤 변수를 어떤 행렬로 바꿀 건가요? 합·차·곱·송신자·수신자 중 골랐다면 다른 방식과 비교해 이유를 쓰세요.',
    '어떤 지표나 모형을 비교할 건가요? 결과를 열기 전에 어떤 셀·노드·계수가 어떻게 나올지 예상해 보세요.',
    '관찰값으로 답할 수 있는 결론은 무엇인가요? 대안 설명과 추가로 확인할 자료를 하나씩 적으세요.'
  ];
  el('case-content').innerHTML='<p>'+s.context+'</p><details><summary>출발 질문 예시 보기</summary><p>'+s.question+'</p></details>'+
    prompts.map((prompt,i)=>'<details class="case-step" '+(i===0?'open':'')+'><summary>'+(i+1)+'. '+['선정 이유','연구 질문','관계 정의','변수 설계','결과 예측','결과 해석'][i]+'</summary><label for="case-answer-'+i+'">'+prompt+'</label><textarea rows="3" id="case-answer-'+i+'"></textarea><button type="button" data-next="'+i+'">'+(i===4?'답 저장하고 결과 보기':i===5?'답 저장':'답 저장하고 다음 단계')+'</button></details>').join('')+
    '<button id="case-reveal" type="button">가상 데이터와 계산 결과 보기</button><div id="case-result" hidden></div>';
  prompts.forEach((_,i)=>{
    const field=el('case-answer-'+i);
    const key='sna-case-'+index+'-'+i;
    field.value=load(key);
    field.oninput=()=>save(key,field.value);
  });
  const reveal=()=>{
    const runs=[metrics(logFor(s)),...(s.after?[metrics(logFor(s,'after'))]:[])];
    const m=runs[0];
    const x=matrix((i,j)=>conversions[s.method](s.scores[i],s.scores[j]));
    const fit=qap(x,m.ties);
    const result=el('case-result');
    result.hidden=false;
    result.innerHTML='<h3>가상 자료의 계산 결과</h3><p>'+s.guide+'</p><p>속성값 · '+ids.map((id,i)=>id+'='+s.scores[i]).join(', ')+'</p>'+
      table(['대상','전환 및 관계 가중치 합','방향 엣지 수','이진 밀도','극대 3+ 클리크'],runs.map((r,i)=>[s.after?(i===0?'아침':'저녁'):'전체',r.weight,r.count,(r.count/20).toFixed(2),r.groups.map(g=>g.map(x=>ids[x]).join('·')).join(', ')||'없음']))+
      '<details><summary>방향 관계 행렬과 노드별 지표 보기</summary>'+runs.map((r,k)=>'<h4>'+(s.after?(k===0?'아침':'저녁'):'전체')+'</h4>'+showMatrix(r.ties)+table(['노드','내향 차수','외향 차수','내향 강도','매개중심성'],ids.map((id,i)=>[id,r.ties.filter(row=>row[i]>0).length,r.ties[i].filter(Boolean).length,r.ties.reduce((sum,row)=>sum+row[i],0),r.bet[i].toFixed(2)]))).join('')+'</details>'+
      '<p>예시 X · '+s.method+' · '+(fit?'QAP r '+fit.r.toFixed(3)+', 양측 순열 p '+fit.p.toFixed(3):'상수 셀 구조로 r을 계산할 수 없습니다.')+' '+(s.after?'아침 관계 기준. ':'')+'노드 5명의 가상 사례이므로 추론의 흐름을 연습하는 데 사용하세요.</p>'+
      '<button id="case-load" type="button">이 사례를 DCL 실습에 넣기</button>'+(s.after?'<button id="case-load-after" type="button">저녁 자료를 DCL 실습에 넣기</button>':'');
    function loadRun(period){
      el('log').value=logFor(s,period);
      el('gap').value=30;el('cut').value=1;el('binary').checked=false;el('direction').value='forward';el('minimum').value=3;
      el('method').value=s.method;
      el('scores').querySelectorAll('input').forEach((input,i)=>{input.value=s.scores[i]});
      el('update').click();
      el('baseline').click();
      location.hash='lab';
    }
    el('case-load').onclick=()=>loadRun('before');
    if(s.after)el('case-load-after').onclick=()=>loadRun('after');
  };
  el('case-reveal').onclick=()=>{
    reveal();
    el('case-result').scrollIntoView({block:'start'});
  };
  el('case-content').querySelectorAll('[data-next]').forEach(button=>button.onclick=()=>{
    const i=+button.dataset.next;
    const field=el('case-answer-'+i);
    if(!field.value.trim()){field.focus();return}
    if(i===4)reveal();
    if(i<5){
      const next=el('case-answer-'+(i+1)).closest('details');
      next.open=true;
      if(i===4)el('case-result').scrollIntoView({block:'start'});
      else el('case-answer-'+(i+1)).focus();
    }else button.textContent='저장됨';
  });
}
el('case-select').onchange=showCase;
showCase();
}
