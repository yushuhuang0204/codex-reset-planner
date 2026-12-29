import {test} from 'node:test';import assert from 'node:assert/strict';import {plan,signal} from './planner.mjs';
const now=Date.parse('2026-01-01T00:00Z'),iso=h=>new Date(now+h*3600000).toISOString();
test('概率不产生预告',()=>assert.equal(signal({updated_at:iso(0),probabilities:{rounded_24h:99}},now).state,'none'));
test('过期预告阻止计划',()=>assert.equal(signal({updated_at:iso(-1)},now).state,'stale'));
test('短窗口约束，截止不多算一个窗口',()=>{const r=plan({remaining:60,currentWindow:10,windowCapacity:10,rate:10,availableHours:20,nextWindow:iso(5),deadline:iso(15)},now);assert.equal(r.usable,30);assert.equal(r.unused,30)});
test('自然重置优先',()=>{const r=plan({remaining:60,currentWindow:10,windowCapacity:10,rate:10,availableHours:20,nextWindow:iso(5),deadline:iso(15),naturalReset:iso(2)},now);assert.equal(r.usable,10)});
