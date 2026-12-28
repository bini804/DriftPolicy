const test = require('node:test');
const assert = require('node:assert/strict');
const {solve,parse,outcomes}=require('./engine.js');
const grid='SG\n.X';
test('immediate terminal reward',()=>assert.equal(solve(grid,0).values[0],1));
test('two moves discount once',()=>assert.equal(solve('S.G\n###',0,.9,.1).values[0],.8));
test('slip distribution',()=>assert.deepEqual(outcomes(parse(grid),0,1,.2,0).map(b=>b.p),[.8,.1,.1]));
test('boundaries and walls cause self-loops',()=>assert.deepEqual(outcomes(parse('S#\n.G'),0,0,.2,0).map(b=>b.next),[0,0,0]));
test('terminal cells have no next action',()=>assert.equal(solve(grid).policy[1],-1));
test('unreachable goal converges to geometric cost',()=>assert.ok(Math.abs(solve('S#\n#G',0,.9,.1).values[0]+1)<1e-5));
test('risky action averages outcomes',()=>assert.ok(Math.abs(solve('SG\nX.',.2,0,0).values[0]-.7)<1e-10));
test('malformed maps and settings',()=>{
  for(const s of ['S','SG\n...','SS\nG.','..\n..']) assert.throws(()=>parse(s));
  assert.throws(()=>solve(grid,.2,1));
});
