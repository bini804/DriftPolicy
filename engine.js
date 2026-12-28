'use strict';
// Actions point north, east, south and west in that order.
const directions=[[-1,0],[0,1],[1,0],[0,-1]];

function parse(text) {
  const rows=text.trim().split(/\r?\n/).map(row=>row.trim());
  const w=rows[0].length;
  if(rows.length<2||rows.length>12||w<2||w>12||rows.some(r=>r.length!==w||/[^.#SGX]/.test(r)))
    throw Error('Use a rectangular 2–12 by 2–12 grid of . # S G X');
  const cells=rows.join('').split('');
  if(cells.filter(c=>c==='S').length!==1||!cells.includes('G'))
    throw Error('Place one start S and at least one goal G.');
  return {w,cells,start:cells.indexOf('S')};
}

function outcomes(grid,i,action,slip,cost) {
  const {w,cells}=grid;
  return [0,-1,1].map(turn=>{
    const [dy,dx]=directions[(action+turn+4)%4];
    const col=i%w+dx, row=Math.floor(i/w)+dy;
    const to=row*w+col;
    const next=col<0||col>=w||row<0||to>=cells.length||cells[to]==='#'?i:to;
    const reward=cells[next]==='G'?1:cells[next]==='X'?-1:-cost;
    return {next,reward,p:turn===0?1-slip:slip/2};
  });
}

function solve(text,slip=0.2,discount=0.95,cost=0.04) {
  const grid=parse(text);
  if(!(slip>=0&&slip<=0.6&&discount>=0&&discount<=0.99&&cost>=0&&cost<=1))
    throw Error('Check slip, discount and step cost.');
  const model=grid.cells.map((c,i)=>'.S'.includes(c)?
    directions.map((_,a)=>outcomes(grid,i,a,slip,cost)):[]);
  let values=grid.cells.map(()=>0);
  const errors=[];
  const evaluate=actions=>actions.map(branches=>branches.reduce((v,b)=>
    v+b.p*(b.reward+discount*values[b.next]),0));
  // Synchronous Bellman updates keep each sweep independent of cell order.
  do {
    const next=model.map(actions=>actions.length?Math.max(...evaluate(actions)):0);
    errors.push(Math.max(...next.map((v,i)=>Math.abs(v-values[i]))));
    values=next;
  } while(errors[errors.length-1]>1e-7&&errors.length<2500);
  const scores=model.map(evaluate);
  const policy=scores.map(row=>row.length?row.indexOf(Math.max(...row)):-1);
  return {...grid,values,policy,scores,errors,slip,discount,cost};
}
if(typeof module!=='undefined') module.exports={solve,parse,outcomes};
