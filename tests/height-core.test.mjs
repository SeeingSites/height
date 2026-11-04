import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { compute, fmt, fmtHeight, toInches, clamp, jokesFor, PER_INCH } from '../height-core.mjs';

describe('helpers', () => {
  it('toInches converts feet + inches (accepts strings from inputs)', () => {
    assert.equal(toInches(5, 9), 69);
    assert.equal(toInches('6', '1'), 73);
  });
  it('fmtHeight renders feet/inches with prime marks', () => {
    assert.equal(fmtHeight(69), '5\u20329\u2033');
    assert.equal(fmtHeight(72), '6\u20320\u2033');
  });
  it('fmt rounds and prefixes $', () => {
    assert.equal(fmt(0), '$0');
    assert.equal(fmt(1234.6), '$1,235');
    assert.equal(fmt(55000), '$55,000');
  });
  it('clamp bounds values', () => {
    assert.equal(clamp(15, 0, 11), 11);
    assert.equal(clamp(-1, 0, 11), 0);
  });
});

describe('compute', () => {
  it('defaults (5\u20329\u2033 → 6\u20321\u2033, $55k base) need $112k total', () => {
    const r = compute({ heightInches: 69, targetInches: 73, base: 55000 });
    assert.equal(r.deficit, 4);
    assert.equal(r.required, 4 * PER_INCH);
    assert.equal(r.extra, 112000 - 55000);
    assert.equal(r.total, 112000);
    assert.match(r.verdict, /nice car/);
    assert.equal(r.rows.length, 7);
    assert.equal(r.rows.at(-1)[0], 'Extra needed');
  });

  it('no deficit when already at/above target', () => {
    const r = compute({ heightInches: 75, targetInches: 73, base: 55000 });
    assert.equal(r.deficit, 0);
    assert.equal(r.required, 0);
    assert.equal(r.total, 55000);
    assert.match(r.extraText, /already at or above target/);
    assert.equal(r.rows.length, 5);
    assert.equal(r.barPct, 0);
  });

  it('base already covers the formula', () => {
    const r = compute({ heightInches: 70, targetInches: 72, base: 200000 });
    assert.equal(r.extra, 0);
    assert.equal(r.total, 200000);
    assert.match(r.verdict, /can\u2019t buy height/);
    assert.equal(r.rows.at(-1)[1], 'Already covered \u2714\ufe0f');
    assert.match(r.jokes.at(-1), /rich enough/);
  });

  it('verdict tiers follow the required amount', () => {
    assert.match(compute({ heightInches: 70, targetInches: 73, base: 0 }).verdict, /apartment/);   // $84k
    assert.match(compute({ heightInches: 66, targetInches: 73, base: 0 }).verdict, /nice car/);    // $196k
    assert.match(compute({ heightInches: 60, targetInches: 73, base: 0 }).verdict, /LinkedIn/);    // $364k
    assert.match(compute({ heightInches: 48, targetInches: 84, base: 0 }).verdict, /yacht/);       // $1.008M
  });

  it('bar is capped at 100%', () => {
    assert.equal(compute({ heightInches: 48, targetInches: 95, base: 0 }).barPct, 100);
  });

  it('singular "inch" for a 1-inch deficit', () => {
    assert.equal(compute({ heightInches: 72, targetInches: 73, base: 0 }).rows[2][1], '1 inch');
  });

  it('always offers 7 jokes', () => {
    assert.equal(jokesFor(0).length, 7);
    assert.equal(jokesFor(10).length, 7);
  });
});
