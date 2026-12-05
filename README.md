# Tarteeb · ترتيب

> Part of a set of small, dependency-free Arabic tools: **[أدوات عربية](https://gamal215.github.io/arabic-tools/)**.

**Sort Arabic the way an Arabic reader expects, the same way everywhere.** One key function, one compare, one sort. Hamza forms, ta marbuta, alef maqsura, diacritics, tatweel and Arabic-Indic digits all handled, with the two real Arabic orders built in.

Zero dependencies. Node 18 or newer. 17 tests.

```js
import { sort, compare, key } from 'tarteeb';

sort(['مسجد', 'كتاب', 'بيت', 'شمس', 'قمر']);
// ['بيت', 'شمس', 'قمر', 'كتاب', 'مسجد']

compare('مدرسة', 'مدرسه');   // 0 — ta marbuta sorts as ha
compare('مستشفى', 'مستشفي'); // 0 — alef maqsura sorts as ya
compare('كِتَابٌ', 'كتاب');   // 0 — harakat carry no order
```

---

## Why this exists

Sorting Arabic in JavaScript is broken in a quiet way. `localeCompare('ar')` and `Intl.Collator('ar')` give **different orders on different engines and ICU versions**, so the same list sorts one way in Node and another in the browser, and a test that passes on your machine fails in CI or on a phone. Neither can express what Arabic actually needs either: `أ إ آ ا` are one letter for sorting, `ة` sorts as `ه`, `ى` sorts as `ي`, harakat and tatweel are invisible, the article `ال` is often ignored in an index, and `٢` has to sort with `2`.

Every Arabic app with a sorted list, a contact index, a glossary or a dropdown writes that by hand and gets it subtly wrong. This package does it once, with no locale data and no dependencies, so the order is identical everywhere.

## The two orders, and which one is the default

Arabic sorting is not one order. Two are in real use and they disagree about one letter:

| Order | `ه` and `و` | Where you meet it |
| --- | --- | --- |
| `alphabetical` **(default)** | `ه` before `و` | school, indexes, contact lists, phone books, dropdowns |
| `dictionary` | `و` before `ه` | the classical Arabic dictionaries (لسان العرب، المعجم الوسيط) |

**The default is `alphabetical`,** because it is the order a reader has been taught and the one they scan when they look something up in a list. Use `{ order: 'dictionary' }` when you are reproducing a dictionary's own order.

```js
sort(['هاء', 'واو', 'ياء']);                      // ['هاء', 'واو', 'ياء']
sort(['هاء', 'واو', 'ياء'], { order: 'dictionary' }); // ['واو', 'هاء', 'ياء']
```

A custom order is just a string of the letters in the order you want, which is how you add Persian or Urdu letters (`پ چ ژ گ`) where they belong:

```js
const urdu = 'ءابتثجحخدذرزسشصضطظعغفقکگلمنںوہھءیے';
sort(words, { order: urdu });
```

## Install

There is no npm package. Use the file in `src/` straight from this repo:

```js
import { sort } from './tarteeb/src/index.mjs';
```

In a browser, copy `src/index.mjs` next to your page and import it the same way.

## API

| Function | What it does |
| --- | --- |
| `key(text, options)` | The sort key. Comparing two keys with `<` gives the Arabic order, so you can store the key in a database column and sort there |
| `compare(a, b, options)` | `-1`, `0` or `1`. Safe to pass straight to `Array.prototype.sort` |
| `sort(strings, options)` | A new sorted array; the input is left alone |
| `sortBy(items, selector, options)` | Sorts objects by whatever the selector returns |
| `group(items, selector, options)` | Buckets by first letter, in alphabetical order, for an A-Z index |
| `orders` | `{ alphabetical, dictionary }` — the order strings themselves |
| `alphabet` | The default order |

### Options

| Option | Default | What it does |
| --- | --- | --- |
| `order` | `'alphabetical'` | `'dictionary'`, or a string of letters in the order you want |
| `article` | `false` | Ignore a leading `ال`, so `الكتاب` sorts with `كتاب` |
| `hamza` | `'ignore'` | `'distinct'` keeps `أ إ آ` after `ا`, in that order |
| `numeric` | `false` | Compare runs of digits by value, so `2` comes before `10` |

```js
sort(['بند 10', 'بند 2'], { numeric: true });   // ['بند 2', 'بند 10']
sort(['آدم', 'أحمد', 'احمد', 'إبراهيم'], { hamza: 'distinct' });
// ['احمد', 'أحمد', 'إبراهيم', 'آدم']
sort(['البيت', 'كتاب', 'الدرس'], { article: true });
// ['البيت', 'الدرس', 'كتاب']
```

## What it does not do

- **Words that differ only in harakat get the same key.** `كَتَب` and `كتب` tie, and a stable sort keeps whatever order they came in. That is deliberate: a list should not be split by vowelling.
- **Latin and other scripts sort after Arabic**, by code point. This is a tool for Arabic lists, not a general-purpose collator for mixed scripts.
- **No tailoring for other languages.** Persian, Urdu and Uyghur letters are not in the default order; pass a custom order string if you need them.
- **Not a search index.** If you need normalization and matching rather than ordering, that is a different job ([ghirbal](https://github.com/gamal215/ghirbal)).
- Combining marks outside the Arabic block, and emoji, are compared as ordinary characters.

## Test

```
node --test test/*.test.mjs
```

## From a CDN, without npm

jsDelivr serves this repo directly, so you can use it without cloning:

```js
import { sort } from 'https://cdn.jsdelivr.net/gh/gamal215/tarteeb@main/src/index.mjs';
```

## License

MIT. Copyright (c) 2026 Gamal Ayman (جمال أيمن). See `LICENSE`.
