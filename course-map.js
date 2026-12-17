{
const diagrams=[
 {title:'1. 사람의 속성에서 사람 사이의 관계로',weeks:'초반 · 네트워크 관점과 연구 설계',steps:[
  ['관찰','A는 글을 8번, B는 4번 썼다.','속성표의 한 행은 한 사람입니다.'],
  ['관계 정의','A가 B에게 명시적으로 답장했다.','누구와 누구 사이의 어떤 행동을 세는지 정합니다.'],
  ['관계 자료','A → B, Weight 3','관계표의 한 행은 사람 쌍입니다. 3은 선택한 행동의 빈도입니다.']
 ],check:'중심 질문 · 글을 많이 쓴 사람을 찾는 질문과 사람들이 어떻게 이어졌는지 묻는 질문의 차이는 무엇인가요?',target:'cases',action:'주제 선정 연습'},
 {title:'2. 표를 만들고, 위치와 구조를 나눠 읽기',weeks:'중간고사 기초 · 지표와 하위집단',steps:[
  ['관계 표현','A → B → C · A → D','엣지리스트와 인접행렬은 같은 관계를 서로 다른 형식으로 표현합니다.'],
  ['노드 위치','A는 시작점, B는 중간 지점','차수는 이웃 수, 근접은 도달 거리, 매개는 경유 역할, 아이겐벡터는 이웃의 중요성을 봅니다.'],
  ['전체와 하위집단','밀도 · 집중도 · 클리크 · 팩션','전체가 얼마나 촘촘한가, 중심이 얼마나 쏠렸는가, 어떤 무리가 있는가를 분리합니다.']
 ],check:'중심 질문 · 발화가 가장 많은 사람, 이웃이 가장 많은 사람, 무리 사이를 잇는 사람이 언제 달라질까요?',target:'lab',action:'지표 비교 실습'},
 {title:'3. 오픈채팅 로그에서 관측 변수 만들기',weeks:'9–12주차 · 세션·DCL·페르소나',steps:[
  ['기록 정제','A 0분 → B 34분','30분 초과 규칙에서는 분리하고, 40분 초과 규칙에서는 같은 세션에 둘 수 있습니다.'],
  ['관계와 속성','관계 Weight │ 노드 소속감','발화 전환을 집계하는 과정과 문항별 근거를 이용해 개인 속성을 코딩하는 과정이 갈라집니다.'],
  ['쌍별 변환','A=5, B=2 → 합 7 / 차 3 / 곱 10','두 값의 수준, 방향 있는 차이, 둘 다 높은 조합 중 어떤 질문에 답할지 고릅니다.']
 ],check:'중심 질문 · 문항 근거를 엄격하게 하면 어떤 결측이 늘며, 세션 기준을 바꾸면 어떤 엣지가 생기나요?',target:'persona',action:'페르소나 규칙 비교'},
 {title:'4. 행렬을 검정하고 연구 이야기로 보고하기',weeks:'13–14주차 · 순열검정·결과 해석',steps:[
  ['X와 Y 정렬','X: 소속감 절대차 │ Y: 교류 횟수','같은 사람 쌍이 같은 셀에 오게 정렬하고 대각선을 제외합니다.'],
  ['질문에 맞는 모형','QAP 상관 / MR-QAP','두 행렬이 함께 변하는지, 다른 X를 고려했을 때 각 X와 Y가 어떤 관계인지 구분합니다.'],
  ['결과와 한계','수치 → 의미 → 대안 설명','관계 정의, 시각화, 계수와 순열 p, 해석 범위, 다른 기준에서도 결론이 남는지 설명합니다.']
 ],check:'중심 질문 · 유사한 사람끼리 더 연결된 결과만으로 유사성의 원인이 선택인지 영향인지 말할 수 있을까요?',target:'regression',action:'모형 비교 실습'}
];
const container=el('course-diagrams');
container.innerHTML='<div class="row" id="diagram-choices" aria-label="그림 선택"></div><div id="diagram-sheet"></div>';
function showDiagram(index){
  const d=diagrams[index];
  el('diagram-sheet').innerHTML='<figure class="course-sheet"><figcaption><p class="tag">'+d.weeks+'</p><h3>'+d.title+'</h3></figcaption><ol class="course-flow">'+d.steps.map(([step,example,meaning])=>'<li><strong>'+step+'</strong><span>'+example+'</span><p>'+meaning+'</p></li>').join('')+'</ol><div id="diagram-network"></div><p class="course-check">'+d.check+'</p><a href="#'+d.target+'" class="btn sm">'+d.action+'</a> <a href="#walkthrough" class="btn sm">공통 사례 따라가기</a></figure>';
  document.dispatchEvent(new Event('course-diagram-rendered'));
  [...el('diagram-choices').children].forEach((button,i)=>{
    button.classList.toggle('on',i===index);
    button.setAttribute('aria-pressed',String(i===index));
  });
}
diagrams.forEach((_,i)=>{
  const button=document.createElement('button');button.type='button';button.className='chip';
  button.textContent='그림 '+(i+1);button.onclick=()=>showDiagram(i);el('diagram-choices').append(button);
});
showDiagram(0);
}
