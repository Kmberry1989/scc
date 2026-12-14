import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initializePreview} from '../preview.mjs';
function fixture(fail=false){
 const children=[];let disposed=false;
 class Vector3 {}
 class WebGLRenderer {constructor(){if(fail)throw Error('WebGL unavailable');this.domElement={}} setPixelRatio(n){this.ratio=n} dispose(){disposed=true}}
 class OrbitControls {constructor(camera,canvas){this.canvas=canvas}}
 const stage={append:n=>children.push(n),ownerDocument:{createElement:()=>({setAttribute(k,v){this[k]=v}})}};
 return {args:{THREE:{Vector3,WebGLRenderer},OrbitControls,camera:{},stage,pixelRatio:3},children};
}
test('unavailable graphics leaves a usable CPU-only studio and clear explanation',()=>{
 const {args,children}=fixture(true);const result=initializePreview(args);
 assert.equal(result.renderer,null);assert.equal(children[0].role,'status');assert.match(children[0].textContent,/STL exports still work/);
 assert.doesNotThrow(()=>result.orbit.update());assert.ok(result.orbit.target);
});
test('supported graphics retains the interactive preview and limits pixel density',()=>{
 const {args,children}=fixture();const result=initializePreview(args);assert.equal(result.renderer.ratio,2);assert.equal(children[0],result.renderer.domElement);assert.equal(result.orbit.enableDamping,true);
});
