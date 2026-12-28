'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const percent = n => (100*n).toFixed(1)+'%';
let report;

function metrics(stats) {
  $('metrics').innerHTML = Object.entries(stats).map(([title,number]) =>
    '<div><small>'+esc(title)+'</small><strong>'+esc(number)+'</strong></div>').join('');
}
function run(action) {
  $('notice').textContent = '';
  try {
    report = action();
    $('save').disabled = false;
  } catch (error) {
    report = null;
    $('save').disabled = true;
    $('notice').textContent = error.message+' The last results remain on screen.';
  }
}
$('save').onclick = () => {
  if (!report) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  a.download = document.title+'.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),2000);
};
function pending() {
  $('notice').textContent = 'Inputs changed. Run again to refresh the results.';
  $('save').disabled = true;
}
const arrows=['↑','→','↓','←'];
const actions=['North','East','South','West'];
function inspect(r,i) {
  const a=r.policy[i];
  if(a<0) return;
  for(const b of $('map').children) b.classList.toggle('selected',+b.dataset.i===i);
  $('detail').innerHTML='<b>Row '+(Math.floor(i/r.w)+1)+' · Column '+(i%r.w+1)+'　 /　 '+actions[a]+
    ' '+arrows[a]+'</b><p>'+r.scores[i].map((x,j)=>actions[j]+' '+x.toFixed(3)).join('　 ·　 ')+'</p>';
}
function render(r) {
  const v=r.values[r.start];
  metrics({'Start value':v.toFixed(3),'First action':actions[r.policy[r.start]],'Sweeps':r.errors.length});
  $('map').style.gridTemplateColumns='repeat('+r.w+',minmax(60px,1fr))';
  $('map').innerHTML=r.cells.map((c,i)=>{
    if(r.policy[i]===-1) return '<button disabled class="'+(c==='#'?'wall':c==='G'?'goal':'trap')+'">'+
      (c==='#'?'':c==='G'?'G +1':'X −1')+'</button>';
    const color=r.values[i]<0?'#ffede5':'hsl(162,55%,'+(95-39*r.values[i])+'%)';
    return '<button data-i="'+i+'" style="background:'+color+'" aria-label="Cell '+(i+1)+' '+actions[r.policy[i]]+'">'+
      (c==='S'?'S ':'')+arrows[r.policy[i]]+'<small>'+r.values[i].toFixed(2)+'</small></button>';
  }).join('');
  inspect(r,r.start);
  const pts=r.errors.map((e,i)=>[5+630*i/Math.max(1,r.errors.length-1),75-70*e].join(',')).join(' ');
  $('curve').innerHTML='<svg viewBox="0 0 640 80"><polygon points="5,75 '+pts+' 635,75" fill="#b7e8d8"/>'+
    '<polyline points="'+pts+'" fill="none" stroke="#076653" stroke-width="3"/></svg><small>Final change '+r.errors.slice(-1)[0].toExponential(2)+'</small>';
}
$('map').onclick=e=>{
  const cell=e.target.closest('button');
  if(report&&cell&&!cell.disabled) inspect(report,+cell.dataset.i);
};
$('go').onclick=()=>run(()=>{
  $('risk').textContent=$('slip').value+'%';
  const r=solve($('data').value,+$('slip').value/100,+$('discount').value,+$('cost').value);
  render(r);
  return r;
});
$('slip').oninput=()=>$('go').click();
for(const id of ['data','discount','cost']) $(id).oninput=pending;
$('reset').onclick=()=>{
  $('data').value='........\n..#..#..\n..#..#..\n........\nSXXXXXXG';
  $('slip').value=20;
  $('discount').value=.95;
  $('cost').value=.04;
  $('go').click();
};
$('reset').click();
