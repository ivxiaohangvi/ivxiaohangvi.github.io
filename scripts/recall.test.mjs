import { test } from 'node:test';
import assert from 'node:assert/strict';
import { excerpt, pick } from '../src/lib/recall.js';

const body = '傍晚下了一阵雨，窗台上的花终于开了。';
test('动态保留短句，略过纯图、重复语气词、涂黑和退出的内容', () => {
  const moment = { collection:'moments', data:{} };
  assert.equal(excerpt({...moment,body:'下雪啦！好冷。'}), '下雪啦！好冷。');
  for (const text of [undefined, '哈哈哈哈', '今天天晴了<span class="redact">██</span>']) {
    assert.equal(excerpt({...moment,body:text}), '');
  }
  assert.equal(excerpt({...moment,body,data:{recall:false}}), '');
});
test('只取原句，整篇排除封存、涂黑、附件、示例和主动退出的日记', () => {
  assert.equal(excerpt({data:{}, body: `哈哈哈。${body}下一句话。`}), body);
  for (const data of [{locked:true}, {sample:true}, {sealedId:'a'}, {recall:false}, {attachments:[{}]}]) {
    assert.equal(excerpt({data,body}), '');
  }
  for (const suffix of ['<span class="redact">隐去</span>', ' https://example.org', ' 12345678901']) {
    assert.equal(excerpt({data:{}, body:body + suffix}), '');
  }
});

test('候选池很小时也能轮换，不立即重复', () => {
  const notes = [{href:'a',day:1}, {href:'b',day:2}];
  assert.equal(pick(notes, ['a','b'], 60).href, 'b');
  assert.equal(pick(notes.slice(0,1), ['a'], 60).href, 'a');
});
