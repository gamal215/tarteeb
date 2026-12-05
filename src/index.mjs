// SPDX-License-Identifier: MIT
// Copyright 2026 جمال أيمن (Gamal Ayman)

// Tarteeb (ترتيب): sort Arabic the way an Arabic reader expects, the same way everywhere.
// Every string becomes a key of fixed-width codes; comparing two keys as plain strings gives the
// Arabic alphabetical order, so the result does not depend on the engine, the platform or the
// version of the locale data.

// Two orders are in real use, and they disagree about one letter:
//   alphabetical (default) — ه before و, the order taught in school and used in indexes, contact
//     lists, phone books and dropdowns. It is the default because it is the one a reader scans.
//   dictionary — و before ه, the classical order of the Arabic dictionaries (لسان العرب، المعجم الوسيط).
export const orders = {
  alphabetical: 'ءابتثجحخدذرزسشصضطظعغفقكلمنهوي',
  dictionary: 'ءابتثجحخدذرزسشصضطظعغفقكلمنوهي',
};

// Letters that are written differently and sort as their base letter.
const FOLD = { 'ٱ': 'ا', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ة': 'ه', 'ى': 'ي', 'ؤ': 'و', 'ئ': 'ي' };
// How far after its base letter a hamza form sorts when hamza: 'distinct'.
const HAMZA = { 'أ': 1, 'إ': 2, 'آ': 3 };

const ranks = new Map();
const rankOf = (order) => {
  const name = order || 'alphabetical';
  const letters = orders[name] || (typeof name === 'string' ? name : orders.alphabetical);
  let map = ranks.get(letters);
  if (!map) {
    map = new Map();
    [...letters].forEach((ch, i) => map.set(ch, i + 1));
    ranks.set(letters, map);
  }
  return map;
};

export const alphabet = orders.alphabetical;

// Diacritics (harakat, tanween, shadda, sukun, dagger alef) and tatweel carry no order.
const MARKS = /[\u064B-\u0652\u0670\u0653-\u0655\u0640]/g;
const DIGITS = { '٠': 0, '١': 1, '٢': 2, '٣': 3, '٤': 4, '٥': 5, '٦': 6, '٧': 7, '٨': 8, '٩': 9,
  '۰': 0, '۱': 1, '۲': 2, '۳': 3, '۴': 4, '۵': 5, '۶': 6, '۷': 7, '۸': 8, '۹': 9 };

const pad = (n, w) => String(n).padStart(w, '0');
const isDigit = (ch) => (ch >= '0' && ch <= '9') || ch in DIGITS;
const digit = (ch) => (ch >= '0' && ch <= '9' ? +ch : DIGITS[ch]);

const readOptions = (options) => (options && typeof options === 'object' ? options : {});

/**
 * key(text, options): a string that sorts in Arabic alphabetical order when compared with < and >.
 * options.order    'alphabetical' (default, ه before و) or 'dictionary' (و before ه), or a string of
 *                  letters in the order you want
 * options.article  ignore a leading ال (default false)
 * options.hamza    'ignore' (default) treats أ إ آ as ا; 'distinct' puts them after ا, in that order
 * options.numeric  compare runs of digits by value, so 2 comes before 10 (default false)
 */
export const key = (text, options) => {
  const o = readOptions(options);
  let s = String(text ?? '').replace(MARKS, '');
  if (o.article && s.length > 2 && s.startsWith('ال')) s = s.slice(2);
  const rank = rankOf(o.order);
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const base = FOLD[ch] || ch;
    const r = rank.get(base);
    if (r) {
      const variant = o.hamza === 'distinct' ? (HAMZA[ch] || 0) : 0;
      out += '0' + pad(r * 10 + variant, 3);
      continue;
    }
    if (isDigit(ch)) {
      if (o.numeric) {
        let run = '';
        while (i < s.length && isDigit(s[i])) run += digit(s[i++]);
        i--;
        out += '5' + pad(String(Number(run)), 12);
      } else out += '5' + pad(digit(ch), 3);
      continue;
    }
    out += '9' + pad(ch.codePointAt(0), 6);
  }
  return out;
};

/** compare(a, b, options): -1, 0 or 1. Safe to pass straight to Array.prototype.sort. */
export const compare = (a, b, options) => {
  const ka = key(a, options), kb = key(b, options);
  return ka < kb ? -1 : ka > kb ? 1 : 0;
};

/** sort(strings, options): a new sorted array, the input untouched. */
export const sort = (strings, options) => [...strings].sort((a, b) => compare(a, b, options));

/** sortBy(items, selector, options): a new sorted array of objects, by the value the selector returns. */
export const sortBy = (items, selector, options) => [...items].sort((a, b) => compare(selector(a), selector(b), options));

/** group(items, selector, options): buckets by first letter, in alphabetical order. */
export const group = (items, selector, options) => {
  const o = readOptions(options);
  const buckets = new Map();
  for (const item of sortBy(items, selector, o)) {
    const k = key(selector(item), o);
    const head = k.slice(0, 4);
    if (!buckets.has(head)) buckets.set(head, []);
    buckets.get(head).push(item);
  }
  return [...buckets.entries()].map(([head, list]) => ({ head, items: list }));
};

