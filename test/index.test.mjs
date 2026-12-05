// SPDX-License-Identifier: MIT
// Copyright 2026 جمال أيمن (Gamal Ayman)

import test from 'node:test';
import assert from 'node:assert/strict';
import { key, compare, sort, sortBy, group, alphabet, orders } from '../src/index.mjs';

test('the default alphabet is the hamza and the 28 letters, ha before waw', () => {
  assert.equal(alphabet.length, 29);
  assert.ok(alphabet.startsWith('ءا'));
  assert.ok(alphabet.endsWith('هوي'));
  assert.ok(orders.dictionary.endsWith('وهي'));
});

test('order: dictionary puts waw before ha', () => {
  assert.deepEqual(sort(['هاء', 'واو', 'ياء']), ['هاء', 'واو', 'ياء']);
  assert.deepEqual(sort(['هاء', 'واو', 'ياء'], { order: 'dictionary' }), ['واو', 'هاء', 'ياء']);
});

test('order: any string of letters works as a custom order', () => {
  const byWawFirst = 'ءابتثجحخدذرزسشصضطظعغفقكلمنوهي';
  assert.deepEqual(sort(['هاء', 'واو'], { order: byWawFirst }), ['واو', 'هاء']);
});

test('letters sort in alphabetical order', () => {
  assert.deepEqual(sort(['ياء', 'واو', 'هاء', 'نون', 'ميم', 'لام', 'كاف', 'قاف', 'باء', 'ألف']),
    ['ألف', 'باء', 'قاف', 'كاف', 'لام', 'ميم', 'نون', 'هاء', 'واو', 'ياء']);
});

test('a whole word list sorts the way a reader expects', () => {
  const words = ['مسجد', 'كتاب', 'بيت', 'شمس', 'قمر', 'علم', 'درس', 'حديقة', 'طالب', 'زهرة', 'رجل', 'جبل', 'ثوب', 'تمثال'];
  assert.deepEqual(sort(words),
    ['بيت', 'تمثال', 'ثوب', 'جبل', 'حديقة', 'درس', 'رجل', 'زهرة', 'شمس', 'طالب', 'علم', 'قمر', 'كتاب', 'مسجد']);
});

test('hamza forms are one letter by default', () => {
  assert.equal(compare('أحمد', 'احمد'), 0);
  assert.equal(compare('إبراهيم', 'ابراهيم'), 0);
  assert.equal(compare('آدم', 'ادم'), 0);
});

test('hamza: distinct keeps أ إ آ after ا, in that order', () => {
  assert.deepEqual(sort(['آدم', 'أحمد', 'احمد', 'إبراهيم'], { hamza: 'distinct' }),
    ['احمد', 'أحمد', 'إبراهيم', 'آدم']);
});

test('ta marbuta sorts as ha and alef maqsura as ya', () => {
  assert.equal(compare('مدرسة', 'مدرسه'), 0);
  assert.equal(compare('مستشفى', 'مستشفي'), 0);
  assert.equal(compare('مؤمن', 'مومن'), 0);
  assert.equal(compare('مسؤول', 'مسوول'), 0);
});

test('diacritics and tatweel carry no order', () => {
  assert.equal(compare('كِتَابٌ', 'كتاب'), 0);
  assert.equal(compare('كتـــاب', 'كتاب'), 0);
  assert.equal(compare('إِنَّمَا', 'انما'), 0);
});

test('the article is ignored only when asked', () => {
  // without the option the article is a letter, so الكتاب sorts under alef, far from كتاب
  assert.equal(compare('الكتاب', 'كتاب'), -1);
  assert.equal(compare('كتاب', 'الكتاب'), 1);
  assert.equal(compare('الكتاب', 'كتاب', { article: true }), 0);
  assert.deepEqual(sort(['البيت', 'كتاب', 'الدرس'], { article: true }), ['البيت', 'الدرس', 'كتاب']);
});

test('Arabic-Indic digits sort with Latin ones', () => {
  assert.equal(compare('بند ٢', 'بند 2'), 0);
  assert.equal(compare('بند ١٠', 'بند 10'), 0);
});

test('numeric order only when asked', () => {
  assert.deepEqual(sort(['بند 10', 'بند 2']), ['بند 10', 'بند 2']);
  assert.deepEqual(sort(['بند 10', 'بند 2'], { numeric: true }), ['بند 2', 'بند 10']);
  assert.deepEqual(sort(['بند ١٠', 'بند ٢'], { numeric: true }), ['بند ٢', 'بند ١٠']);
});

test('Latin and symbols come after Arabic', () => {
  assert.equal(compare('ا', 'a'), -1);
  assert.deepEqual(sort(['node', 'أحمد', '2026', 'بيت']), ['أحمد', 'بيت', '2026', 'node']);
});

test('sort does not touch the input', () => {
  const input = ['ب', 'أ'];
  const out = sort(input);
  assert.deepEqual(input, ['ب', 'أ']);
  assert.notEqual(out, input);
});

test('sortBy sorts objects by a field', () => {
  const rows = [{ n: 'مسجد' }, { n: 'بيت' }, { n: 'كتاب' }];
  assert.deepEqual(sortBy(rows, (r) => r.n).map((r) => r.n), ['بيت', 'كتاب', 'مسجد']);
});

test('group buckets by first letter in order', () => {
  const g = group(['كتاب', 'بيت', 'كوب', 'باب'], (x) => x);
  assert.equal(g.length, 2);
  assert.deepEqual(g[0].items, ['باب', 'بيت']);
  assert.deepEqual(g[1].items, ['كتاب', 'كوب']);
});

test('empty and missing input do not throw', () => {
  assert.equal(key(''), '');
  assert.equal(key(undefined), '');
  assert.equal(compare('', ''), 0);
});
