// An 8-bit Kogge-Stone adder. solve() is the real algorithm; the rest lights the drawing in the hero.
(function () {
  // Each row holds one state per bit: carry (makes a carry), pass (hands one on), or none.
  function solve(a, b) {
    let g = [], p = [];
    for (let i = 0; i < 8; i++) {
      const x = a >> i & 1, y = b >> i & 1;
      g[i] = x & y;
      p[i] = x ^ y;
    }
    const half = p.slice();
    // Once a group reaches bit 0 there is nothing below it to pass on.
    const row = reach => g.map((carry, i) => carry ? 'carry' : p[i] && i >= reach ? 'pass' : 'none');
    const rows = [g.map((carry, i) => carry ? 'carry' : p[i] ? 'pass' : 'none')];
    for (const span of [1, 2, 4]) {
      const g0 = g.slice(), p0 = p.slice();
      for (let i = span; i < 8; i++) {
        g[i] = g0[i] | (p0[i] & g0[i - span]);
        p[i] = p0[i] & p0[i - span];
      }
      rows.push(row(span * 2));
    }
    let sum = 0;
    const bits = half.map((h, i) => h ^ (i ? g[i - 1] : 0));
    bits.forEach((bit, i) => { sum |= bit << i; });
    rows.push(bits.map(bit => bit ? 'carry' : 'none'));
    return { sum, carry: g[7], rows };
  }

  if (typeof module !== 'undefined') { module.exports = { solve }; return; }

  const figure = document.querySelector('[data-adder]');
  if (!figure) return;
  const svg = figure.querySelector('svg');
  const button = figure.querySelector('[data-adder-run]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const STEP = 560;
  let current = [107, 86];
  let timer;

  const all = selector => Array.from(svg.querySelectorAll(selector));
  const text = (name, value) => { svg.querySelector('[data-number="' + name + '"]').textContent = value; };
  const paintRow = (row, states) => states.forEach((state, bit) => {
    svg.querySelector('[data-node="' + row + '-' + bit + '"]').setAttribute('class', 'adder-node is-' + state);
  });
  const light = row => all('.adder-wire').forEach(wire => wire.classList.toggle('is-live', wire.dataset.into === String(row)));

  function run(a, b, still) {
    clearTimeout(timer);
    current = [a, b];
    const result = solve(a, b);
    for (let bit = 0; bit < 8; bit++) {
      svg.querySelector('[data-a="' + bit + '"]').textContent = a >> bit & 1;
      svg.querySelector('[data-b="' + bit + '"]').textContent = b >> bit & 1;
    }
    text('a', a);
    text('b', '+ ' + b);
    svg.setAttribute('aria-label', 'Diagram of an 8-bit adder working out ' + a + ' plus ' + b + ' equals ' + result.sum + ', one row at a time.');
    const finish = () => {
      light(-1);
      for (let bit = 0; bit < 8; bit++) svg.querySelector('[data-s="' + bit + '"]').textContent = result.sum >> bit & 1;
      text('s', '= ' + result.sum);
    };
    if (still || reduced.matches) {
      result.rows.forEach((states, row) => paintRow(row, states));
      finish();
      return result.sum;
    }
    all('.adder-node').forEach(node => node.setAttribute('class', 'adder-node is-idle'));
    all('[data-s]').forEach(digit => { digit.textContent = '·'; });
    text('s', '=');
    let row = 0;
    const step = () => {
      if (row > 4) { light(5); timer = setTimeout(finish, STEP / 2); return; }
      light(row);
      paintRow(row, result.rows[row]);
      row++;
      timer = setTimeout(step, STEP);
    };
    timer = setTimeout(step, STEP);
    return result.sum;
  }

  function runRandom() {
    // Keep the answer inside eight bits, and large enough to have carries worth watching.
    const a = 20 + Math.floor(Math.random() * 160);
    const b = 10 + Math.floor(Math.random() * (245 - a));
    run(a, b);
  }

  button.hidden = false;
  button.addEventListener('click', runRandom);
  // One pass on arrival, under five seconds, then it stays still so the text can be read.
  if (!reduced.matches) run(current[0], current[1]);
  document.addEventListener('visibilitychange', () => { if (document.hidden) run(current[0], current[1], true); });
  window.ajAdder = run;
})();
