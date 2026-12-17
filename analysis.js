const ids = ['A','B','C','D','E'];
const matrix = fn => ids.map((_,i) => ids.map((_,j) => i === j ? 0 : fn(i,j)));
const conversions = {
  '합': (a,b) => a+b, '곱': (a,b) => a*b, '평균': (a,b) => (a+b)/2,
  'Difference · 부호 있는 차': (a,b) => a-b,
  '절대차': (a,b) => Math.abs(a-b), '연속형 유사성 예시 · 음의 절대차': (a,b) => -Math.abs(a-b),
  'Identity · 동일성': (a,b) => Number(a===b),
  '송신자': a => a, '수신자': (_,b) => b
};
function build(log,gap,mode,binary,cut=1) {
  const pairs = log.trim().split(/\r?\n/).map(line => {
    const [minute,id,...rest] = line.split(',').map(x=>x.trim());
    if (!minute || !Number.isFinite(+minute) || +minute<0 || !ids.includes(id) || rest.length)
      throw Error('각 줄에 0 이상의 분과 A–E 중 하나를 입력하세요. 예: 2,B');
    return [+minute,ids.indexOf(id)];
  }).sort((a,b)=>a[0]-b[0]);
  const raw = matrix(()=>0);
  let previous, sessions=0;
  const transitions=[];
  for (const [time,id] of pairs) {
    if (!previous || time-previous[0]>gap) {
      sessions++;
      if(previous)transitions.push([previous[0],time,previous[1],id,'세션 분리']);
    } else if(previous[1]!==id) {
      raw[previous[1]][id]++;
      transitions.push([previous[0],time,previous[1],id,'엣지 집계']);
    } else transitions.push([previous[0],time,previous[1],id,'연속 발화 병합']);
    previous=[time,id];
  }
  const weights=matrix((i,j)=>{
    const a=raw[i][j], b=raw[j][i];
    const value={forward:a,reverse:b,either:a+b,mutual:a&&b?a+b:0}[mode];
    return value;
  });
  const ties=matrix((i,j)=>weights[i][j]>=cut?(binary?1:weights[i][j]):0);
  return {ties,sessions,weights,transitions};
}
function cliques(ties, mutual, size) {
  const adjacent=(i,j)=>mutual?ties[i][j]&&ties[j][i]:ties[i][j]||ties[j][i];
  const candidates=[];
  for(let mask=1;mask<2**ids.length;mask++){
    const nodes=ids.map((_,i)=>i).filter(i=>mask & (1<<i));
    if(nodes.length>=size && nodes.every((i,k)=>nodes.slice(k+1).every(j=>adjacent(i,j))))
      candidates.push({mask,nodes});
  }
  return candidates.filter(a=>!candidates.some(b=>a!==b && (a.mask & b.mask)===a.mask)).map(a=>a.nodes);
}
function pearson(x,y){
  const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const mx=mean(x),my=mean(y);
  let xy=0,xx=0,yy=0;
  x.forEach((v,i)=>{const a=v-mx,b=y[i]-my; xy+=a*b;xx+=a*a;yy+=b*b});
  return xy/Math.sqrt(xx*yy);
}
function betweenness(ties) {
  const result=ids.map(()=>0);
  ids.forEach((_,source)=>{
    const distance=ids.map(()=>Infinity), paths=ids.map(()=>0);
    const parents=ids.map(()=>[]), queue=[source], dependency=ids.map(()=>0);
    distance[source]=0; paths[source]=1;
    for(const i of queue){
      ties[i].forEach((weight,j)=>{
        if(!weight)return;
        if(distance[j]===Infinity){distance[j]=distance[i]+1;queue.push(j)}
        if(distance[j]===distance[i]+1){paths[j]+=paths[i];parents[j].push(i)}
      });
    }
    for(const j of queue.reverse()){
      for(const i of parents[j])dependency[i]+=paths[i]/paths[j]*(1+dependency[j]);
      if(j!==source)result[j]+=dependency[j];
    }
  });
  return result;
}
function qap(x,y){
  const rows=ids.map((_,i)=>i);
  const flat=(m,p)=>rows.flatMap(i=>rows.filter(j=>j!==i).map(j=>m[p[i]][p[j]]));
  const observed=flat(x,rows), r=pearson(observed,flat(y,rows));
  if(!Number.isFinite(r))return null;
  let total=0,extreme=0;
  function permute(prefix,left){
    if(!left.length){
      total++;
      if(Math.abs(pearson(observed,flat(y,prefix)))>=Math.abs(r)-1e-12)extreme++;
      return;
    }
    left.forEach((i,k)=>permute([...prefix,i],left.filter((_,j)=>j!==k)));
  }
  permute([],rows);
  return {r,total,extreme,p:extreme/total};
}
if(typeof module!=='undefined')module.exports={matrix,conversions,build,cliques,qap,betweenness};
