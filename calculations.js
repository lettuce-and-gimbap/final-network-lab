(()=>{
'use strict';
const practiceLog='0,A\n1,A\n2,B\n3,C\n4,A\n5,B\n6,A\n40,D\n41,C\n42,D\n90,E';
const lessonNames={
 density:'밀도 · 가능한 관계 중 몇 개가 있는가',
 degree:'연결정도 중심성 · 직접 연결된 상대는 몇 명인가',
 strength:'강도 · 반복된 연결을 모두 더하면 얼마인가',
 closeness:'근접중심성 · 다른 노드까지 얼마나 가까운가',
 betweenness:'매개중심성 · 다른 두 노드의 최단경로를 얼마나 중개하는가',
 eigen:'아이겐벡터 중심성 · 연결된 이웃의 위치는 얼마나 중요한가',
 concentration:'집중도 · 특정 노드에 연결정도가 얼마나 몰리는가',
 reciprocity:'상호성 · 반대 방향도 있는 관계가 얼마나 많은가',
 qap:'QAP · 같은 참여자 쌍의 두 행렬은 얼마나 관련 있는가'
};
const signed=value=>Number.isFinite(value)?Number(value.toFixed(4)).toString():'도달 불가';
const step=(question,answer,hint,explanation)=>({question,answer,hint,explanation});
let active='density', gap=30, chosen=2;
const host=el('calculation-coach');
host.innerHTML='<p>같은 오픈채팅 예시로 계산합니다. 각 칸을 먼저 채우고 답을 확인하세요. 계산식이 떠오르지 않으면 힌트를 열 수 있습니다.</p><div class="grid"><label>연습할 지표<select id="calc-kind"></select></label><label>발화 간격이 몇 분을 초과하면 세션을 나눌까요?<select id="calc-gap"><option value="30">30분 초과 · 기본</option><option value="34">34분 초과 · 전이 문제</option></select></label><label>계산할 노드<select id="calc-node"></select></label></div><div id="calc-body"></div>';
el('calc-kind').innerHTML=Object.entries(lessonNames).map(([key,name])=>'<option value="'+key+'">'+name+'</option>').join('');
el('calc-node').innerHTML=ids.map((id,i)=>'<option value="'+i+'">'+id+'</option>').join('');
el('calc-node').value=String(chosen);
const outgoing=(ties,i)=>ties[i].flatMap((v,j)=>v?[j]:[]);
function shortest(ties,source){
 const distance=ids.map(()=>Infinity),paths=ids.map(()=>[]);
 distance[source]=0;paths[source]=[[source]];
 const queue=[source];
 for(const i of queue)for(const j of outgoing(ties,i)){
   if(distance[j]===Infinity){distance[j]=distance[i]+1;queue.push(j)}
   if(distance[j]===distance[i]+1)paths[j].push(...paths[i].map(route=>[...route,j]));
 }
 return {distance,paths};
}
function lesson(){
 const {ties}=build(practiceLog,gap,'forward',false);
 const n=ids.length, possible=n*(n-1), who=ids[chosen];
 const edges=ties.flatMap((row,i)=>row.flatMap((w,j)=>w?[[ids[i],ids[j],w]]:[]));
 const incoming=ties.map(r=>r[chosen]);
 const inNodes=ids.filter((_,i)=>incoming[i]>0),outNodes=outgoing(ties,chosen).map(i=>ids[i]);
 const row=ties[chosen], sum=a=>a.reduce((s,v)=>s+v,0);
 const indegrees=ids.map((_,j)=>ties.filter(r=>r[j]>0).length);
 const maximum=Math.max(...indegrees), differences=indegrees.map(v=>maximum-v);
 const graph=ids.map((_,i)=>shortest(ties,i));
 const dist=graph[chosen].distance;
 const reachable=dist.filter(d=>Number.isFinite(d)&&d>0);
 const harmonic=sum(reachable.map(d=>1/d))/(n-1);
 const reciprocal=edges.filter(([a,b])=>ties[ids.indexOf(b)][ids.indexOf(a)]>0).length;
 const neighbor=(i,j)=>ties[i][j]>0||ties[j][i]>0;
 const undirected=ids.map((_,i)=>ids.map((_,j)=>neighbor(i,j)?1:0));
 const undirectedDist=shortest(undirected,chosen).distance;
 const componentDistances=undirectedDist.filter(d=>Number.isFinite(d)&&d>0);
 const matrixEvidence=showMatrix(ties);
 const data={
  density:{
   definition:'이진 방향 밀도는 자기 자신을 제외하고 가능한 모든 방향 관계 중에서 실제로 관찰한 방향 관계의 비율입니다. 같은 쌍에서 전환이 여러 번 있어도 관계 유무를 셀 때는 한 방향당 한 건입니다.',
   steps:[
    step('1. A–E에서 자기 관계를 제외하면 가능한 방향 쌍은 몇 개인가요?',possible,'각 참여자는 자신을 뺀 4명에게 연결할 수 있습니다.','출발 노드 5개 × 도착 노드 4개 = 20개입니다.'),
    step('2. 행렬에서 값이 0보다 큰 셀은 몇 개인가요?',edges.length,'Weight를 더하지 말고, 값이 양수인 셀의 개수를 세세요.',edges.map(([a,b])=>a+'→'+b).join(', ')+'의 '+edges.length+'개입니다.'),
    step('3. 이진 방향 밀도를 소수로 구하세요.',edges.length/possible,'2단계에서 센 실제 엣지 수를 가능한 엣지 수로 나눕니다.',edges.length+' ÷ '+possible+' = '+signed(edges.length/possible)+'입니다.')
   ],
   answer:'자기 관계를 제외한 가능한 방향 관계 20개 중 '+edges.length+'개가 관찰되어 이진 방향 네트워크의 밀도는 '+signed(edges.length/possible)+'이다. 분석 대상에는 고립 노드도 포함하였다.',
   contrast:'같은 표에서 Weight 합은 '+sum(ties.flat())+'입니다. 이를 20으로 나눈 '+signed(sum(ties.flat())/possible)+'는 가능한 방향 쌍당 평균 전환 횟수입니다. 이진 관계가 존재하는 비율과 단위가 다릅니다.'
  },
  degree:{
   definition:'연결정도 중심성은 한 노드가 직접 연결된 서로 다른 상대의 수를 나타냅니다. 내향 차수는 그 노드에게 관계를 보낸 상대 수, 외향 차수는 그 노드가 관계를 보낸 상대 수입니다.',
   steps:[
    step('1. '+who+'의 내향 차수는 몇인가요?',inNodes.length,who+' 열에서 0보다 큰 값의 개수를 셉니다.',who+'에게 들어오는 상대는 '+(inNodes.join('·')||'없음')+'입니다.'),
    step('2. '+who+'의 외향 차수는 몇인가요?',outNodes.length,who+' 행에서 0보다 큰 값의 개수를 셉니다.',who+'가 향한 상대는 '+(outNodes.join('·')||'없음')+'입니다.'),
    step('3. '+who+'의 내향 연결정도 중심성을 0–1로 정규화하세요.',inNodes.length/(n-1),'내향 차수를 연결 가능한 상대 수로 나눕니다.',inNodes.length+' ÷ (5−1) = '+signed(inNodes.length/(n-1))+'입니다.')
   ],
   answer:who+'의 내향 차수는 '+inNodes.length+', 외향 차수는 '+outNodes.length+'이다. 내향 차수는 '+who+'를 향해 전환한 서로 다른 참여자 수를 뜻한다.',
   contrast:'같은 사람이 연속 전환을 한 번 더 만들더라도 이미 양수인 셀이 유지되면 차수는 변하지 않습니다.'
  },
  strength:{
   definition:'가중 네트워크에서 한 노드의 강도는 들어오거나 나가는 엣지의 Weight 합입니다. 이 사례의 Weight는 발화 전환 횟수입니다.',
   steps:[
    step('1. '+who+'의 내향 강도는 몇 회인가요?',sum(incoming),'열에 있는 숫자 자체를 모두 더합니다.',incoming.join(' + ')+' = '+sum(incoming)+'회입니다.'),
    step('2. '+who+'의 외향 강도는 몇 회인가요?',sum(row),'행에 있는 숫자 자체를 모두 더합니다.',row.join(' + ')+' = '+sum(row)+'회입니다.'),
    step('3. 네트워크 전체의 전환 횟수는 몇 회인가요?',sum(ties.flat()),'모든 행의 합을 더합니다.','전체 Weight 합은 '+sum(ties.flat())+'회입니다. 내향 총합과 외향 총합은 같은 전환을 반대쪽에서 세므로 같습니다.')
   ],
   answer:who+'에게 들어온 발화 전환은 총 '+sum(incoming)+'회이며, 전환을 보낸 서로 다른 참여자는 '+inNodes.length+'명이다.',
   contrast:'이진화하면 관찰된 관계마다 Weight 1을 부여하므로 해당 방향의 강도가 차수와 같아집니다.'
  },
  closeness:{
   definition:'근접중심성은 한 노드에서 다른 노드들까지의 최단경로 거리를 이용합니다. 강의의 기본 역수 방식은 거리 합의 역수입니다. 도달할 수 없는 상대가 있을 때 어떤 집합에서 계산하는지 적어야 합니다.',
   steps:[
    step('1. 방향을 유지할 때 '+who+'에서 도달할 수 있는 다른 노드는 몇 명인가요?',reachable.length,'연결된 화살표를 방향대로 따라가세요. 자신은 제외합니다.',ids.filter((_,i)=>Number.isFinite(dist[i])&&i!==chosen).join('·')+'에 도달할 수 있습니다. 도달 불가 거리는 ∞로 표시합니다.'),
    step('2. 비방향화한 '+who+'의 연결 성분 안에서 자신을 제외한 최단거리 합은 얼마인가요?',sum(componentDistances),'관계가 어느 방향으로든 있으면 왕복 가능하다고 보고, 같은 성분에서만 거리를 더하세요.',componentDistances.length?componentDistances.join(' + ')+' = '+sum(componentDistances)+'입니다.':'같은 성분에 다른 노드가 없어서 합은 0이며 기본 역수는 계산하지 않습니다.'),
    ...(componentDistances.length?[step('3. 이 연결 성분에서 거리 합의 역수는 얼마인가요?',1/sum(componentDistances),'분자는 1이고 분모는 2단계에서 구한 거리 합입니다.','1 ÷ '+sum(componentDistances)+' = '+signed(1/sum(componentDistances))+'입니다.')]:[])
   ],
   answer:'근접중심성은 해당 노드와 다른 노드 사이의 최단거리 합이 작을수록 커진다. 이 예시에서는 비방향화한 뒤 '+who+'와 같은 연결 성분의 노드만 대상으로 기본 역수를 계산하였다.',
   contrast:'별도 계산인 방향 조화 근접은 도달 가능한 상대마다 1/거리를 더하고 가능한 상대 4명으로 나눕니다. '+who+'의 조화 근접은 '+signed(harmonic)+'이며, 위 기본 방식과 수치 및 의미가 달라집니다.',
   evidence:table(['출발 '+who,...ids],[['방향 최단거리',...dist.map(signed)],['비방향 최단거리',...undirectedDist.map(signed)]])
  },
  concentration:{
   definition:'Freeman 내향 연결정도 집중도는 각 노드의 내향 차수가 최대 내향 차수에서 얼마나 떨어지는지 합한 뒤, 같은 크기의 방향 별형 네트워크에서 가능한 최대 합으로 나눈 값입니다.',
   steps:[
    step('1. 노드들 중 최대 내향 차수는 몇인가요?',maximum,'각 열의 양수 개수를 센 뒤 최댓값을 고릅니다.',ids.map((id,i)=>id+' '+indegrees[i]).join(' · ')+'입니다.'),
    step('2. 최대 차수와 각 노드 차수의 차이 합은 얼마인가요?',sum(differences),'최댓값에서 A–E 각자의 차수를 빼고 그 결과를 더합니다.',differences.join(' + ')+' = '+sum(differences)+'입니다.'),
    step('3. 방향 별형에서 중심 노드의 차수가 4, 나머지 네 노드의 차수가 0일 때 최대 격차 합은 얼마인가요?',(n-1)**2,'중심과 자신 사이의 격차는 0이고, 나머지 4명은 각각 4만큼 차이가 납니다.','0 + 4 + 4 + 4 + 4 = 16입니다.'),
    step('4. 내향 연결정도 집중도를 0–1 사이 값으로 구하세요.',sum(differences)/(n-1)**2,'2단계의 격차 합을 3단계의 최대 격차 합으로 나눕니다.',sum(differences)+' ÷ 16 = '+signed(sum(differences)/16)+'입니다.')
   ],
   answer:'Freeman 내향 연결정도 집중도는 '+signed(sum(differences)/16)+'이다. 이는 이 네트워크에서 내향 차수가 최대인 노드와 다른 노드 사이의 격차가 방향 별형의 최대 격차에 어느 정도 가까운지를 나타낸다.',
   contrast:'중심성은 한 노드의 위치를, 집중도는 네트워크 전체의 쏠림을 나타냅니다. 비방향 연결정도 집중도에서는 같은 분모를 그대로 사용하지 않습니다.'
  },
  reciprocity:{
   definition:'엣지 기준 상호성은 관찰된 방향 엣지 가운데 반대 방향도 관찰된 엣지의 비율입니다.',
   steps:[
    step('1. 관찰된 방향 엣지는 몇 개인가요?',edges.length,'양수인 셀만 세고, 수치를 더하지 않습니다.',edges.length+'개입니다.'),
    step('2. 그중 역방향 셀도 양수인 방향 엣지는 몇 개인가요?',reciprocal,'A→B를 셌다면 B→A도 관찰되는지 확인합니다. 서로 양방향이면 각 방향을 한 번씩 셉니다.',edges.filter(([a,b])=>ties[ids.indexOf(b)][ids.indexOf(a)]>0).map(([a,b])=>a+'→'+b).join(', ')+'의 '+reciprocal+'개입니다.'),
    step('3. 엣지 기준 상호성을 구하세요.',reciprocal/edges.length,'역방향이 있는 엣지 수를 전체 방향 엣지 수로 나눕니다.',reciprocal+' ÷ '+edges.length+' = '+signed(reciprocal/edges.length)+'입니다.')
   ],
   answer:'관찰된 방향 엣지 '+edges.length+'개 중 '+reciprocal+'개가 역방향 엣지도 갖고 있어 엣지 기준 상호성은 '+signed(reciprocal/edges.length)+'이다.',
   contrast:'상호 연결된 비방향 쌍의 비율을 묻는다면 분모가 달라집니다. 엣지 기준 값과 그대로 비교하지 않습니다.'
  }
 };
 const pairRoutes=graph.flatMap((g,i)=>g.paths.flatMap((paths,j)=>{
   if(i===chosen||j===chosen||i===j||!paths.length)return [];
   const relevant=paths.filter(route=>route.slice(1,-1).includes(chosen));
   return relevant.length?[[ids[i]+' → '+ids[j],paths.length,relevant.length,relevant.map(route=>route.map(k=>ids[k]).join('→')).join(' / ')]]:[];
 }));
 const bridge=sum(pairRoutes.map(r=>r[2]/r[1]));
 data.betweenness={
   definition:'한 노드의 비정규화 매개중심성은 그 노드를 출발점이나 도착점에서 제외하고, 다른 모든 순서쌍에서 그 노드를 지나는 최단경로 수를 전체 최단경로 수로 나눠 더한 값입니다.',
   steps:[
    step('1. A에서 D까지 최단경로의 길이는 몇 엣지인가요?',graph[0].distance[3],'화살표 방향을 따라가면서 엣지 수가 가장 적은 경로를 찾으세요.',graph[0].paths[3].map(route=>route.map(i=>ids[i]).join('→')).join(' / ')+'이며 엣지는 '+graph[0].distance[3]+'개입니다.'),
    step('2. '+who+'가 최단경로의 중간에 등장하는 순서쌍이 몇 개인가요?',pairRoutes.length,'표에서 경유 분자가 양수인 쌍만 셉니다. 출발점이나 도착점이 '+who+'인 쌍은 제외합니다.',(pairRoutes.map(r=>r[0]).join(', ')||'해당 쌍 없음')+'입니다.'),
    step('3. '+who+'의 비정규화 매개중심성을 구하세요.',bridge,'각 순서쌍에서 경유한 최단경로 수를 전체 최단경로 수로 나눈 뒤 더합니다.',(pairRoutes.map(r=>r[2]+'/'+r[1]).join(' + ')||'0')+' = '+signed(bridge)+'입니다.')
   ],
   answer:who+'의 비정규화 매개중심성은 '+signed(bridge)+'이다. 방향을 유지하고 관찰된 엣지를 거리 1로 처리한 다음, 해당 노드를 중개자로 포함하는 최단경로의 쌍별 비율을 합산하였다.',
   contrast:'세션 기준을 34분으로 바꾸면 A→D가 직접 연결되므로, 원래 경로의 중간에 있던 노드는 이 쌍의 매개 기여를 잃습니다.',
   evidence:table(['경유 순서쌍','전체 최단경로 수','경유 최단경로 수','경유하는 경로'],pairRoutes)
 };
 const first=undirected.map(r=>sum(r));
 const second=undirected.map(r=>sum(r.map((v,j)=>v*first[j])));
 data.eigen={
   definition:'아이겐벡터 중심성은 연결된 이웃의 점수 합이 큰 노드에 더 높은 점수를 주는 지표입니다. 모든 노드의 점수는 서로의 이웃 점수에 의존하므로, 점수를 반복해서 갱신하고 벡터의 길이를 맞춥니다.',
   steps:[
    step('1. 모든 노드에서 초기 점수가 1이라면 '+who+'의 첫 갱신 합은 얼마인가요?',first[chosen],'어느 한 방향에서 연결돼도 이웃으로 보고, 이웃 각각의 점수 1을 더합니다.','이웃 '+first[chosen]+'명의 점수를 더하면 '+first[chosen]+'입니다.'),
    step('2. 첫 갱신 합을 그대로 이용할 때 '+who+'의 두 번째 갱신 합은 얼마인가요?',second[chosen],'내 첫 점수가 아니라, 내 이웃 각각의 첫 갱신 합을 더하세요.',(ids.filter((_,i)=>neighbor(chosen,i)).map(id=>first[ids.indexOf(id)]).join(' + ')||'0')+' = '+second[chosen]+'입니다.')
   ],
   answer:'아이겐벡터 중심성은 다른 중심적인 노드들과 연결된 위치를 반영한다. 첫 갱신에서는 이웃 수만 드러나지만, 두 번째부터는 이웃의 위치가 반영된다.',
   contrast:'위 값은 원리를 보기 위한 정규화 전 중간 합입니다. 최종 아이겐벡터 중심성은 반복이 수렴한 뒤의 정규화 값입니다. 방향 그래프의 내향·외향 선택에 따라 사용되는 이웃이 달라집니다.',
   evidence:table(['점수 단계',...ids],[['초기',1,1,1,1,1],['첫 갱신 합',...first]])
 };
 const x=matrix((i,j)=>Math.abs(i-j));
 const fit=qap(x,ties);
 data.qap={
   definition:'QAP 상관은 같은 노드 쌍으로 정렬된 두 행렬의 상관을 구하고, 한 행렬의 행과 열을 같은 노드 순서로 재배치하여 관찰 통계량을 귀무분포와 비교합니다.',
   steps:[
    step('1. 관심도 A=5, B=4일 때 X의 A행 B열 절대차는 얼마인가요?',1,'행과 열의 차이에 절댓값을 취합니다.','|5−4|=1입니다.'),
    step('2. Y의 A행 B열 값은 얼마인가요?',ties[0][1],'같은 행과 열을 Y에서 확인합니다.','A 다음에 B가 말한 발화 전환이 '+ties[0][1]+'번 있었습니다.'),
    step('3. 5명에 대해 가능한 노드 라벨 순열은 모두 몇 개인가요?',fit.total,'첫 자리에 5개, 다음 자리에 4개를 고르는 방식입니다.','5×4×3×2×1='+fit.total+'개입니다.'),
    step('4. |r|이 관찰값 이상인 '+fit.extreme+'개를 전체 순열 수로 나눈 p값은 얼마인가요?',fit.p,'관찰값과 같은 경우를 포함합니다. p는 확률 형식으로 입력하세요.',fit.extreme+' ÷ '+fit.total+' = '+signed(fit.p)+'입니다.')
   ],
   answer:'관심도 절대차와 발화 전환 횟수의 QAP 상관은 r='+signed(fit.r)+', 양측 p='+signed(fit.p)+'였다. 관찰 상관은 음의 방향이지만 5% 수준에서 통계적 근거는 확인되지 않았다.',
   contrast:'X를 음의 절대차로 바꾸면 r의 부호가 바뀝니다. 표현만 뒤집었으므로 각 순열의 |r|가 같고 양측 p도 같습니다.',
   evidence:'<p>관심도 X · 절대차</p>'+showMatrix(x)
 };
 return {item:data[active],matrixEvidence};
}
const formatInput=v=>/^\s*-?(?:\d+(?:\.\d*)?|\.\d+)\s*$/.test(v)?Number(v):NaN;
function render(){
 const {item,matrixEvidence}=lesson();
 el('calc-body').innerHTML='<h3>'+lessonNames[active]+'</h3><p>'+item.definition+'</p><details open><summary>입력 자료 · 행은 출발자, 열은 도착자</summary>'+matrixEvidence+(item.evidence||'')+'</details>'+
 '<ol class="calc-steps">'+item.steps.map((s,i)=>'<li><form><label for="calc-answer-'+i+'">'+s.question+'</label><div class="row"><input id="calc-answer-'+i+'" type="text" inputmode="decimal" required autocomplete="off"><button>답 확인</button></div><p class="calc-feedback" role="status"></p><details><summary>힌트</summary><p>'+s.hint+'</p></details><details><summary>계산 과정 보기</summary><p>'+s.explanation+'</p></details></form></li>').join('')+'</ol>'+
 '<p id="calc-progress" class="small" role="status">확인한 계산 0 / '+item.steps.length+'</p><details><summary>시험 답안 문장과 주의점</summary><p>'+item.answer+'</p><p>'+item.contrast+'</p></details>'+
 '<p class="course-check">전이 확인 · 30분 예시의 계산을 마쳤다면 34분으로 바꾸고, 어느 관계가 추가됐는지부터 설명한 뒤 같은 지표를 다시 계산하세요.</p>';
 const correct=new Set();
 el('calc-body').querySelectorAll('form').forEach((form,i)=>{
  form.onsubmit=e=>{
   e.preventDefault();
   const value=formatInput(el('calc-answer-'+i).value);
   const answer=item.steps[i].answer;
   const right=Number.isFinite(value)&&Math.abs(value-answer)<(Number.isInteger(answer)?1e-9:.0051);
   const feedback=form.querySelector('.calc-feedback');
   feedback.textContent=right?'맞았습니다. '+item.steps[i].explanation:
    Number.isFinite(value)?'다시 계산해 보세요. '+item.steps[i].hint:'숫자나 소수로 입력해 주세요. 예: 0.30';
   if(right)correct.add(i);else correct.delete(i);
   el('calc-progress').textContent='확인한 계산 '+correct.size+' / '+item.steps.length;
  };
 });
}
el('calc-kind').onchange=e=>{active=e.target.value;render()};
el('calc-gap').onchange=e=>{gap=+e.target.value;render()};
el('calc-node').onchange=e=>{chosen=+e.target.value;render()};
render();
})();
