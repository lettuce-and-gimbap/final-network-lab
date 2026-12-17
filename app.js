const el=id=>document.getElementById(id);
const table=(headers,rows)=>'<div class="table"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const showMatrix=m=>table(['행 → 열',...ids],m.map((r,i)=>[ids[i],...r.map((v,j)=>i===j?'–':v)]));
const load=(key,fallback='')=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
el('lessons').innerHTML=lessons.map(([title,body])=>'<details><summary>'+title+'</summary><p>'+body+'</p></details>').join('');
el('scores').innerHTML=ids.map((id,i)=>'<label>'+id+' <input type="number" min="1" max="5" step="1" value="'+[5,4,1,2,3][i]+'"></label>').join('');
el('method').innerHTML=Object.keys(conversions).map(key=>'<option>'+key+'</option>').join('');
let current, transformed, edgeRows=[];
const settings=()=>({gap:el('gap').valueAsNumber,mode:el('direction').value,binary:el('binary').checked,cut:el('cut').valueAsNumber,min:el('minimum').valueAsNumber,method:el('method').value});
let baseline=settings();
const reasons=[
 '합은 두 사람의 공동 수준을 본다. 5+1과 3+3 모두 6이다.',
 '곱은 양수 척도에서 두 값이 함께 클 때 커진다. 합이 같은 5×1과 3×3은 각각 5와 9다. 척도에 0이나 음수가 있다면 곱의 의미가 달라진다.',
 '평균은 합을 2로 나눠 원척도에서 읽는다. 동일한 표본에서는 합과 상관이 같다.',
 'Difference는 행 점수−열 점수다. 누가 더 높은지가 중요할 때 쓴다.',
 '절대차는 격차의 크기를 본다. 양수 계수는 격차가 클수록 Y가 커지는 방향이다.',
 '음의 절대차는 가까울수록 값이 크다. 양수 계수는 더 유사한 쌍에서 Y가 큰 방향이다.',
 'Identity는 같은 범주인지 비교한다. 연속 점수에서는 똑같은 값만 1이므로 미세한 유사도는 반영하지 않는다.',
 '송신자 속성이 관계를 시작하는 쪽과 관련되는지 묻는다.',
 '수신자 속성이 관계를 받는 쪽과 관련되는지 묻는다.'
];
function compare(values,now){
  const buildCase=s=>build(el('log').value,s.gap,s.mode,s.binary,s.cut);
  const runs=[buildCase(baseline),buildCase(now)];
  const both=[baseline,now];
  const counts=runs.map((run,k)=>{
    const directed=['forward','reverse'].includes(both[k].mode);
    const active=run.ties.flatMap((row,i)=>row.filter((v,j)=>v>0&&(directed||i<j)));
    const groups=cliques(run.ties,false,both[k].min);
    return [run.sessions,active.length,active.reduce((a,b)=>a+b,0),(active.length/(directed?20:10)).toFixed(2),run.ties.filter((row,i)=>!row.some(Boolean)&&!run.ties.some(r=>r[i])).length,groups.map(g=>g.map(i=>ids[i]).join('–')).join(', ')||'없음'];
  });
  const changes=runs[0].transitions.flatMap((a,k)=>{
    const b=runs[1].transitions[k];
    return a[4]===b[4]?[]:[[a[0]+' → '+a[1],a[1]-a[0],ids[a[2]]+' → '+ids[a[3]],a[4],b[4]]];
  });
  const edges=ids.flatMap((id,i)=>ids.flatMap((to,j)=>{
    const [a,b]=runs.map(r=>r.ties[i][j]);
    return a===b?[]:[[id+' → '+to,...runs.map(r=>r.weights[i][j]),a,b]];
  }));
  const attrs=both.map(s=>matrix((i,j)=>conversions[s.method](values[i],values[j])));
  const metrics=runs.map((run,k)=>{
    const directed=['forward','reverse'].includes(both[k].mode);
    const groups=cliques(run.ties,false,both[k].min);
    const bet=betweenness(run.ties);
    return ids.map((_,i)=>{
      const incoming=run.ties.map(r=>r[i]);
      const own=groups.filter(g=>g.includes(i));
      return [incoming.filter(Boolean).length,run.ties[i].filter(Boolean).length,incoming.reduce((a,b)=>a+b,0),(bet[i]/(directed?1:2)).toFixed(2),Math.max(0,...own.map(g=>g.length)),own.length];
    });
  });
  el('comparison').innerHTML=table(['설정','기준안','현재'],[
    ['세션 간격',baseline.gap,now.gap],['방향',baseline.mode,now.mode],
    ['최소 Weight',baseline.cut,now.cut],['이진화',baseline.binary?'사용':'미사용',now.binary?'사용':'미사용'],
    ['최소 클리크',baseline.min,now.min],['속성 변환',baseline.method,now.method],
    ...['세션 수','엣지 수','최종 Weight 합','밀도','고립자 수','극대 클리크'].map((key,i)=>[key,counts[0][i],counts[1][i]])
  ])+'<h4>세션 경계와 전환</h4><p>연속 메시지의 간격이 기준을 초과할 때 세션을 나눕니다. 기준을 올리면 이전에 분리됐던 발화가 이어져 새 전환이 생길 수 있습니다.</p>'+
  (changes.length?table(['시각','간격','참여자','기준안','현재'],changes):'<p>판정 변화가 없습니다.</p>')+
  '<details><summary>현재 발화 전환 전체 보기</summary>'+table(['이전 분','이후 분','이전 작성자','이후 작성자','판정'],runs[1].transitions.map(r=>[r[0],r[1],ids[r[2]],ids[r[3]],r[4]]))+'</details>'+
  '<h4>관계 집계 → Weight 컷 → 이진화</h4><p>Weight가 최소 기준 미만이면 엣지를 지웁니다. 비방향 행렬의 대칭 셀은 아래 변화표에 각각 표시됩니다.</p>'+
  (edges.length?table(['셀','기준 집계','현재 집계','기준 최종','현재 최종'],edges):'<p>최종 관계 셀에 변화가 없습니다.</p>')+
  '<p>엣지리스트에서 달라진 행은 '+(edges.length?edges.map(r=>r[0]+' '+r[3]+' → '+r[4]).join(', '):'없음')+'입니다. 0은 해당 방향의 행이 엣지리스트에 없다는 뜻입니다. 발화 간격만 바꾸었을 때 새 행의 Weight는 이전에 다른 세션으로 분리했던 연속 발화가 합쳐지면서 추가된 전환 횟수입니다.</p>'+
  '<details><summary>기준안과 현재안 엣지리스트 전체 나란히 보기</summary><div class="grid">'+runs.map((run,k)=>'<div><h4>'+(k?'현재안':'기준안')+'</h4>'+table(['Source','Target','Weight'],run.ties.flatMap((row,i)=>row.flatMap((v,j)=>v&&(['forward','reverse'].includes(both[k].mode)||i<j)?[[ids[i],ids[j],v]]:[])))+'</div>').join('')+'</div></details>'+
  '<h4>구조 변화가 노드 지표에 미치는 영향</h4>'+table(['ID','내향 차수','외향 차수','내향 강도','매개중심성','최대 클리크 크기','클리크 개수'],ids.map((id,i)=>[id,...metrics[0][i].map((v,j)=>v+' → '+metrics[1][i][j])]))+
  '<h4>속성 변환 비교</h4><div class="grid">'+attrs.map((m,i)=>'<div><strong>'+both[i].method+'</strong><p>'+reasons[Object.keys(conversions).indexOf(both[i].method)]+'</p>'+showMatrix(m)+'</div>').join('')+'</div>'+
  '<p>예측 점검 · 위 변화에서 가장 먼저 바뀐 단계가 어디인지, 표에서 어떤 행 또는 셀이 그 증거인지 설명해 보세요.</p>';
}
[
  ['세션 30 → 40분',{gap:30},{gap:40}],
  ['Weight 1 → 2',{cut:1},{cut:2}],
  ['합 → 차',{method:'합'},{method:'Difference · 부호 있는 차'}],
  ['합 → 곱',{method:'합'},{method:'곱'}]
].forEach(([title,from,to])=>{
  const btn=document.createElement('button');
  btn.textContent=title;btn.style.marginRight='.4rem';
  btn.onclick=()=>{
    baseline={...settings(),...from};
    for(const [key,value] of Object.entries(to))el(key).value=value;
    update();
  };
  el('experiments').append(btn);
});
el('baseline').onclick=()=>{if(!el('error').textContent){baseline=settings();update()}};
function draw(ties,directed){
  const canvas=el('graph'), ctx=canvas.getContext('2d');
  const nodes=ids.map((_,i)=>[190+118*Math.cos(i*2*Math.PI/5-1.57),146+106*Math.sin(i*2*Math.PI/5-1.57)]);
  ties.forEach((row,i)=>row.forEach((weight,j)=>{
    if(!weight||(!directed&&i>j))return;
    const [x,y]=nodes[i], [a,b]=nodes[j], t=Math.atan2(b-y,a-x);
    const ux=Math.cos(t),uy=Math.sin(t), offset=directed?5:0;
    const ex=a-19*ux-offset*uy,ey=b-19*uy+offset*ux;
    ctx.strokeStyle='#007569';ctx.fillStyle='#007569';ctx.lineWidth=Math.min(6,1+weight);
    ctx.beginPath();ctx.moveTo(x+19*ux-offset*uy,y+19*uy+offset*ux);ctx.lineTo(ex,ey);ctx.stroke();
    if(directed){
      ctx.beginPath();ctx.moveTo(ex,ey);
      ctx.lineTo(ex-11*Math.cos(t-.45),ey-11*Math.sin(t-.45));
      ctx.lineTo(ex-11*Math.cos(t+.45),ey-11*Math.sin(t+.45));ctx.fill();
    }
  }));
  nodes.forEach(([x,y],i)=>{
    ctx.fillStyle='#123b38';ctx.beginPath();ctx.arc(x,y,17,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='white';ctx.font='bold 16px system-ui';ctx.textAlign='center';ctx.fillText(ids[i],x,y+5);
  });
}
function update(){
  el('error').textContent=''; el('qap-result').textContent='';
  current=null; edgeRows=[];
  el('export').disabled=true; el('qap').disabled=true;
  el('network').replaceChildren(); el('converted').replaceChildren();
  try{
    const gap=el('gap').valueAsNumber, minimum=el('minimum').valueAsNumber;
    if(!Number.isFinite(gap)||gap<0||!Number.isInteger(minimum)||minimum<2||minimum>5)
      throw Error('세션 기준은 0 이상, 최소 클리크 크기는 2–5 사이의 정수를 입력하세요.');
    const mode=el('direction').value;
    const directed=['forward','reverse'].includes(mode);
    const now=settings();
    if(!Number.isInteger(now.cut)||now.cut<1)throw Error('최소 Weight는 1 이상의 정수를 입력하세요.');
    current=build(el('log').value,gap,mode,now.binary,now.cut);
    const {ties,sessions}=current;
    edgeRows=ties.flatMap((row,i)=>row.flatMap((n,j)=>n&&(directed||i<j)?[[ids[i],ids[j],n]]:[]));
    const groups=cliques(ties,false,minimum);
    const degree=ids.map((id,i)=>{
      const incoming=ties.map(r=>r[i]);
      return [id,incoming.filter(Boolean).length,ties[i].filter(Boolean).length,incoming.reduce((a,b)=>a+b,0),Math.max(0,...groups.filter(g=>g.includes(i)).map(g=>g.length)),groups.filter(g=>g.includes(i)).length];
    });
    const density=edgeRows.length/(directed?20:10);
    el('network').innerHTML='<div class="grid"><div><h3>관계 그래프</h3><canvas id="graph" width="380" height="290" aria-label="관계 그래프. 같은 관계는 엣지리스트 표에서 확인할 수 있습니다."></canvas><p>세션 '+sessions+'개 · 밀도 '+density.toFixed(2)+' · 고립자 '+(degree.filter(r=>r[1]+r[2]===0).map(r=>r[0]).join(', ')||'없음')+'</p></div><div><h3>엣지리스트</h3>'+table(['Source','Target','Weight'],edgeRows)+'<h3>관계 행렬</h3>'+showMatrix(ties)+'</div></div><h3>노드 지표와 극대 클리크</h3><p>방향 관계의 클리크는 어느 한 방향에 연결이 있으면 인접으로 간주합니다. 상호 연결만 보려면 비방향 · 양방향 관찰을 선택하세요. 크기와 개수는 설정한 최소 크기를 충족한 클리크 기준입니다.</p>'+table(['ID','내향 차수','외향 차수','내향 강도','최대 크기','소속 개수'],degree)+'<p>극대 클리크 · '+(groups.map(g=>g.map(i=>ids[i]).join('–')).join(', ')||'없음')+'</p>';
    draw(ties,directed);
    const between=betweenness(ties);
    const incoming=degree.map(r=>r[1]);
    const concentration=incoming.reduce((sum,v)=>sum+Math.max(...incoming)-v,0)/(directed?16:12);
    el('network').insertAdjacentHTML('beforeend','<h3>중심성과 집중도</h3><p>연결정도 집중도 '+concentration.toFixed(2)+' · '+(directed?'내향 차수':'비방향 차수')+'의 Freeman 정규화. 매개중심성은 연결 유무로 최단경로를 구한 비정규화 값입니다.</p>'+table(['ID','매개중심성'],ids.map((id,i)=>[id,(between[i]/(directed?1:2)).toFixed(2)])));
    el('export').disabled=false;
    const values=[...el('scores').querySelectorAll('input')].map(e=>e.valueAsNumber);
    if(values.some(x=>!Number.isInteger(x)||x<1||x>5))throw Error('속성값은 1–5 사이의 정수를 입력하세요.');
    transformed=matrix((i,j)=>conversions[el('method').value](values[i],values[j]));
    el('converted').innerHTML=showMatrix(transformed);
    compare(values,now);
    el('qap').disabled=false;
  }catch(error){el('error').textContent=error.message}
}
for(const id of ['gap','cut','minimum','direction','binary','method','scores','log','outcome'])
  el(id).addEventListener('change',update);
el('update').onclick=update;
el('export').onclick=()=>{
  const url=URL.createObjectURL(new Blob(['Source,Target,Weight\r\n'+edgeRows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  const link=document.createElement('a');link.href=url;link.download='practice-edgelist.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
el('qap').onclick=()=>{
  const y=el('outcome').value==='ties'?current.ties:matrix((i,j)=>[4,5,2,1,3][i]-[4,5,2,1,3][j]);
  const result=qap(transformed,y);
  el('qap-result').textContent=result?
    '관찰 r = '+result.r.toFixed(3)+' · 양측 p = '+result.p.toFixed(3)+' ('+result.extreme+'/'+result.total+'). Y의 행과 열에 동일한 순열을 적용하고 |r|이 관찰값 이상인 비율을 계산했습니다. A–E 유지, 대각선 제외, 비방향도 양쪽 셀 사용.':
    '한 행렬의 비대각 값이 모두 같아서 상관계수를 계산할 수 없습니다. 속성값이나 변환 방식을 바꿔 보세요.';
};
function progress(){
  const answers=questions.map((_,i)=>load('sna-answer-'+i)).filter(Boolean);
  el('progress').textContent='제출 '+answers.length+' / '+questions.length+' · 정답 '+answers.filter(a=>a==='correct').length;
}
questions.forEach(([topic,prompt,options,correct,explanation],i)=>{
  const form=document.createElement('form');
  form.innerHTML='<fieldset><legend>'+topic+'</legend><p>'+prompt+'</p>'+options.map((option,j)=>'<label><input type="radio" required name="answer" value="'+j+'"> '+option+'</label>').join('')+'<button>답 확인</button><div class="feedback" aria-live="polite"></div></fieldset>';
  form.onsubmit=e=>{
    e.preventDefault();
    const right=Number(new FormData(form).get('answer'))===correct;
    form.querySelector('.feedback').textContent=(right?'맞았습니다. ':'다시 풀어보세요. ')+explanation;
    save('sna-answer-'+i,right?'correct':'incorrect');progress();
  };
  el('questions').append(form);
});
writing.forEach(([title,criterion],i)=>{
  const block=document.createElement('div');
  block.innerHTML='<label for="response-'+i+'">'+title+'</label><textarea id="response-'+i+'" rows="3"></textarea><details><summary>자가 채점 기준 보기</summary><p>'+criterion+'</p></details>';
  const field=block.querySelector('textarea');
  field.value=load('sna-writing-'+i);
  field.oninput=()=>save('sna-writing-'+i,field.value);
  el('writing').append(block);
});
progress();update();
const reports={
  sq:{
    kind:'MR-QAP · 종속행렬은 소속감의 행−열 차이',
    headings:['변수','b','β','t','순열 p'],
    rows:[['발화량 차이','.0004','.2744','13.8274','.1490'],['최대클리크크기 차이','.0211','.3864','36.4813','.0000'],['클리크개수 차이','.0010','.0852','4.1955','.6580']],
    prompt:'두 참여자의 클리크 크기 차이가 1 커질 때, 모형에서 기대되는 소속감 차이 변화는 얼마인가요? 왜 발화량은 t가 커도 유의하다고 보고하기 어렵나요?',
    answer:'다른 두 행렬을 고정하면 기대되는 소속감 차이는 0.0211 증가한다. 발화량은 순열 귀무분포와 비교한 양측 p=.1490이므로 .05 기준을 통과하지 않는다. R²=.4537, 1,000회 순열이다.'
  },
  mr:{
    kind:'MR-QAP · 종속행렬은 게시글 조회 수 유사도',
    headings:['변수','b','β','순열 p'],
    rows:[['게시글 작성 수 유사도','.3461','.3312','0'],['수신자 댓글 작성 수','.0000','.0295','.4640'],['송신자 댓글 작성 수','.0000','.0295','.4820']],
    prompt:'게시글 작성 수 유사도의 결과를 문장으로 설명하고, 송신자와 수신자의 해석 단위를 비교하세요.',
    answer:'두 댓글 작성 수 행렬을 고려한 상태에서, 게시글 작성 수 유사도가 높은 쌍은 조회 수 유사도도 높게 나타났다. 송신자 열은 관계의 출발자 속성, 수신자 열은 도착자 속성을 나타낸다. p의 0은 출력 표시다.'
  },
  lr:{
    kind:'LR-QAP · 과제 2 저장 결과 발췌',
    headings:['변수','b','오즈비','순열 p'],
    rows:[['게시글 작성 수 유사도','−.0000','1','.5970'],['수신자 댓글 작성 수','−.0000','1','.2220'],['송신자 댓글 작성 수','−.0000','1','.2470']],
    prompt:'오즈비 1과 p=.5970을 각각 어떻게 읽나요? LR-QAP를 선택하기 전에 Y에서 무엇을 확인하나요?',
    answer:'표시 정밀도에서 오즈의 변화가 1에 가깝고, 순열 p는 .05보다 크다. Y가 0과 1로 구성되는지, 1이 어떤 사건이며 어떻게 이진화했는지 확인한다. 이 발췌만으로 이진화 임계값은 확인할 수 없다.'
  }
};
function showReport(){
  const key=el('report').value;
  const {kind,headings,rows,prompt,answer}=reports[key];
  el('report-body').innerHTML='<p>'+kind+'</p>'+table(headings,rows)+'<label for="interpretation">'+prompt+'</label><textarea id="interpretation" rows="3"></textarea><details><summary>해설과 비교하기</summary><p>'+answer+'</p></details>';
  el('interpretation').value=load('sna-report-'+key);
  el('interpretation').oninput=e=>save('sna-report-'+key,e.target.value);
}
el('report').onchange=showReport;
showReport();
function showPersona(){
  const rule=el('persona-rule').value;
  const base=[
    ['정보 얻기','4 · 오류 해결에 도움을 받았다는 진술'],
    ['소속감','4 · 우리 팀처럼 느낀다는 진술'],
    ['구성원 신뢰','NA · 신뢰에 대한 직접 진술 없음']
  ];
  const rows=base.map(([item,score],i)=>[item,score,
    rule==='two'&&i<2?'NA · 독립 근거가 1개뿐':rule==='proxy'&&i===2?'3 · 정보 활용을 신뢰의 단서로 가정':score
  ]);
  el('persona-output').innerHTML=table(['문항','기준안','현재'],rows)+'<p>4점은 긍정적인 직접 진술에 부여한 가상 코딩 예시입니다. 정보 활용 경험만으로 신뢰를 추정하는 규칙을 적용했을 때 달라지는 셀을 찾아보세요.</p>';
}
el('persona-rule').onchange=showPersona;
showPersona();
