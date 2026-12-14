import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import * as THREE from '../assets/vendor/three/three.module.js';
const html=fs.readFileSync('index.html','utf8');
function take(start,end){return html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));}
const code=take('const fn=','const stage=')+'\n'+take('function height(','function rounded(')+'\n'+take('function roundXY(','fn.hypot=');
const context={THREE,Math,state:{rotation:0,scale:1,offset:0,intensity:.65,invert:false},mat:new THREE.MeshStandardMaterial()};
vm.createContext(context);vm.runInContext(code+';globalThis.tile=makeTile;globalThis.equation=compile;',context);
const exporterCode=fs.readFileSync('assets/vendor/three/addons/exporters/STLExporter.js','utf8').replace(/from 'three'/g,`from '${pathToFileURL(path.resolve('assets/vendor/three/three.module.js'))}'`);
const {STLExporter}=await import('data:text/javascript;base64,'+Buffer.from(exporterCode).toString('base64'));
test('flat rounded tile exports finite binary STL at declared 63 x 63 x 3 mm dimensions',()=>{
 const tile=context.tile(()=>0,63,63);tile.geometry.computeBoundingBox();const size=tile.geometry.boundingBox.getSize(new THREE.Vector3());
 assert.ok(Math.abs(size.x-63)<1e-5);assert.ok(Math.abs(size.y-63)<1e-5);assert.ok(Math.abs(size.z-3)<1e-5);
 const p=tile.geometry.attributes.position;for(let i=0;i<p.count;i++)assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
 const binary=new STLExporter().parse(tile,{binary:true});assert.equal(binary.byteLength,84+binary.getUint32(80,true)*50);assert.ok(binary.getUint32(80,true)>0);
 tile.geometry.dispose();
});
test('heightfield rejects nonfinite output at any sampled vertex',()=>assert.throws(()=>context.tile((x,y)=>x>1?Infinity:0,63,63),/finite/));
