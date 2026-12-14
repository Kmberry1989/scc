const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(process.env.SCC_SOURCE||'index.html','utf8');
const code=source.slice(source.indexOf('const fn='),source.indexOf('const stage='));
const context={Math};vm.createContext(context);vm.runInContext(code+';globalThis.compileMath=compile;',context);
test('powers associate to the right',()=>assert.equal(context.compileMath('2^3^2')(0,0),512));
test('powers precede unary minus and allow negative exponents',()=>{
 assert.equal(context.compileMath('-2^2')(0,0),-4);
 assert.equal(context.compileMath('2^-2')(0,0),.25);
 assert.equal(context.compileMath('(-2)^2')(0,0),4);
});
test('equations allow documented math and reject executable property syntax',()=>{
 assert.equal(context.compileMath('sin(PI/2)+pow(2,3)')(0,0),9);
 for(const expr of ['x;alert(1)','globalThis.x','sin(', '2 3'])assert.throws(()=>context.compileMath(expr));
});
