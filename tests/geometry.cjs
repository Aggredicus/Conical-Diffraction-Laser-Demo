// Run with node tests/geometry.cjs from the repository root.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const source = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(source, 'Inline JavaScript must exist');
new vm.Script(source, {filename:'index.html'});
// Execute the actual pure functions and embedded test suite without browser DOM.
const geometry = source.slice(source.indexOf('function sinc('), source.indexOf('function color('));
const checks = source.slice(source.indexOf('function tests('), source.indexOf("$('tests').textContent"));
assert.ok(geometry.includes('function ray(') && checks.includes('function tests('));
const result = vm.runInNewContext('const rad = Math.PI/180;\n'+geometry+'\n'+checks+'\ntests();');
console.log(result);
assert.match(result, /^PASS /);
const extra = vm.runInNewContext(geometry + '\nJSON.stringify([shape(75*Math.PI/180,1),shape(-75*Math.PI/180,1),shape(75*Math.PI/180,2)])');
const [positive,negative,double] = JSON.parse(extra);
assert.ok(Math.abs(positive.center + negative.center)<1e-12);
assert.ok(Math.abs(positive.a - negative.a)<1e-12);
assert.ok(Math.abs(positive.b - negative.b)<1e-12);
assert.ok(Math.abs(double.a - 2*positive.a)<1e-12);
assert.ok(Math.abs(double.b - 2*positive.b)<1e-12);
assert.ok(Math.abs(positive.center-positive.a)<1e-12);
console.log('PASS: mirror symmetry, ellipse intercept and distance scaling');
