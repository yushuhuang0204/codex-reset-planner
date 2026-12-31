import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveLocale} from './locale.mjs';
import {planText} from './plan-text.mjs';
import {forecastText} from './forecast-text.mjs';
import {capacity} from './engine.mjs';
test('saved language wins; system language provides a safe fallback',()=>{
 assert.equal(resolveLocale('en','zh-CN'),'en');
 assert.equal(resolveLocale('zh-CN','en-US'),'zh-CN');
 assert.equal(resolveLocale('invalid','zh-TW'),'zh-CN');
 assert.equal(resolveLocale(null,'fr-FR'),'en');
});
test('English planning preserves uncertainty and percentage-point units',()=>{
 const now=Date.parse('2026-12-29T12:00Z');
 const p=capacity({primary:{usedPercent:35,resetsAt:now/1000+3600,windowDurationMins:300},secondary:{usedPercent:20,resetsAt:now/1000+7200}},new Date(now+10800000).toISOString(),null,now);
 const text=planText(p,'en');
 assert.match(text,/not yet enough data/);assert.match(text,/percentage points/);assert.match(text,/weekly reset comes first/);assert.doesNotMatch(text,/[\u3400-\u9fff]/);
 assert.match(planText(p),/正常周重置先到/);
});
test('English forecast preserves source text and deadline caveats',()=>{
 const f={state:'announced',deadline:'2027-01-01T20:00Z',window:{target_kind:'deadline'},source:{summary:'原始公告'}};
 const text=forecastText(f,'en');
 assert.match(text,/not an exact time/);assert.match(text,/Source text \(original\): 原始公告/);assert.match(text,/Plan assumption/);
 assert.equal(forecastText({state:'stale',message:'来源数据过期，暂停预告规划'},'en'),'Source data is stale; forecast-based planning is paused');
});
