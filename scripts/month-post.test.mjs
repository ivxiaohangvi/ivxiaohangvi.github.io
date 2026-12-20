import test from 'node:test';
import assert from 'node:assert/strict';
import { makePlans } from '../src/lib/month-post/plans.js';
import { postcardImage } from '../src/lib/month-post/paint.js';
import { chronological, extract, compose } from '../src/lib/month-post/memory.js';

const row = (body, data = {}) => ({key:'2026-12',day:1,time:'09:00',data,body});
const plan = (text) => makePlans([row(text)])[0];

test('封存月份只留空白，遮盖文字不影响图像', () => {
  const [blank] = makePlans(['locked','sealedId','sample','draft','private'].map(k=>
    row('我去海边旅行了', {[k]:true, title:'离职',tags:['感冒'], images:['private.jpg']})));
  assert.equal(blank.title,'留白');
  assert.deepEqual(blank.used,[]);
  assert.deepEqual(blank.events,[]);
  assert.deepEqual(plan('骑车<span class="redact">去海边旅行</span>'),plan('骑车'));
});

test('口语和否定，区分吃饭和具体食物', () => {
  for (const word of ['骑车','骑自行车','骑了辆共享单车']) assert(plan(word).used.includes('自行车'));
  for (const word of ['吃早餐','午饭','吃饭']) {
    assert(plan(word).used.includes('餐具'));
    assert(!plan(word).used.includes('米饭'));
  }
  for (const word of ['早点睡','没吃早餐','骑摩托车','明天骑车']) assert.deepEqual(plan(word).used,[]);
});

test('跨年相似场景改选真实片段，空缺月份中断比较', () => {
  const month=(key,...texts)=>extract(key,texts.map((text,i)=>({text,day:i+1})));
  const desk='在公司工位喝咖啡';
  const [a,b,c]=chronological([month('2025-12',desk),month('2026-01',desk,'在海边的长椅上看书'),month('2026-03',desk)]);
  assert(compose(b).variation.changed);
  assert(compose(b).used.includes('海岸'));
  assert.deepEqual(compose(a).used,compose(c).used);
  assert(!c.previous);
});

test('小水怪只画一次，静态 WebP 可复现', () => {
  const p=plan('公司工位上放着奶茶和小水怪玩偶。');
  assert.deepEqual(p.slots.map(s=>s.id).sort(),['奶茶','小水怪'].sort());
  const image=postcardImage(p);
  assert.equal(image.toString('ascii',8,12),'WEBP');
  assert.deepEqual(image,postcardImage(p));
});
