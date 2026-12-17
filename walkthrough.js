{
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
const region=el('walkthrough-content');
region.innerHTML='<p>AI 개발 오픈채팅의 가상 로그입니다. 로그에 보이는 발화와 분석을 위해 정한 관계를 단계별로 대조하세요.</p><nav class="walk-steps" aria-label="분석 단계"></nav><div id="walk-sheet"></div>';
const nav=region.querySelector('nav');
names.forEach((name,i)=>{
 const button=document.createElement('button');button.type='button';button.textContent=(i+1)+'. '+name;
 button.onclick=()=>show(i);nav.append(button);
});
function nodeGraph(ties,chosen,prefix='walk'){
 const vertices=[[74,120],[194,48],[218,178],[357,177],[357,48]];
 const arrows=ties.flatMap((row,i)=>row.flatMap((weight,j)=>{
  if(!weight)return [];
  const [ax,ay]=vertices[i],[bx,by]=vertices[j],dx=bx-ax,dy=by-ay;
  const length=Math.hypot(dx,dy),ux=dx/length,uy=dy/length,offset=ties[j][i]?9:0;
  const x1=ax+21*ux-offset*uy,y1=ay+21*uy+offset*ux;
  const x2=bx-26*ux-offset*uy,y2=by-26*uy+offset*ux;
  const active=chosen?.[0]===i&&chosen?.[1]===j;
  const color=colors[active?1:0];
  return '<g><line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+(active?4:2)+'" marker-end="url(#'+prefix+'-arrow-'+Number(active)+')"/><text class="edge-weight" x="'+((x1+x2)/2-7*uy)+'" y="'+((y1+y2)/2+7*ux)+'">'+weight+'</text></g>';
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
 return '<p>아래 이름은 수업용 DCL 화면을 기준으로 적었습니다. 앱에서 만든 예시 CSV에는 A–E 다섯 노드가 같은 순서로 들어갑니다.</p>'+
 table(['DCL 메뉴','넣는 것','먼저 확인할 것','결과를 읽는 곳'],[
 ['매트릭스 변환','엣지리스트 또는 노드 속성표','Source·Target·Weight와 방향, 고립자 목록','Y의 A행 B열과 X의 A행 B열 비교'],
 ['중심성 계산','관계 행렬 Y','방향, 이진·계량과 정규화 옵션','같은 노드의 차수·강도·매개 값 비교'],
 ['하위집단 분석','비방향화한 관계 행렬','클리크 최소 크기 또는 팩션 집단 수','구성원·중복·분할 적합도'],
 ['시각화','관계 행렬 또는 엣지리스트','화살표, 굵기와 노드 라벨','A→B와 B→A의 방향과 Weight'],
 ['QAP 분석','관계 Y와 관심도 절대차 X','같은 노드 순서, 종속 Y, 독립 X, 순열 횟수와 시드','QAP 상관은 r과 p, MR-QAP 회귀(OLS)는 계수와 p']
 ])+'<div class="row"><button id="walk-download-y">관계 행렬 Y CSV</button><button id="walk-download-x">속성 행렬 X CSV</button><button id="walk-download-edges">엣지리스트 CSV</button></div>'+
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
 const steps=[
 '<p><strong>주제</strong> · AI 개발 오픈채팅방에서 관심도가 비슷한 참여자끼리 더 자주 이어서 말하는지 살펴봅니다.</p><p><strong>선정 이유</strong> · 전체 발화량만 보면 누가 누구와 교류했는지 알기 어렵습니다. 같은 참여자 쌍의 관심도 차이와 방향별 발화 전환을 맞춰 보면 연구 질문에 답할 수 있습니다.</p><p><strong>측정 규칙</strong> · 노드는 작성자, 엣지는 같은 세션에서 다른 작성자로 넘어간 발화 전환, Weight는 같은 방향 전환의 반복 수입니다. 명시적으로 답장했는지는 이 로그에서 확인할 수 없으므로 결과는 발화 인접성을 뜻합니다.</p>',
 '<p>시작 시각을 09:00으로 놓고 경과 분을 기록했습니다. 0분과 1분의 A 발화는 같은 세션에서 연달아 나왔으므로 한 묶음입니다. 6→40분은 34분이므로 30분 초과 규칙에서 세션을 분리합니다.</p>'+table(['시각','작성자','가상 원문'],messages.map(([m,id,msg])=>[String(9+Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),id,msg])),
 '<p>앞선 발화 작성자가 뒤의 다른 작성자와 같은 세션에 있으면, 이전→이후에 1을 더합니다. 현재는 '+sessions+'개 세션입니다.</p>'+table(['분','작성자 전환','판정'],transitions.map(r=>[r[0]+' → '+r[1],ids[r[2]]+' → '+ids[r[3]],r[4]]))+
 '<h4>같은 방향 전환을 합친 엣지리스트</h4>'+table(['Source','Target','Weight'],rows),
 '<p>관계 '+current+'를 선택했습니다. 해당 엣지는 '+(picked.length?picked.map(r=>r[0]+'→'+r[1]+'분').join(', ')+' 전환 '+picked.length+'건에서 생겼습니다.':'현재 시간 규칙에서 관찰되지 않았습니다.')+'</p><div id="walk-edge-select" class="row">'+rows.map(([a,b,n])=>'<button type="button" data-edge="'+a+b+'" aria-pressed="'+(a===ids[edge[0]]&&b===ids[edge[1]])+'">'+a+' → '+b+' · '+n+'</button>').join('')+'</div>'+nodeGraph(ties,edge)+markedMatrix(ties)+'<p>화살표의 꼬리는 행, 머리는 열, 화살표 옆 숫자는 Weight입니다. 예를 들어 '+current+'의 Weight는 '+ties[edge[0]][edge[1]]+'입니다.</p>',
 figures(ties),
 qapStory(ties),
 dclGuide(ties)
 ];
 el('walk-sheet').innerHTML='<div class="row"><label for="walk-gap">세션 구분</label><select id="walk-gap"><option value="30"'+(gap===30?' selected':'')+'>30분 초과</option><option value="40"'+(gap===40?' selected':'')+'>40분 초과</option></select></div><h3>'+(i+1)+'. '+names[i]+'</h3>'+steps[i]+
 '<div class="row">'+(i>0?'<button id="walk-prev">이전 단계</button>':'')+(i<names.length-1?'<button id="walk-next">다음 단계</button>':'')+'<button id="walk-load">이 데이터를 자유 실습에 넣기</button></div>';
 [...nav.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 el('walk-gap').onchange=e=>{gap=+e.target.value;show(stage);el('walk-gap').focus()};
 el('walk-prev')?.addEventListener('click',()=>jump(i-1));
 el('walk-next')?.addEventListener('click',()=>jump(i+1));
 el('walk-edge-select')?.addEventListener('click',e=>{
  const key=e.target.dataset.edge;
  if(key){edge=[...key].map(id=>ids.indexOf(id));show(i);el('walk-edge-select').querySelector('[data-edge="'+key+'"]').focus()}
 });
 el('walk-load').onclick=()=>{
  el('log').value=example;el('gap').value=gap;el('cut').value=1;el('binary').checked=false;
  el('direction').value='forward';el('minimum').value=3;el('method').value='절대차';
  el('outcome').value='ties';
  el('scores').querySelectorAll('input').forEach((input,k)=>input.value=scores[k]);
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
}
