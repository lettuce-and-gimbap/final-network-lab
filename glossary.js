{
const terms=[
['세션 분리 기준|세션 간격|세션','대화가 이어진다고 보는 시간 묶음입니다.','34분 간격은 30분 기준에서 분리되고 40분 기준에서 이어집니다.','새로 생긴 엣지는 관찰된 답장이 아니라 시간 규칙이 만든 추정 교류입니다.','로그 정렬 뒤 경계를 적용하고 두 기준에서 결과가 유지되는지 비교합니다.'],
['발화 전환|연속 발화 병합','같은 세션에서 같은 사람의 연속 메시지를 한 묶음으로 봅니다.','A,A,B는 A→B 한 건입니다.','한 사람이 메시지를 쪼개 보내도 전환이 여러 건으로 늘지 않습니다.','세션 경계를 먼저 적용하고 다른 작성자로 넘어갈 때만 집계합니다.'],
['엣지리스트|엣지 수|Source|Target','관계의 출발점과 도착점, 가중치를 행 단위로 기록한 표입니다.','A,B,2는 이 사례에서 A 뒤에 B가 두 번 발화했다는 뜻입니다.','방향을 바꾸면 출발과 도착이 교환됩니다.','채팅 로그를 변환하고 고립자를 포함한 전체 노드 목록도 확보합니다.'],
['최소 Weight|Weight 컷|Weight|가중치','관계 강도의 수치이며 컷은 관계를 남기는 최소 강도입니다.','컷을 1에서 2로 높이면 Weight 1인 셀이 0이 됩니다.','밀도는 줄거나 유지되고, 약한 연결이 사라지며 고립자가 생길 수 있습니다.','가중치 단위를 밝히고 컷을 적용한 다음 필요하면 이진화합니다.'],
['이진화|이진 Y','관계가 기준을 충족하면 1, 아니면 0으로 기록합니다.','컷 2에서 Weight 1은 0, Weight 2와 5는 1입니다.','존재 여부를 읽을 수 있고 빈도 차이는 사라집니다.','관계의 생김 여부를 묻는 경우 LR-QAP의 Y를 만드는 데 씁니다.'],
['비방향|엣지 방향|양방향 관찰','누가 먼저인지 구분할지, 양쪽의 연결을 한 관계로 표현할지 정하는 기준입니다.','A→B만 있을 때 어느 한 방향 규칙은 A–B를 남기며 상호 규칙은 제거합니다.','상호 조건의 결과는 상호 행동이 관찰된 관계로 좁아집니다.','클리크와 팩션 결과를 해석하기 전에 비방향화 기준을 명시합니다.'],
['관계 행렬|종속행렬|속성 행렬|행렬','행과 열이 참여자이고, 셀이 해당 쌍의 값인 표입니다.','A행 B열은 A→B에 관한 값입니다.','관계 행렬은 관찰된 교류, 속성 행렬은 연구자가 정한 쌍별 계산값입니다.','모든 X와 Y의 참여자 ID와 순서를 맞추고 자기 관계는 분석에서 제외합니다.'],
['밀도','가능한 연결 중 관찰된 연결의 비율입니다.','노드 5명의 방향 관계가 6개면 밀도는 6/20=.30입니다.','연결의 보편성을 말하며 누가 중심인지는 별도의 지표로 확인합니다.','네트워크 크기와 방향 및 컷 정의를 함께 보고합니다.'],
['집중도','각 노드의 중심성이 한쪽에 얼마나 몰려 있는지 나타내는 네트워크 지표입니다.','별형 네트워크는 중앙 한 명에게 차수가 몰립니다.','높은 값은 중심 위치의 불균등을 뜻합니다.','동일한 방향과 정규화 기준의 네트워크를 비교합니다.'],
['내향 차수|외향 차수|연결정도|내향 강도','차수는 연결된 상대 수이고 강도는 Weight 합입니다. 내향은 받는 쪽입니다.','두 명이 A에게 각각 3회, 2회 연결되면 A의 내향 차수는 2, 강도는 5입니다.','상대가 다양한지, 일부 상대와 반복 교류하는지 구분할 수 있습니다.','발화량과 비교할 때 노드 위치와 개인 활동량을 각각 기록합니다.'],
['매개중심성|최단경로|근접중심성','매개는 다른 사람 사이 최단경로를 얼마나 중개하는지, 근접은 다른 사람에게 얼마나 짧게 도달하는지 봅니다.','A–B–C에서 B는 A와 C 사이를 매개합니다.','높은 매개는 구조적으로 통과 지점이 될 기회가 큽니다.','경로의 방향, 가중치의 거리 변환, 도달 불가능한 쌍의 처리 기준을 확인합니다.'],
['최대 클리크 크기|최소 클리크 크기|극대 클리크|클리크 개수|클리크','모든 구성원 쌍이 연결된 집단입니다. 극대는 더 확장할 수 없음, 최대는 가장 큰 크기입니다.','ABC와 BCD가 극대 클리크면 B는 2개에 속하며 최대 소속 크기는 3입니다.','크기는 소속 집단의 규모이고 개수는 그 노드가 속한 집단 수입니다.','최소 크기와 인접 기준을 바꿔 구성원과 중복을 확인합니다.'],
['팩션|집단 수|불일치 합|내부 미연결|집단 간 연결','각 노드를 한 집단에 배정하는 분할입니다. 여기서는 내부 미연결과 집단 간 연결의 합을 줄입니다.','관계가 많은 둘을 서로 다른 집단에 넣으면 집단 간 연결 비용이 생깁니다.','집단 수가 변하면 내부 결손과 집단 간 연결 사이의 균형이 달라집니다.','같은 네트워크에서 최적값과 동점 분할 수까지 비교합니다.'],
['Difference|부호 있는 차|절대차|유사성|유사도','차는 행−열, 절대차는 격차 크기, 유사성은 가까운 쌍의 값이 큰 방식입니다.','5와 1의 차는 4, 순서를 뒤집으면 −4, 절대차는 양쪽 4입니다.','양의 계수는 해당 행렬 자체의 값이 클 때 Y가 큰 방향입니다.','누가 높은지, 얼마나 다른지, 얼마나 비슷한지 중 연구문제에 맞춰 고릅니다.'],
['합 → 곱|\bX1 변환\b|\bX2 변환\b|합|곱|평균','합·평균은 공동 수준, 곱은 양수 척도에서 둘이 함께 높은 정도를 강조합니다.','5와 1, 3과 3은 합이 둘 다 6이지만 곱은 5와 9입니다.','변환이 달라지면 1단위의 뜻이 달라지고 같은 쌍의 순위도 달라질 수 있습니다.','먼저 X 하나만 바꿔 입력 행렬과 추정 결과를 함께 비교합니다.'],
['Identity|동일성|송신자|수신자','동일성은 같은 범주면 1입니다. 송신자 행렬은 행 속성을, 수신자 행렬은 열 속성을 복제합니다.','A=5, B=2이면 A→B 셀은 송신자 변환에서 5, 수신자 변환에서 2입니다.','시작하는 쪽과 받는 쪽의 효과를 분리해 읽습니다.','방향성 관계 가설을 세운 뒤 사건의 시작과 도착을 확인합니다.'],
['페르소나|프롬프트|근거 규칙|판단불가|타당도|역문항|확신도','발화의 증거를 정해진 문항 규칙으로 코딩해 개인 속성을 추정합니다.','오류 해결 발언은 정보 얻기의 근거이며 구성원 신뢰에는 별도의 직접 단서가 필요합니다.','판단불가는 관측 근거 부족입니다. 모델 확신도는 실제 속성의 검증 결과와 구분합니다.','원문 인용, 문항 기준, NA 규칙을 저장하고 사람 코더 및 실제 응답과 대조합니다.'],
['LR-QAP|MR-QAP|QAP|순열검정|전수 순열','같은 노드 순열을 행과 열에 적용해 관계 구조를 유지하며 비교합니다.','A와 B를 바꿀 때 A행만 바꾸지 않고 열에서도 A와 B를 교환합니다.','QAP 상관은 두 행렬의 관계, MR은 여러 X의 조건부 기울기, LR은 이진 사건의 로그오즈 기울기를 봅니다.','Y의 척도에 맞춰 모형을 고르고 순열 방식과 횟수를 기록합니다.'],
['순열 p|양측 p|순열 귀무분포','귀무 배치에서 관찰된 통계량만큼 극단적인 결과의 비율입니다.','120번 중 6번이면 p=.05입니다.','효과의 크기나 가설이 참일 확률과는 별개입니다.','계수와 함께 읽고 .0000 표시에는 출력 정밀도와 순열 횟수를 확인합니다.'],
['오즈비|로그오즈|L2 벌점','오즈는 p/(1−p), 오즈비는 X가 한 단위 증가할 때 오즈에 곱하는 수입니다.','b=.693이면 exp(b)≈2이며, 출발 확률 .20은 오즈가 두 배가 되면 약 .33입니다.','계수 0은 오즈비 1입니다. 벌점은 큰 계수를 줄여 작은 자료에서 추정을 안정화합니다.','이진 Y에서 사건을 정의하고 오즈비와 벌점 사용 여부를 함께 보고합니다.'],
['McFadden R²|R²|설명력','선형 R²는 평균 모형 대비 잔차제곱합 감소 비율입니다. McFadden R²는 로지스틱 로그우도의 상대 개선을 봅니다.','선형 R²=.45면 해당 모형이 자료의 변동 약 45%를 설명합니다.','두 지표는 계산 기준이 달라 서로 숫자를 직접 비교하기 어렵습니다.','같은 Y, 같은 분석 쌍, 같은 종류의 모형끼리 비교합니다.'],
['계수|절편|β|\bb\b','b는 원척도 기울기, β는 표준화 기울기, 절편은 모든 X가 0일 때의 예측 기준입니다.','b=.021이면 같은 모형에서 다른 X를 고정한 채 X 한 단위 증가에 선형 Y가 .021만큼 증가합니다.','X를 합에서 곱으로 바꾸면 b의 1단위가 달라집니다.','부호, 단위, 다른 입력 행렬, 순열 p를 함께 보고합니다.'],
['고립자|결측|전처리|조작적 정의|민감도 분석','조작적 정의는 관찰 대상을 측정값으로 바꾸는 규칙이고, 민감도 분석은 그 규칙을 바꿔 결론을 확인하는 절차입니다.','Weight 컷을 높여 A가 고립되더라도 A의 속성 점수는 남아 있을 수 있습니다.','연결이 0인 것과 속성을 관찰하지 못한 결측은 다른 상황입니다.','포함 기준과 결측 처리 후 동일한 참여자 집합으로 행렬을 정렬합니다.']
];
terms.push(
 ['발화량|댓글 작성 수|게시글 작성 수','관찰 기간에 작성한 메시지나 글의 건수입니다.','A가 열 번 연속 메시지를 남겨도 발화량은 10이며 전환 엣지는 없어도 됩니다.','활동량과 네트워크 위치는 각각 다른 측정입니다.','같은 기간에 집계하고 송신자·수신자 또는 격차 가설에 맞게 변환합니다.'],
 ['소속감|구성원 신뢰|정보 얻기','소속감은 집단에 속한다고 느끼는 정도, 신뢰는 구성원을 믿는 정도, 정보 얻기는 필요한 정보를 얻는 경험입니다.','배포 팁이 유용했다는 발언은 정보 얻기, 우리 팀 같다는 발언은 소속감 단서입니다.','같은 발화에서 여러 속성을 추정할 때 각각 직접 근거를 따로 확인합니다.','문항별 조작적 정의를 만든 뒤 응답이나 발화를 코딩합니다.'],
 ['연구문제|가설|조건부|인과','연구문제는 연구가 답하려는 질문이고, 가설은 자료로 검토할 수 있는 예상입니다.','작성량이 비슷한 사람끼리 더 자주 대화할 것이라는 가설은 작성량 유사도 X와 대화 Y를 요구합니다.','조건부 연관은 모형에 포함한 다른 X를 고려한 결과입니다. 인과 판단에는 시간 순서와 대안 설명을 다룰 설계가 필요합니다.','관계를 정의하기 전에 질문을 적고 결과가 답할 수 있는 범위를 최종 해석에 적습니다.'],
 ['DCL|엑셀|CSV','DCL은 수업에서 쓰는 분석 도구이며 CSV는 데이터를 행과 열로 주고받는 텍스트 형식입니다.','채팅 로그를 Source, Target, Weight 열을 가진 CSV로 바꿔 관계 자료를 준비합니다.','같은 도구라도 입력 행렬과 방향, 가중치, 순열 옵션에 따라 결과가 달라집니다.','내보낸 파일에서 열 이름과 ID, 행·열 순서, 0과 결측을 확인합니다.']
);
const aliases=terms.flatMap((t,i)=>t[0].split('|').map(alias=>[
  alias==='합'||alias==='곱'?'(?<![가-힣])'+alias+'(?![가-힣])':alias,i
])).sort((a,b)=>b[0].length-a[0].length);
const expression=new RegExp(aliases.map(([alias])=>'('+alias+')').join('|'),'g');
const dialog=document.getElementById('term-dialog');
function show(index,title){
  document.getElementById('term-title').textContent=title;
  const body=document.getElementById('term-body');
  body.replaceChildren();
  ['정의','사례','해석','활용 단계'].forEach((label,i)=>{
    const dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=terms[index][i+1];body.append(dt,dd);
  });
  dialog.showModal();
}
document.getElementById('term-close').onclick=()=>dialog.close();
document.getElementById('term-source').onclick=()=>{
  dialog.close();
  const search=document.getElementById('source-search');
  if(!search)return;
  const title=document.getElementById('term-title').textContent;
  const stem=/중심성|차수|강도/.test(title)?'중심성':/QAP|순열|오즈/.test(title)?'QAP':/클리크|팩션/.test(title)?'클리크':/페르소나|프롬프트|판단불가/.test(title)?'페르소나':/세션|엣지|Weight/.test(title)?'세션':'';
  document.getElementById('source-group').value='전체';
  search.value=stem;
  search.dispatchEvent(new Event('input'));
};
const seen=new WeakSet();
function annotate(){
  document.querySelectorAll('main h2, main h3, main h4, main label, main th, main td, main legend, main p, main summary').forEach(element=>{
    const found=new Set();
    for(const node of [...element.childNodes]){
      if(node.nodeType!==Node.TEXT_NODE||seen.has(node))continue;
      seen.add(node);
      const fragment=document.createDocumentFragment();
      let end=0;
      for(const match of node.data.matchAll(expression)){
        const index=aliases[match.findIndex((v,i)=>i>0&&v!==undefined)-1][1];
        if(found.has(index))continue;
        found.add(index);
        fragment.append(node.data.slice(end,match.index)+match[0]);
        const button=document.createElement('button');
        button.type='button';button.className='term-note';button.textContent=String(index+1);
        button.setAttribute('aria-label',match[0]+' 개념 설명');
        button.setAttribute('aria-haspopup','dialog');
        button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();show(index,match[0])});
        fragment.append(button);end=match.index+match[0].length;
      }
      if(!end)continue;
      fragment.append(node.data.slice(end));
      for(const part of fragment.childNodes)if(part.nodeType===Node.TEXT_NODE)seen.add(part);
      node.replaceWith(fragment);
    }
  });
}
annotate();
new MutationObserver(annotate).observe(document.querySelector('main'),{childList:true,subtree:true});
}
