(()=>{
'use strict';
const messages=[
 [0,'A','배포 오류가 나는데, 로그를 어디서 확인하나요?'],
 [1,'A','환경 변수도 다시 설정했습니다.'],
 [2,'B','빌드 로그에서 첫 오류부터 확인해 보세요.'],
 [3,'C','환경 변수 이름에 오타가 없는지도 보세요.'],
 [4,'A','빌드 로그에서 변수를 못 찾는다고 나옵니다.'],
 [5,'B','배포 환경에도 같은 변수를 추가해 보세요.'],
 [6,'A','설정하니 해결됐습니다. 고마워요!'],
 [40,'D','오늘 새로 올린 문서 링크 있나요?'],
 [41,'C','공지에 링크를 올렸어요.'],
 [42,'D','확인했습니다.'],
 [90,'E','내일 일정 확인했습니다.']
];
const scores=[5,4,3,2,1];
const example=messages.map(([minute,id])=>minute+','+id).join('\n');
const names=['주제 설정','원문 로그','전환과 엣지','행렬과 그래프','중심성과 구조','QAP 상관','DCL 따라 하기'];
const colors=['#2376b6','#9b4c19'];
let stage=0,gap=30,edge=[0,1];
const defaults={gap:30,cut:1,mode:'forward',binary:false,min:3,method:'절대차',a:5,control:'none'};
let base={...defaults},compareConfig={...defaults};
const concepts=[
 ['연구 단위','“A가 몇 번 말했나”와 “A가 누구 다음에 말했나” 중 어느 것이 쌍 단위의 질문인가요?',['A의 발화량','다음 발화자의 관계'],1,'전환의 한 행은 이전 작성자와 이후 작성자라는 두 사람의 정보에 해당합니다.'],
 ['세션 분리','연속 발화 간격이 34분이고 기준이 34분 초과라면?', ['같은 세션','별도 세션'],0,'34는 34를 초과하지 않습니다. 33분을 초과하는 기준이라면 두 발화가 분리됩니다.'],
 ['Weight','A→B가 두 번이고 B→A가 한 번일 때 방향 관계 A→B의 Weight는?', ['1','2','3'],1,'A→B 두 건만 해당 방향에 누적합니다. 양방향을 합치는 규칙에서는 A–B가 3입니다.'],
 ['행과 열','행은 이전 작성자, 열은 다음 작성자입니다. B행 A열은?', ['A 다음에 B','B 다음에 A'],1,'행의 B가 출발이고 열의 A가 도착입니다.'],
 ['차수와 강도','한 명이 B를 향해 두 번 연결했다면 B의 내향 차수와 강도는?', ['차수 1, 강도 2','차수 2, 강도 1'],0,'차수는 서로 다른 출발자 수, 강도는 들어오는 Weight의 합입니다.'],
 ['순열검정','Y에서 A와 E의 대응을 바꿀 때 어떻게 하나요?', ['두 행만 교환','두 행과 두 열을 모두 교환'],1,'같은 노드 라벨을 행과 열에서 함께 바꿔 Y의 관계 구조를 보존합니다.'],
 ['결과 해석','선형 MR-QAP에서 X의 b를 읽을 때 기준은?', ['X가 1단위 달라지고 나머지 투입 X가 같은 경우','다른 X도 같이 1씩 상승하는 경우'],0,'조건부 기울기는 다른 X가 같을 때 해당 X 한 단위에 대응하는 Y의 예측 변화량입니다.']
];
function recall(i){
 const [term,prompt,choices,answer,why]=concepts[i];
 const key='sna-walk-recall-'+i;
 const remembered=load(key)==='1';
 const html='<details class="walk-recall"'+(remembered?'':' open')+'><summary>선행 개념 점검 · '+term+(remembered?' · 확인 완료':'')+'</summary><p>'+prompt+'</p><div class="row">'+choices.map((choice,j)=>'<button type="button" data-recall="'+j+'">'+choice+'</button>').join('')+'</div><p id="walk-recall-feedback" role="status">'+(remembered?why:'')+'</p></details>';
 return {html,key,answer,why};
}
function runConfig(config){
 const run=build(example,config.gap,config.mode,config.binary,config.cut);
 const directed=['forward','reverse'].includes(config.mode);
 const values=[config.a,...scores.slice(1)];
 const x=matrix((i,j)=>conversions[config.method](values[i],values[j]));
 const asymmetric=x.some((r,i)=>r.some((v,j)=>v!==x[j][i]));
 const edges=edgeRows(run.ties).filter(([a,b])=>directed||a<b);
 const groups=cliques(run.ties,false,config.min);
 return {...run,x,edges,groups,directed,asymmetric,fit:!directed&&asymmetric?null:qap(x,run.ties)};
}
const modeLabels={forward:'이전 → 이후',reverse:'이후 → 이전',either:'비방향 · 합집합',mutual:'비방향 · 상호 관계만'};
const controlLabels={none:'통제 행렬 없음',sender:'송신자의 발화량',receiver:'수신자의 발화량',distance:'발화량 절대차'};
const types={
 '합':'두 사람의 속성값을 더합니다. 양의 계수는 속성 총량이 큰 쌍에서 Y가 더 큰 방향입니다.',
 '평균':'합을 2로 나눠 한 사람당 평균으로 읽습니다. Pearson r은 양의 상수 배율을 바꿔도 같습니다. 회귀의 원단위 계수는 달라질 수 있습니다.',
 '곱':'두 사람의 양수 속성값을 곱합니다. 합이 같은 5+1과 3+3은 각각 5와 9라는 곱으로 구별됩니다.',
 'Difference · 부호 있는 차':'행 사람에서 열 사람의 값을 뺍니다. A→B와 B→A에서 부호가 바뀌므로 방향이 있는 질문에 사용합니다.',
 '절대차':'두 사람의 격차 크기입니다. 음의 계수는 차이가 작은 쌍에서 Y가 큰 방향입니다.',
 '연속형 유사성 예시 · 음의 절대차':'격차가 작을수록 값이 큽니다. 절대차에서 부호만 바뀌므로 r의 부호가 뒤집히며 같은 양측 검정의 p는 같습니다.',
 'Identity · 동일성':'두 값이 같으면 1, 다르면 0입니다. 모든 비대각 값이 같으면 Pearson r은 정의되지 않습니다.',
 '송신자':'행 사람의 점수를 해당 행의 쌍에 반복합니다. X 1점은 관계를 보내는 사람의 속성 1점입니다.',
 '수신자':'열 사람의 점수를 해당 열의 쌍에 반복합니다. X 1점은 관계를 받는 사람의 속성 1점입니다.'
};
const selects=(options,selected)=>Object.entries(options).map(([value,label])=>'<option value="'+value+'"'+(value===selected?' selected':'')+'>'+label+'</option>').join('');
function compareStage(i){
 const a=runConfig(base),b=runConfig(compareConfig);
 const old=base,cur=compareConfig;
 const summarize=(label,u,v)=>[label,u,v];
 const settings=table(['비교 조건','기준안','현재안'],[
  summarize('세션 분리 · 분 초과',old.gap,cur.gap),summarize('최소 집계 Weight',old.cut,cur.cut),
  summarize('방향 규칙',modeLabels[old.mode],modeLabels[cur.mode]),summarize('최종 관계 값',old.binary?'0/1':'횟수',cur.binary?'0/1':'횟수'),
  summarize('최소 클리크 크기',old.min,cur.min),summarize('관심도 X 변환',old.method,cur.method),summarize('A의 관심도',old.a,cur.a),
  summarize('회귀의 통제 행렬',controlLabels[old.control],controlLabels[cur.control])
 ]);
 const control='<div class="walk-settings"><label>세션 분리 기준 · 분 초과<input id="compare-gap" type="number" min="0" max="240" step="1" value="'+cur.gap+'"></label><label>최소 집계 Weight<input id="compare-cut" type="number" min="1" max="20" step="1" value="'+cur.cut+'"></label><label>관계 방향<select id="compare-mode">'+selects(modeLabels,cur.mode)+'</select></label><label>최종 관계 값<select id="compare-binary">'+selects({false:'횟수 유지',true:'0/1로 이진화'},String(cur.binary))+'</select></label><label>최소 클리크 크기<input id="compare-min" type="number" min="2" max="5" step="1" value="'+cur.min+'"></label><label>관심도 X 변환<select id="compare-method">'+selects(Object.fromEntries(Object.keys(conversions).map(k=>[k,k])),cur.method)+'</select></label><label>A의 관심도 점수<input id="compare-a" type="number" min="1" max="5" step="1" value="'+cur.a+'"></label><label>회귀의 통제 행렬<select id="compare-control">'+selects(controlLabels,cur.control)+'</select></label></div>';
 const deltas=a.transitions.flatMap((left,k)=>{
   const right=b.transitions[k];
   return left[4]===right[4]?[]:[[left[0]+' → '+left[1],left[1]-left[0],ids[left[2]]+' → '+ids[left[3]],left[4],right[4]]];
 });
 const changed=ids.flatMap((name,r)=>ids.flatMap((to,c)=>
   a.ties[r][c]===b.ties[r][c]?[]:[[name+' → '+to,a.weights[r][c],b.weights[r][c],a.ties[r][c],b.ties[r][c]]]
 ));
 const nodeMetrics=(s,k)=>[
   s.ties.filter(row=>row[k]>0).length,s.ties[k].filter(Boolean).length,
   s.ties.reduce((sum,row)=>sum+row[k],0),s.ties[k].reduce((sum,v)=>sum+v,0),
   (betweenness(s.ties)[k]/(s.directed?1:2)).toFixed(2)
 ];
 const groupSummary=s=>s.groups.map(g=>g.map(j=>ids[j]).join('·')).join(', ')||'없음';
 const formatQap=s=>s.fit?s.fit.r.toFixed(3)+' / '+s.fit.p.toFixed(3)+' ('+s.fit.extreme+'/120)':s.asymmetric&&!s.directed?'방향성 X와 비방향 Y의 조합 · X 변환을 다시 선택':'X 또는 Y가 상수 · r 계산 불가';
 function formatRegression(s,config){
   if(!s.fit)return '계산 불가 · X와 Y 확인';
   if(!s.directed&&['sender','receiver'].includes(config.control))return '비방향 Y에는 대칭 통제 행렬 선택';
   const activity=ids.map(id=>messages.filter(row=>row[1]===id).length);
   const controls={sender:(i)=>activity[i],receiver:(_,j)=>activity[j],distance:(i,j)=>Math.abs(activity[i]-activity[j])};
   const xs=config.control==='none'?[s.x]:[s.x,matrix(controls[config.control])];
   const fit=regressionQap(xs,s.ties,false);
   return fit?'b='+fit.coeff[1].toFixed(3)+' / p='+fit.p[1].toFixed(3):'계산 불가 · 상수 또는 완전 중복 X';
 }
 const relationType='현재안에서 '+modeLabels[cur.mode]+' 규칙을 적용했습니다. '+({
  forward:'먼저 말한 사람이 행, 다음 사람이 열입니다.',
  reverse:'다음 사람이 행, 먼저 말한 사람이 열입니다. 기준안도 같은 세션·컷이고 방향만 바뀌면 행렬이 전치됩니다.',
  either:'한 방향만 연결되어도 무방향 관계를 남기고 방향별 횟수를 합합니다.',
  mutual:'두 방향이 모두 관찰된 쌍만 남기고 두 방향의 횟수를 합합니다.'
 })[cur.mode]+' 최소 Weight를 먼저 적용한 뒤, 이진화하면 남은 값만 1로 바꿉니다.';
 const structure=table(['지표','기준안','현재안'],[
  ['엣지 수',a.edges.length,b.edges.length],['밀도',(a.edges.length/(a.directed?20:10)).toFixed(2),(b.edges.length/(b.directed?20:10)).toFixed(2)],
  ['총 최종 Weight',a.edges.reduce((s,r)=>s+r[2],0),b.edges.reduce((s,r)=>s+r[2],0)],
  ['극대 클리크',groupSummary(a),groupSummary(b)]
 ]);
 const transitions=table(['구분','기준안','현재안'],[['원문 발화 수',messages.length,messages.length],['세션 수',a.sessions,b.sessions]])+
 (deltas.length?table(['경계 · 분','간격','작성자','기준안','현재안'],deltas):'<p>세션과 연속 발화의 판정은 같았습니다.</p>');
 const cells=changed.length?table(['행 → 열','기준 집계','현재 집계','기준 최종','현재 최종'],changed):'<p>최종 관계 행렬의 모든 셀이 같습니다.</p>';
 const scoresTable=table(['참여자','내향 차수','외향 차수','내향 강도','외향 강도','매개중심성'],ids.map((id,k)=>[id,...nodeMetrics(a,k).map((v,j)=>v+' → '+nodeMetrics(b,k)[j])]));
 const model=table(['해석 단위','기준안','현재안'],[
   ['X의 A행 B열',a.x[0][1],b.x[0][1]],['X의 B행 A열',a.x[1][0],b.x[1][0]],
   ['Y의 A행 B열',a.ties[0][1],b.ties[0][1]],['QAP 상관 r / 양측 p',formatQap(a),formatQap(b)],
   ['QAP 회귀 · 관심도 X의 b / 양측 p',i>=5?formatRegression(a,old):'QAP 단계에서 계산',i>=5?formatRegression(b,cur):'QAP 단계에서 계산']
 ])+'<p>'+types[cur.method]+'</p><p>QAP 상관의 양측 p는 |r|가 관찰값 이상인 노드 순열의 비율입니다. QAP 회귀에서 관심도 X의 b는 관심도 행렬 값이 1단위 증가할 때 Y의 예측 변화량입니다. 통제 행렬을 선택하면 발화량 조건이 같은 쌍들의 차이를 비교합니다. Y를 비방향으로 읽을 때는 대칭 X를 사용합니다.</p>';
 const chapter=[
  '<p>같은 원문으로 비교합니다. 측정 조건이 달라져도 원래 연구 질문은 그대로 두고, 비교안이 여전히 그 질문에 답하는 자료인지 확인하세요.</p>'+transitions,
  '<p>경과 분과 원문은 고정되어 있습니다. 6→40분 간격은 34분입니다. 기준을 33분에서 34분으로 바꾸면 이 경계를 가르는 판정이 달라집니다.</p>'+transitions,
  '<p>'+relationType+'</p>'+cells,
  '<p>'+relationType+'</p><div class="grid"><div><h4>기준안</h4>'+nodeGraph(a.ties,null,'compare-before',a.directed)+showMatrix(a.ties)+'</div><div><h4>현재안</h4>'+nodeGraph(b.ties,null,'compare-after',b.directed)+showMatrix(b.ties)+'</div></div>'+cells,
  structure+scoresTable+'<p>각 칸은 기준안 → 현재안입니다. Weight만 바뀌고 연결 유무가 같다면 차수와 이 실습의 비가중 매개 값은 같습니다. 방향 규칙을 바꾸면 가능한 관계 수와 최단경로도 달라질 수 있습니다.</p>',
  model,
  '<p>DCL에서 비교할 때는 어느 조건을 바꾸었는지 먼저 표시하세요. 아래 표는 두 설정에서 같은 X·Y를 비교한다는 뜻이 아니라, 어떤 선택 때문에 입력과 출력이 달라졌는지 보여 줍니다. 아래 단계의 CSV 버튼은 따라가기 본문의 기준값을 내보냅니다.</p>'+structure+model
 ];
 return '<section class="walk-comparison"><h4>조건 바꾸기 · 기준안과 현재안</h4><p>한 번에 한 조건만 바꾸면 어떤 규칙이 결과를 바꿨는지 설명하기 쉽습니다. 숫자 칸은 1씩 조절할 수 있습니다.</p>'+control+
 '<div class="row"><button id="compare-pin" type="button">현재안을 기준안으로 저장</button><button id="compare-reset" type="button">처음 설정으로 복원</button><button id="compare-preset" type="button">'+(i<2?'경계 실험 · 33 → 34분':i<5?'가중치 실험 · 최소 1 → 2':i===5?'속성 실험 · A 4 → 5점':'회귀 실험 · 송신자 발화량 추가')+'</button></div>'+settings+chapter[i]+'</section>';
}
const region=el('walkthrough-content');
region.innerHTML='<p>AI 개발 오픈채팅의 가상 로그입니다. 로그에 보이는 발화와 분석을 위해 정한 관계를 단계별로 대조하세요.</p><nav class="walk-steps" aria-label="분석 단계"></nav><div id="walk-sheet"></div>';
const nav=region.querySelector('nav');
names.forEach((name,i)=>{
 const button=document.createElement('button');button.type='button';button.textContent=(i+1)+'. '+name;
 button.onclick=()=>show(i);nav.append(button);
});
function nodeGraph(ties,chosen,prefix='walk',directed=true){
 const vertices=[[74,120],[194,48],[218,178],[357,177],[357,48]];
 const arrows=ties.flatMap((row,i)=>row.flatMap((weight,j)=>{
  if(!weight||!directed&&i>j)return [];
  const [ax,ay]=vertices[i],[bx,by]=vertices[j],dx=bx-ax,dy=by-ay;
  const length=Math.hypot(dx,dy),ux=dx/length,uy=dy/length,offset=directed&&ties[j][i]?9:0;
  const x1=ax+21*ux-offset*uy,y1=ay+21*uy+offset*ux;
  const x2=bx-26*ux-offset*uy,y2=by-26*uy+offset*ux;
  const active=chosen?.[0]===i&&chosen?.[1]===j;
  const color=colors[active?1:0];
  return '<g><line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+(active?4:2)+'"'+(directed?' marker-end="url(#'+prefix+'-arrow-'+Number(active)+')"':'')+'/><text class="edge-weight" x="'+((x1+x2)/2-7*uy)+'" y="'+((y1+y2)/2+7*ux)+'">'+weight+'</text></g>';
 }));
 return '<svg class="walk-graph" viewBox="0 0 430 245" role="img" aria-label="방향 엣지와 Weight. 같은 값은 엣지리스트에서도 확인할 수 있습니다."><defs>'+colors.map((c,i)=>'<marker id="'+prefix+'-arrow-'+i+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="'+c+'"/></marker>').join('')+'</defs>'+arrows.join('')+vertices.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="19"/><text class="node-label" x="'+x+'" y="'+(y+5)+'">'+ids[i]+'</text>').join('')+'</svg>';
}
function edgeRows(ties){
 return ties.flatMap((row,i)=>row.flatMap((n,j)=>n?[[ids[i],ids[j],n]]:[]));
}
function markedMatrix(ties){
 return '<div class="table"><table><thead><tr><th>행 → 열</th>'+ids.map(id=>'<th scope="col">'+id+'</th>').join('')+'</tr></thead><tbody>'+ties.map((r,i)=>'<tr><th scope="row">'+ids[i]+'</th>'+r.map((v,j)=>'<td'+(edge[0]===i&&edge[1]===j?' class="walk-match"':'')+'>'+(i===j?'–':v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function distances(ties,source){
 const distance=ids.map(()=>Infinity), queue=[source];
 distance[source]=0;
 for(const node of queue)ties[node].forEach((weight,j)=>{
  if(weight&&distance[j]===Infinity){distance[j]=distance[node]+1;queue.push(j)}
 });
 return distance;
}
function eigenScores(ties){
 let values=ids.map(()=>1);
 for(let i=0;i<160;i++){
  const next=values.map((value,a)=>value+values.reduce((sum,b,k)=>sum+(ties[a][k]||ties[k][a]?b:0),0));
  const norm=Math.hypot(...next);
  values=next.map(value=>value/norm);
 }
 return values;
}
function figures(ties){
 const count=edgeRows(ties).length;
 const bet=betweenness(ties);
 const distance=ids.map((_,i)=>distances(ties,i));
 const harmonic=distance.map((line,i)=>line.reduce((sum,d,j)=>i===j?sum:sum+1/d,0)/(ids.length-1));
 const eigen=eigenScores(ties);
 const reciprocated=ties.reduce((sum,row,i)=>sum+row.filter((v,j)=>v&&ties[j][i]).length,0);
 return '<p>가능한 방향 관계는 5×4=20쌍입니다. '+count+'쌍이 연결되어 밀도는 '+count+'/20='+ (count/20).toFixed(2)+'입니다. 표의 내향 강도는 열의 합이고 외향 강도는 행의 합입니다.</p>'+
 table(['노드','내향 차수','외향 차수','내향 강도','외향 강도','매개중심성'],ids.map((id,i)=>[id,ties.filter(r=>r[i]).length,ties[i].filter(Boolean).length,ties.reduce((sum,r)=>sum+r[i],0),ties[i].reduce((a,b)=>a+b,0),bet[i].toFixed(2)]))+
 '<p>현재 A→B는 '+ties[0][1]+'회입니다. B에게 들어오는 서로 다른 송신자는 '+(ids.filter((_,i)=>ties[i][1]).join('·')||'없음')+'입니다. 그래서 B의 내향 차수는 '+ties.filter(r=>r[1]).length+'이며, 내향 강도는 '+ties.reduce((sum,r)=>sum+r[1],0)+'입니다.</p>'+
 '<p>매개중심성은 방향을 따라가되 연결이 존재하면 길이 1로 계산합니다. 기본 30분 설정에서 A→D의 최단경로는 A→B→C→D입니다. B와 C는 이 쌍의 경로를 각각 한 번 중개합니다. 앱은 모든 도달 가능한 순서쌍을 같은 방식으로 합산하고, 여러 최단경로가 있으면 지나는 비율만 더합니다.</p>'+
 (gap===30?'<p>30분 설정에서 C가 중개하는 순서쌍은 A→D, B→D, D→A, D→B입니다. 각 쌍의 최단경로가 하나이고 네 경로 모두 C를 지나므로 C의 비정규화 매개중심성은 1+1+1+1=4입니다.</p>':'<p>40분 설정에서는 A→D 직접 엣지가 생깁니다. 따라서 이 순서쌍의 최단경로가 3단계에서 1단계로 줄고, A→D의 매개 점수에 B와 C가 더 이상 기여하지 않습니다.</p>')+
 '<p>클리크를 셀 때 이 그림을 어느 한 방향만 있어도 연결로 보는 비방향 그래프로 바꾸면, 최소 3명 기준 극대 클리크는 '+(cliques(ties,false,3).map(g=>g.map(i=>ids[i]).join('·')).join(', ')||'없음')+'입니다. E는 어떤 엣지도 받거나 보내지 않을 때도 노드 목록에 남습니다. 현재 방향 엣지 '+count+'개 중 반대 방향도 있는 엣지는 '+reciprocated+'개입니다.</p>'+
 '<details><summary>거리·근접·아이겐벡터 계산 더 보기</summary><p>아래 거리는 방향을 따라가는 최소 엣지 수입니다. 연결되지 않은 E 때문에 일반 근접중심성의 전체 거리 합에 무한이 들어갑니다. 예시에서는 도달하지 못하는 상대를 0으로 반영하는 조화 근접을 따로 계산합니다. 각 상대의 1/거리를 더한 뒤 여기서는 가능한 상대 4명으로 나눕니다.</p>'+
 table(['출발 → 도착',...ids],distance.map((line,i)=>[ids[i],...line.map(v=>Number.isFinite(v)?v:'∞')]))+
 table(['노드','외향 조화 근접','비방향 아이겐벡터'],ids.map((id,i)=>[id,harmonic[i].toFixed(3),eigen[i].toFixed(3)]))+
 '<p>아이겐벡터 열은 비교를 위해 관계를 이진·비방향으로 바꾼 값입니다. 각 사람의 점수를 이웃 점수의 합에 비례하도록 계산하고 전체 점수 벡터 길이를 1로 맞췄습니다. 방향 및 정규화 선택이 다르면 DCL의 숫자와 달라질 수 있습니다.</p></details>';
}
function qapStory(y){
 const x=matrix((i,j)=>Math.abs(scores[i]-scores[j]));
 const known=ids.map((_,i)=>i), swapped=[4,1,2,3,0];
 const flatten=(m,p)=>known.flatMap(i=>known.filter(j=>i!==j).map(j=>m[p[i]][p[j]]));
 const sx=flatten(x,known),sy=flatten(y,known),py=flatten(y,swapped);
 const result=qap(x,y);
 const adjacent=matrix((i,j)=>y[swapped[i]][swapped[j]]);
 const mean=a=>a.reduce((sum,v)=>sum+v,0)/a.length;
 const mx=mean(sx),my=mean(sy);
 const cross=sx.reduce((sum,v,k)=>sum+(v-mx)*(sy[k]-my),0);
 const xx=sx.reduce((sum,v)=>sum+(v-mx)**2,0);
 const yy=sy.reduce((sum,v)=>sum+(v-my)**2,0);
 return '<p>질문은 “관심도 차이가 작은 두 사람이 더 많이 이어서 말했는가?”입니다. X는 관심도 절대차, Y는 방향 발화 전환 횟수입니다. 관심도는 '+ids.map((id,i)=>id+'='+scores[i]).join(', ')+'로 설정했습니다.</p>'+
 '<div class="grid"><div><h4>X · 관심도 차이</h4>'+showMatrix(x)+'</div><div><h4>Y · 관찰 교류</h4>'+showMatrix(y)+'</div></div>'+
 '<p>A행 B열에서 X=|5−4|=1, Y='+y[0][1]+'입니다. 이처럼 자기 자신을 빼고 20개 방향 쌍에서 X와 Y를 나란히 꺼냅니다. X 평균은 '+mx.toFixed(2)+', Y 평균은 '+my.toFixed(2)+'이고, 각 쌍의 편차 곱을 더하면 '+cross.toFixed(2)+'입니다.</p>'+
 '<p>관찰 r = '+cross.toFixed(2)+' ÷ √('+xx.toFixed(2)+' × '+yy.toFixed(2)+') = <strong>'+result.r.toFixed(3)+'</strong>. 음수면 관심도 차이가 작은 사람 쌍에서 교류가 큰 방향의 관계를 뜻합니다.</p>'+
 '<details><summary>순열 한 번을 직접 보기 · A와 E를 교환</summary><p>Y의 A행과 E행을 바꾸고, A열과 E열도 함께 바꿉니다. 예를 들어 A→B는 원래 '+y[0][1]+'에서 '+adjacent[0][1]+'로 변합니다. X는 고정합니다. 이 경우 r은 '+pearson(sx,py).toFixed(3)+'입니다.</p>'+showMatrix(adjacent)+'</details>'+
 '<p>5! = '+result.total+'개의 노드 배치를 모두 계산했습니다. |r|이 관찰값 이상인 배치는 '+result.extreme+'개이므로 양측 p = '+result.extreme+'/'+result.total+' = <strong>'+result.p.toFixed(3)+'</strong>. 관심도가 교류를 일으켰다고 주장하려면 시간 순서와 대안 설명을 별도로 검토해야 합니다.</p>'+
 (gap===30?'<p><strong>DCL 실행 확인</strong> · 같은 X·Y를 불러오고 1,000회, 시드 42로 실행하면 r=−.5242, p=.1400이 표시됩니다. r은 앱과 같고, p는 순열 방식이 다릅니다. 두 결과 모두 .05보다 큽니다.</p>':'')+
 '<p>MR-QAP에서는 활동량 차이 같은 X를 더해, 그 변수가 같은 조건에서 관심도 차이의 계수를 해석합니다. <a href="#regression">MR-QAP 비교 실습으로 이동</a></p>';
}
function dclGuide(ties){
 const degrees=ids.map((id,i)=>({id,inDegree:ties.filter(row=>row[i]>0).length}));
 const result=qap(matrix((i,j)=>Math.abs(scores[i]-scores[j])),ties);
 const guides=[
 ['매트릭스 변환 · 관계 자료와 속성 자료의 차이',
  ['관계 Y를 만들 때는 엣지리스트의 Source, Target, Weight를 각각 출발 노드, 도착 노드, 집계값으로 읽습니다. 원자료의 A→B 두 건이 이미 하나의 Weight 2로 집계됐는지 확인합니다.',
   '인접행렬에서 행을 송신자, 열을 수신자로 정합니다. A행 B열에 '+ties[0][1]+'을 씁니다. 반대 방향 B행 A열에는 '+ties[1][0]+'을 씁니다. 관계가 관찰되지 않은 쌍은 0으로 표시하고, 관측에서 아예 빠진 값은 결측으로 구분합니다.',
   '속성 X를 만들 때는 A–E의 관심도에서 한 가지 변환 규칙을 선택합니다. 절대차는 A=5, B=4에서 |5−4|=1입니다. DCL에서 Difference를 고르면 부호가 있는 행−열이므로 B행 A열을 확인하세요. 절대차 예시를 재현하려면 아래 X CSV를 사용하면 됩니다.',
   'X와 Y에 동일한 ID가 들어 있는지 확인합니다. 이 사례의 E처럼 연결이 없는 참여자를 분석에 포함하려면 행·열이 0이어도 노드 목록에 유지합니다. 아래 Y CSV에는 E를 포함했습니다.'],
  '시험 답안 · 방향·계량 인접행렬의 A행 B열은 관찰 기간에 A의 발화에서 B의 발화로 이어진 전환 횟수이다. 관심도 절대차 행렬의 같은 셀에는 두 참여자의 관심도 점수 격차를 기록한다.'],
 ['중심성 계산 · 위치와 활동량을 분리',
  ['관계 인접행렬 Y를 준비합니다. 연결정도 중심성으로 대화 상대 수를 비교하려면 Weight가 양수인 셀을 1로 읽고, 반복 전환을 포함해서 비교하려면 Weight의 행 또는 열 합을 읽습니다.',
   '내향은 한 노드로 들어오는 열 방향, 외향은 그 노드에서 나가는 행 방향입니다. 이 예시에서 B의 내향 차수는 '+degrees[1].inDegree+'입니다. A→B의 Weight가 '+ties[0][1]+'이더라도 A는 한 명이므로 차수에 한 번만 셉니다.',
   '매개중심성을 볼 때는 방향을 유지하고 엣지가 있으면 거리 1로 둔 앱의 예시와 어떤 옵션이 같은지 확인합니다. 빈도가 높은 엣지를 거리처럼 그대로 사용하면 빈도가 큰 관계가 더 긴 길로 처리될 수 있습니다.',
   '최단경로가 없는 쌍과 정규화 방법을 확인합니다. 앱의 매개 값은 방향 순서쌍 기준의 비정규화 값이고, 근접 비교는 도달하지 못한 쌍을 0으로 처리한 조화 근접을 따로 보여 줍니다.'],
  '시험 답안 · 내향 연결정도 중심성은 해당 참여자를 향해 관계를 보낸 서로 다른 참여자 수이다. 매개중심성은 그 참여자가 다른 두 노드 사이의 최단경로에 포함되는 비중을 쌍별로 합한 값이다.'],
 ['하위집단 분석 · 클리크와 팩션',
  ['클리크를 분석하려면 먼저 방향 관계를 어떤 원칙으로 비방향화할지 정합니다. 두 방향 중 하나라도 있으면 연결하는 규칙과, 두 방향이 모두 있어야 연결하는 상호 규칙은 서로 다른 관계를 만듭니다.',
   '최소 크기를 3으로 두면 모든 구성원 쌍이 연결된 3명 이상의 극대 집단을 찾습니다. 한 사람이 여러 클리크에 속할 수 있으므로 개인별 최대 클리크 크기와 소속 클리크 개수를 따로 읽습니다.',
   '팩션의 경우 집단 수를 먼저 정합니다. 집단 수를 2에서 3으로 바꾼 뒤 내부에 빠진 연결과 집단 사이에 남은 연결을 비교합니다. DCL 적합도의 분모와 목적함수는 프로그램에서 사용한 기준을 확인합니다.'],
  '시험 답안 · 클리크는 구성원 사이의 완전 연결을 기준으로 발견한 하위집단이다. 팩션은 미리 정한 집단 수에 따라 노드를 서로 겹치지 않게 분할하고, 관찰 구조와 이상적 집단 구조가 얼마나 일치하는지 평가한다.'],
 ['시각화 · 그래프와 수치 연결',
  ['관계 자료 Y를 시각화 대상으로 고르고, 행→열 방향이 화살표의 꼬리→머리로 표시되는지 확인합니다.',
   '화살표의 색, 굵기, 숫자가 각각 무엇을 나타내는지 정합니다. 이 페이지에서 색 강조는 선택한 엣지, 화살표 옆 숫자는 Weight입니다. 노드 간 화면상의 거리는 계산에 쓰는 최단경로 길이와 구분합니다.',
   '그림에서 A→B를 찾고 Y의 A행 B열을 확인합니다. E가 그림에 나타나지 않으면 고립 노드가 입력 목록에 있었는지부터 점검합니다.'],
  '시험 답안 · 방향 화살표는 발화 전환의 순서를 나타내며, 엣지의 Weight는 동일한 방향으로 관찰된 전환 횟수이다. 그래프와 행렬에서 같은 방향 쌍을 교차 확인하였다.'],
 ['QAP 분석 · 상관과 회귀를 구분',
  ['QAP 화면에서 CSV 불러오기로 Y와 X를 등록합니다. 종속변수 Y에서 발화 전환 행렬을 고르고, 사용 가능한 네트워크 목록에서 관심도 절대차 행렬을 고른 다음 추가합니다.',
   'QAP 상관 탭에서 순열 횟수와 시드를 기록하고 실행합니다. 같은 참가자의 행과 열을 한꺼번에 재배치하는 이유는 관계 구조를 유지하며 X와 Y의 노드 대응만 바꾸기 위해서입니다.',
   '이 앱에서 선택한 세션 기준에서는 r='+result.r.toFixed(3)+', 전수 순열 p='+result.p.toFixed(3)+'입니다. r의 부호는 절대차와 전환 빈도가 함께 움직이는 방향이고, p는 관찰 결과만큼 극단적인 순열 비율입니다.',
   'MR-QAP 회귀(OLS)는 X를 추가한 뒤 다른 X를 고려한 상태에서 관심도 차이 1단위에 대한 Y 변화량을 봅니다. 단순 r과 회귀계수를 같은 값으로 읽지 않습니다.'],
  '시험 답안 · 관심도 절대차와 발화 전환 횟수 사이에 음의 관찰 상관이 나타났다. 이는 관심도가 비슷한 쌍에서 전환 횟수가 큰 방향이지만, 순열검정에서 5% 수준의 통계적 근거는 확인되지 않았다.']
 ];
 return '<p>수업용 DCL의 메뉴에 따라 예시를 재현합니다. 각 메뉴를 열면 입력 준비, 변환 규칙, 결과 읽기, 답안 문장을 차례로 볼 수 있습니다. 아래 CSV에는 A–E 다섯 노드가 같은 순서로 들어갑니다.</p>'+
 table(['DCL 메뉴','넣는 것','먼저 확인할 것','결과를 읽는 곳'],[
 ['매트릭스 변환','엣지리스트 또는 노드 속성표','Source·Target·Weight와 방향, 고립자 목록','Y의 A행 B열과 X의 A행 B열 비교'],
 ['중심성 계산','관계 행렬 Y','방향, 이진·계량과 정규화 옵션','같은 노드의 차수·강도·매개 값 비교'],
 ['하위집단 분석','비방향화한 관계 행렬','클리크 최소 크기 또는 팩션 집단 수','구성원·중복·분할 적합도'],
 ['시각화','관계 행렬 또는 엣지리스트','화살표, 굵기와 노드 라벨','A→B와 B→A의 방향과 Weight'],
 ['QAP 분석','관계 Y와 관심도 절대차 X','같은 노드 순서, 종속 Y, 독립 X, 순열 횟수와 시드','QAP 상관은 r과 p, MR-QAP 회귀(OLS)는 계수와 p']
 ])+'<div class="row"><button id="walk-download-y">관계 행렬 Y CSV</button><button id="walk-download-x">속성 행렬 X CSV</button><button id="walk-download-edges">엣지리스트 CSV</button></div>'+
 guides.map(([title,steps,answer],i)=>'<details'+(i===0?' open':'')+'><summary>'+title+'</summary><ol>'+steps.map(step=>'<li><p>'+step+'</p></li>').join('')+'</ol><p class="course-check">'+answer+'</p></details>').join('')+
 '<p>DCL 화면의 QAP 상관은 네트워크 데이터 불러오기 → 종속변수 Y·독립변수 X 지정 → QAP 상관분석 실행 순서입니다. DCL에서 임의 순열을 쓰면 앱의 120개 전수 순열과 p가 다를 수 있습니다.</p>';
}
function saveCsv(name,header,rows){
 const url=URL.createObjectURL(new Blob([header+'\r\n'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
 const link=document.createElement('a');link.href=url;link.download=name;link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function show(i){
 stage=i;
 const {ties,transitions,sessions}=build(example,gap,'forward',false);
 const rows=edgeRows(ties);
 const current=ids[edge[0]]+' → '+ids[edge[1]];
 const picked=transitions.filter(r=>r[2]===edge[0]&&r[3]===edge[1]&&r[4]==='엣지 집계');
 const check=recall(i);
 const steps=[
 '<p><strong>주제</strong> · AI 개발 오픈채팅방에서 관심도가 비슷한 참여자끼리 더 자주 이어서 말하는지 살펴봅니다.</p><p><strong>선정 이유</strong> · 전체 발화량만 보면 누가 누구와 교류했는지 알기 어렵습니다. 같은 참여자 쌍의 관심도 차이와 방향별 발화 전환을 맞춰 보면 연구 질문에 답할 수 있습니다.</p><p><strong>측정 규칙</strong> · 노드는 작성자, 엣지는 같은 세션에서 다른 작성자로 넘어간 발화 전환, Weight는 같은 방향 전환의 반복 수입니다. 명시적으로 답장했는지는 이 로그에서 확인할 수 없으므로 결과는 발화 인접성을 뜻합니다.</p>',
 '<p>시작 시각을 09:00으로 놓고 경과 분을 기록했습니다. 0분과 1분의 A 발화는 같은 세션에서 연달아 나왔으므로 한 묶음입니다. 6→40분은 34분이므로 30분 초과 규칙에서 세션을 분리합니다.</p>'+table(['시각','작성자','가상 원문'],messages.map(([m,id,msg])=>[String(9+Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),id,msg])),
 '<p>앞선 발화 작성자가 뒤의 다른 작성자와 같은 세션에 있으면, 이전→이후에 1을 더합니다. 현재는 '+sessions+'개 세션입니다.</p>'+table(['분','작성자 전환','판정'],transitions.map(r=>[r[0]+' → '+r[1],ids[r[2]]+' → '+ids[r[3]],r[4]]))+
 '<h4>같은 방향 전환을 합친 엣지리스트</h4>'+table(['Source','Target','Weight'],rows),
 '<p>관계 '+current+'를 선택했습니다. 해당 엣지는 '+(picked.length?picked.map(r=>r[0]+'→'+r[1]+'분').join(', ')+' 전환 '+picked.length+'건에서 생겼습니다.':'현재 시간 규칙에서 관찰되지 않았습니다.')+'</p><div id="walk-edge-select" class="row">'+rows.map(([a,b,n])=>'<button type="button" data-edge="'+a+b+'" aria-pressed="'+(a===ids[edge[0]]&&b===ids[edge[1]])+'">'+a+' → '+b+' · '+n+'</button>').join('')+'</div>'+nodeGraph(ties,edge)+markedMatrix(ties)+'<p>화살표의 꼬리는 행, 머리는 열, 화살표 옆 숫자는 Weight입니다. 예를 들어 '+current+'의 Weight는 '+ties[edge[0]][edge[1]]+'입니다.</p>',
 figures(ties)+'<p><a class="btn sm" href="#calculations">밀도와 중심성을 직접 계산해 보기</a></p>',
 qapStory(ties),
 dclGuide(ties)
 ];
 el('walk-sheet').innerHTML='<h3>'+(i+1)+'. '+names[i]+'</h3>'+check.html+'<details class="walk-reference"><summary>공통 예시의 계산과 해설</summary><div class="row"><label for="walk-gap">예시 세션 구분</label><select id="walk-gap"><option value="30"'+(gap===30?' selected':'')+'>30분 초과</option><option value="40"'+(gap===40?' selected':'')+'>40분 초과</option></select></div>'+steps[i]+'</details>'+compareStage(i)+
 '<div class="row">'+(i>0?'<button id="walk-prev">이전 단계</button>':'')+(i<names.length-1?'<button id="walk-next">다음 단계</button>':'')+'<button id="walk-load">이 데이터를 자유 실습에 넣기</button></div>';
 [...nav.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 el('walk-gap').onchange=e=>{gap=+e.target.value;show(stage);el('walk-gap').closest('details').open=true;el('walk-gap').focus()};
 el('walk-sheet').querySelector('.walk-recall').onclick=e=>{
   if(e.target.dataset.recall===undefined)return;
   const right=+e.target.dataset.recall===check.answer;
   if(right){save(check.key,'1');e.currentTarget.querySelector('summary').textContent='선행 개념 점검 · '+concepts[i][0]+' · 확인 완료'}
   el('walk-recall-feedback').textContent=(right?'맞았습니다. ':'다시 확인해 보세요. ')+check.why;
 };
 for(const [key,min,max] of [['gap',0,240],['cut',1,20],['min',2,5],['a',1,5]]){
   el('compare-'+key).onchange=e=>{
     const value=e.target.valueAsNumber;
     if(!Number.isInteger(value)||value<min||value>max){e.target.value=compareConfig[key];return}
     compareConfig[key]=value;show(i);el('compare-'+key).focus();
   };
 }
 for(const key of ['mode','method','binary','control']){
   el('compare-'+key).onchange=e=>{
     compareConfig[key]=key==='binary'?e.target.value==='true':e.target.value;show(i);el('compare-'+key).focus();
   };
 }
 el('compare-pin').onclick=()=>{base={...compareConfig};show(i);el('compare-pin').focus()};
 el('compare-reset').onclick=()=>{base={...defaults};compareConfig={...defaults};show(i);el('compare-reset').focus()};
 el('compare-preset').onclick=()=>{
   const change=i<2?['gap',33,34]:i<5?['cut',1,2]:i===5?['a',4,5]:['control','none','sender'];
   const [key,from,to]=change;
   base={...defaults,[key]:from};
   compareConfig={...defaults,[key]:to};
   show(i);el('compare-preset').focus();
 };
 el('walk-prev')?.addEventListener('click',()=>jump(i-1));
 el('walk-next')?.addEventListener('click',()=>jump(i+1));
 el('walk-edge-select')?.addEventListener('click',e=>{
  const key=e.target.dataset.edge;
  if(key){edge=[...key].map(id=>ids.indexOf(id));show(i);el('walk-edge-select').closest('details').open=true;el('walk-edge-select').querySelector('[data-edge="'+key+'"]').focus()}
 });
 el('walk-load').onclick=()=>{
  el('log').value=example;el('gap').value=compareConfig.gap;el('cut').value=compareConfig.cut;el('binary').checked=compareConfig.binary;
  el('direction').value=compareConfig.mode;el('minimum').value=compareConfig.min;el('method').value=compareConfig.method;
  el('outcome').value='ties';
  el('scores').querySelectorAll('input').forEach((input,k)=>input.value=k===0?compareConfig.a:scores[k]);
  el('update').click();el('baseline').click();location.hash='lab';
 };
 el('walk-download-y')?.addEventListener('click',()=>saveCsv('Y-chat-network.csv',','+ids.join(','),ties.map((r,k)=>[ids[k],...r])));
 const x=matrix((a,b)=>Math.abs(scores[a]-scores[b]));
 el('walk-download-x')?.addEventListener('click',()=>saveCsv('X-interest-distance.csv',','+ids.join(','),x.map((r,k)=>[ids[k],...r])));
 el('walk-download-edges')?.addEventListener('click',()=>saveCsv('chat-edges.csv','Source,Target,Weight',rows));
}
function jump(i){show(i);nav.children[i].focus();nav.scrollIntoView({block:'nearest'})}
show(0);
function renderMapGraph(){
 const target=el('diagram-network');
 if(target)target.innerHTML=nodeGraph(build(example,30,'forward',false).ties,[0,1],'course')+
 '<p class="small">공통 예시 · A→B Weight는 2입니다. E는 세션 경계를 넘는 전환을 집계하지 않아 고립되어 있습니다.</p>';
}
document.addEventListener('course-diagram-rendered',renderMapGraph);
renderMapGraph();
})();
