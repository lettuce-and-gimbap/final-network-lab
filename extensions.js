function factions(ties,k) {
  let best=Infinity, solutions=[];
  function search(groups,count){
    if(groups.length===ids.length){
      if(count!==k)return;
      let errors=0, inside=0, outside=0, withinMissing=0;
      for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
        const edge=Boolean(ties[i][j]||ties[j][i]), same=groups[i]===groups[j];
        if(edge&&same)inside++;
        if(edge&&!same)outside++;
        if(!edge&&same)withinMissing++;
        if(edge!==same)errors++;
      }
      if(errors<best){best=errors;solutions=[]}
      if(errors===best)solutions.push({groups,inside,outside,withinMissing});
      return;
    }
    for(let g=0;g<Math.min(k,count+1);g++)search([...groups,g],Math.max(count,g+1));
  }
  search([],0);
  return {best,solutions};
}
function showFactions(){
  el('reg-output').replaceChildren();
  el('faction-output').replaceChildren();
  if(!current||el('error').textContent)return;
  const rows=['faction-base','faction-current'].map(id=>{
    const k=+el(id).value,{best,solutions}=factions(current.ties,k);
    const first=solutions[0];
    const groups=Array.from({length:k},(_,g)=>ids.filter((_,i)=>first.groups[i]===g).join('·'));
    return [k,groups.join(' / '),first.inside,first.withinMissing,first.outside,best,solutions.length];
  });
  el('faction-output').innerHTML='<p>현재 네트워크를 이진·비방향으로 보고, 집단 내부의 빠진 연결과 집단 사이의 실제 연결을 각각 1점으로 셉니다. 합이 가장 작은 분할을 전수 탐색합니다. 동점이면 첫 분할을 표시합니다.</p>'+
    table(['집단 수','대표 분할','내부 연결','내부 미연결','집단 간 연결','불일치 합','최적 분할 수'],rows)+
    '<p>집단을 늘리면 내부 미연결을 줄일 수 있지만, 기존 내부 연결이 집단 간 연결로 바뀔 수 있습니다. 이 실습의 목적함수와 DCL의 설정은 다를 수 있습니다.</p>';
}
function solve(a,b){
  const rows=a.map((row,i)=>[...row,b[i]]);
  for(let j=0;j<a.length;j++){
    let pivot=j;
    for(let i=j+1;i<a.length;i++)if(Math.abs(rows[i][j])>Math.abs(rows[pivot][j]))pivot=i;
    if(Math.abs(rows[pivot][j])<1e-9)return null;
    [rows[j],rows[pivot]]=[rows[pivot],rows[j]];
    const scale=rows[j][j];
    rows[j]=rows[j].map(x=>x/scale);
    for(let i=0;i<a.length;i++)if(i!==j){
      const multiplier=rows[i][j];
      rows[i]=rows[i].map((v,k)=>v-multiplier*rows[j][k]);
    }
  }
  return rows.map(row=>row.at(-1));
}
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
function fitRegression(x,y,logit){
  const p=x[0].length;
  const sum=y.reduce((a,b)=>a+b,0), mean=sum/y.length;
  if(y.every(v=>v===y[0]))return null;
  const gram=(weights,penalty)=>Array.from({length:p},(_,i)=>Array.from({length:p},(_,j)=>
    x.reduce((s,row,k)=>s+row[i]*row[j]*weights[k],0)+(i===j&&i>0?penalty:0)));
  const product=v=>Array.from({length:p},(_,j)=>x.reduce((s,row,i)=>s+row[j]*v[i],0));
  const cross=gram(y.map(()=>1),0);
  const linear=solve(cross,product(y));
  if(!linear)return null;
  if(!logit){
    const sse=y.reduce((s,v,i)=>s+(v-dot(x[i],linear))**2,0);
    const tss=y.reduce((s,v)=>s+(v-mean)**2,0);
    return {coeff:linear,fit:1-sse/tss};
  }
  const penalty=1;
  let coeff=[Math.log(mean/(1-mean)),...Array(p-1).fill(0)];
  const softplus=z=>Math.max(z,0)+Math.log1p(Math.exp(-Math.abs(z)));
  const loss=b=>x.reduce((s,row,i)=>{const z=dot(row,b);return s+softplus(z)-y[i]*z},0)+penalty*dot(b.slice(1),b.slice(1))/2;
  for(let t=0;t<80;t++){
    const probs=x.map(row=>1/(1+Math.exp(-dot(row,coeff))));
    const grad=product(y.map((v,i)=>v-probs[i])).map((v,i)=>i===0?v:v-penalty*coeff[i]);
    if(Math.max(...grad.map(Math.abs))<1e-5){
      const dataLoss=loss(coeff)-penalty*dot(coeff.slice(1),coeff.slice(1))/2;
      const nullLoss=-sum*Math.log(mean)-(y.length-sum)*Math.log1p(-mean);
      return {coeff,fit:1-dataLoss/nullLoss};
    }
    const step=solve(gram(probs.map(v=>v*(1-v)),penalty),grad);
    if(!step)return null;
    const oldLoss=loss(coeff);
    let scale=1;
    while(scale>1e-8){
      const next=coeff.map((v,i)=>v+scale*step[i]);
      if(loss(next)<=oldLoss){coeff=next;break}
      scale/=2;
    }
    if(scale<=1e-8)return null;
  }
  return null;
}
function regressionQap(matrices,y,logit){
  const order=ids.map((_,i)=>i);
  const flat=(m,permutation)=>order.flatMap(i=>order.filter(j=>j!==i).map(j=>m[permutation[i]][permutation[j]]));
  const columns=matrices.map(m=>flat(m,order));
  const response=flat(y,order);
  const x=response.map((_,i)=>[1,...columns.map(col=>col[i])]);
  const observed=fitRegression(x,response,logit);
  if(!observed)return null;
  const extreme=observed.coeff.map(()=>0);
  let total=0, failure=false;
  function permute(prefix,left){
    if(!left.length){
      const fit=fitRegression(x,flat(y,prefix),logit);
      if(!fit){failure=true;return}
      total++;
      fit.coeff.forEach((v,i)=>{if(Math.abs(v)>=Math.abs(observed.coeff[i])-1e-9)extreme[i]++});
      return;
    }
    left.forEach((i,k)=>permute([...prefix,i],left.filter((_,j)=>j!==k)));
  }
  permute([],order);
  return {...observed,total,p:failure?null:extreme.map(n=>n/total),ones:response.filter(v=>v===1).length};
}
const labels=['기준안','비교안'];
const options=(selected,optional)=>[...(optional?['제외']:[]),...Object.keys(conversions)].map(name=>'<option'+(name===selected?' selected':'')+'>'+name+'</option>').join('');
el('reg-controls').innerHTML=labels.map((label,i)=>'<div><strong>'+label+'</strong><label>X1 변환 <select id="reg-x1-'+i+'">'+options(i===0?'합':'곱',false)+'</select></label><label>X2 변환 <select id="reg-x2-'+i+'">'+options(i===0?'제외':'송신자',true)+'</select></label></div>').join('');
el('run-reg').onclick=()=>{
  if(!current||el('error').textContent){
    el('reg-output').textContent='위 네트워크 입력을 확인하세요.';return;
  }
  const logit=el('reg-family').value==='logit';
  const cut=el('reg-cut').valueAsNumber;
  if(logit&&(!Number.isInteger(cut)||cut<1)){
    el('reg-output').textContent='이진 기준은 1 이상의 정수로 입력하세요.';return;
  }
  const y=matrix((i,j)=>logit?Number(current.ties[i][j]>=cut):current.ties[i][j]);
  const scores=[...el('scores').querySelectorAll('input')].map(e=>e.valueAsNumber);
  const values=[scores,[4,5,2,1,3]];
  el('reg-output').innerHTML='<p>같은 Y를 두 모형에 사용합니다. 비대각 20셀을 사용하고, Y를 같은 행·열 순열로 120회 재배치합니다. 양측 p는 |b|가 관찰값 이상인 순열 비율입니다. DCL에서 선택한 순열 방식과 결과가 다를 수 있습니다.</p>'+
    (logit?'<p>LR은 완전 분리에서도 계산할 수 있도록 기울기에 L2 벌점 λ=1을 적용합니다. 오즈비는 이 벌점 모형의 exp(b)입니다. McFadden R²는 적합한 계수의 벌점 제외 로그우도로 계산합니다.</p>':'')+
    '<details><summary>종속행렬 Y 보기</summary>'+showMatrix(y)+'</details>'+
    '<div class="grid">'+labels.map((label,k)=>{
      const methods=[el('reg-x1-'+k).value,el('reg-x2-'+k).value];
      const predictors=methods.flatMap((method,i)=>method==='제외'?[]:[{
        name:'X'+(i+1)+' · '+method, data:matrix((a,b)=>conversions[method](values[i][a],values[i][b]))
      }]);
      const result=regressionQap(predictors.map(p=>p.data),y,logit);
      const details=predictors.map(p=>'<details><summary>'+p.name+'</summary>'+showMatrix(p.data)+'</details>').join('');
      if(!result)return '<div><h3>'+label+'</h3><p>계산할 수 없습니다. Y가 한 값으로만 채워졌는지, X가 상수이거나 다른 X와 완전히 중복되는지 확인하세요.</p>'+details+'</div>';
      const names=['절편',...predictors.map(p=>p.name)];
      return '<div><h3>'+label+'</h3><p>'+(logit?'McFadden R²':'R²')+' '+result.fit.toFixed(3)+(logit?' · Y=1 '+result.ones+'개':'')+'</p>'+
        table(['변수','b',...(logit?['오즈비']:[]),'순열 p'],names.map((name,i)=>[name,result.coeff[i].toFixed(3),...(logit?[Math.exp(result.coeff[i]).toFixed(3)]:[]),result.p?result.p[i].toFixed(3):'순열 적합 실패']))+details+'</div>';
    }).join('')+'</div><p>변환만 비교하려면 X2를 양쪽에서 제외하세요. X2를 추가하는 효과를 보려면 X1의 변환을 맞추세요. 합과 곱의 1단위는 뜻이 다르므로 계수 크기만으로 설명력을 비교하기 어렵습니다.</p>';
};
['faction-base','faction-current'].forEach(id=>el(id).onchange=showFactions);
el('regression').addEventListener('change',()=>el('reg-output').replaceChildren());
['gap','cut','minimum','direction','binary','method','scores','log','outcome'].forEach(id=>el(id).addEventListener('change',showFactions));
el('update').addEventListener('click',showFactions);
el('experiments').addEventListener('click',showFactions);
showFactions();
