// Optional terminal navigation. The site's pages form a small read-only file tree.
document.addEventListener('DOMContentLoaded', () => {
  const panel = document.querySelector('[data-terminal]');
  const source = document.querySelector('[data-terminal-map]');
  const opener = document.querySelector('[data-terminal-open]');
  if (!panel || !source || !opener) return;
  let map;
  try { map = JSON.parse(source.textContent); } catch (_) { return; }

  const log = panel.querySelector('[data-terminal-log]');
  const screen = panel.querySelector('[data-terminal-screen]');
  const form = panel.querySelector('[data-terminal-form]');
  const input = form.querySelector('input');
  const prompt = panel.querySelector('[data-terminal-prompt]');
  const KEY = 'aj-terminal-v1';
  const ROOT = '~/portfolio';

  const dir = (url, children) => ({ url, children });
  const file = (lines, url) => ({ lines, url });
  const projects = {};
  map.projects.forEach(item => {
    const lines = [item.title, item.text];
    if (item.finding) lines.push('Finding: ' + item.finding);
    const children = { 'README.md': file(lines, item.url) };
    if (item.source) children.source = file([item.source], item.source);
    projects[item.name] = dir(item.url, children);
  });
  const resumes = {};
  map.resumes.forEach(item => { resumes[item.name] = file([item.text, 'Type "open ' + item.name + '" to read it.'], item.url); });
  const root = dir(map.home, {
    projects: dir(map.home + 'projects/', projects),
    journey: dir(map.home + 'journey/', { 'timeline.txt': file(map.journey, map.home + 'journey/') }),
    resume: dir(map.home + 'resume/', resumes),
    'about.txt': file([map.about], map.home),
    'contact.txt': file([map.email, map.links.github, map.links.linkedin], '#contact')
  });

  // Paths are arrays of names below the root.
  const walk = parts => parts.reduce((node, name) => node && node.children && Object.prototype.hasOwnProperty.call(node.children, name) ? node.children[name] : null, root);
  const resolve = (text, from) => {
    const value = (text || '').trim();
    const absolute = /^[~/]/.test(value);
    const parts = absolute ? [] : from.slice();
    value.replace(/^~?\/?(portfolio(?=\/|$))?/, match => absolute ? '' : match).split('/').forEach(name => {
      if (name === '..') parts.pop();
      else if (name && name !== '.') parts.push(name);
    });
    return parts;
  };
  const show = parts => [ROOT].concat(parts).join('/');

  const here = location.pathname.replace(/index\.html$/, '').replace(map.home, '').split('/').filter(Boolean);
  const start = walk(here);
  let cwd = start && start.children ? here : [];
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (_) {}
  const history = Array.isArray(saved.history) ? saved.history : [];
  let recall = history.length;
  const save = open => { try { sessionStorage.setItem(KEY, JSON.stringify({ open, history: history.slice(-40) })); } catch (_) {} };

  const print = (text, kind) => {
    const line = document.createElement('p');
    if (kind) line.className = 'is-' + kind;
    line.textContent = text;
    log.appendChild(line);
  };
  const setPrompt = () => { prompt.textContent = show(cwd) + ' $'; };
  const go = (url, parts) => {
    if (url.charAt(0) === '#') { location.hash = url; return; }
    if (/^https?:/.test(url) || /\.pdf$/.test(url)) { window.open(url, '_blank', 'noopener'); return; }
    if (url === location.pathname) { window.scrollTo(0, 0); cwd = parts || cwd; return; }
    save(true);
    location.href = url;
  };
  const list = node => Object.keys(node.children).map(name => name + (node.children[name].children ? '/' : ''));

  const commands = {
    help() {
      ['ls             look around', 'cd projects    go somewhere (cd .. goes back)', 'cat about.txt  read something here', 'open <name>    open a page, resume or source', 'add 90 37      put the chip to work', 'clear, exit    tidy up, or leave'].forEach(line => print(line));
    },
    ls(target) {
      const parts = resolve(target, cwd);
      const node = walk(parts);
      if (!node) print('ls: no such place: ' + target, 'error');
      else print(node.children ? list(node).join('\n') : parts[parts.length - 1]);
    },
    cd(target) {
      const parts = resolve(target || '~', cwd);
      const node = walk(parts);
      if (!node) print('cd: no such place: ' + target + '. Try ls.', 'error');
      else if (!node.children) print('cd: that is a file. Try cat ' + target, 'error');
      else go(node.url, parts);
    },
    cat(target) {
      if (!target) { print('cat: which file? Try ls.', 'error'); return; }
      let node = walk(resolve(target, cwd));
      if (node && node.children && node.children['README.md']) node = node.children['README.md'];
      if (!node) print('cat: no such file: ' + target, 'error');
      else if (node.children) print('cat: that is a folder. Try ls ' + target, 'error');
      else node.lines.forEach(line => print(line));
    },
    open(target) {
      if (!target) { print('open: what? Try ls.', 'error'); return; }
      const parts = resolve(target, cwd);
      const node = walk(parts);
      if (!node) print('open: no such place: ' + target, 'error');
      else go(node.url, node.children ? parts : undefined);
    },
    pwd() { print(show(cwd)); },
    whoami() { print('A visitor. For the other person, try cat ~/about.txt'); },
    add(first, second) {
      const a = Number(first), b = Number(second);
      if (![a, b].every(n => Number.isInteger(n) && n >= 0) || first === undefined || second === undefined) { print('add: two whole numbers, like add 90 37', 'error'); return; }
      if (a + b > 255) { print('add: overflow. It is an 8-bit adder, so the answer has to fit in 255.', 'error'); return; }
      if (window.ajAdder) { window.ajAdder(a, b); window.scrollTo(0, 0); }
      print(a + ' + ' + b + ' = ' + (a + b) + (window.ajAdder ? '' : '  (run it on the home page to watch the chip do it)'));
    },
    history() { history.forEach((line, index) => print((index + 1) + '  ' + line)); },
    clear() { log.textContent = ''; },
    exit() { close(); },
    squat() { print('Attempting... How hard can it be?'); print('Quite, as it turns out.', 'error'); },
    sudo() { print('Nice try. Everyone is a guest here.', 'error'); },
    rm() { print('rm: read-only portfolio. The projects stay.', 'error'); }
  };
  commands.dir = commands.ls;
  commands.less = commands.cat;

  const execute = text => {
    print(show(cwd) + ' $ ' + text, 'command');
    const words = text.trim().split(/\s+/);
    const name = words.shift().toLowerCase();
    if (!name) return;
    history.push(text.trim());
    recall = history.length;
    save(true);
    if (Object.prototype.hasOwnProperty.call(commands, name)) commands[name].apply(null, words);
    else print(name + ': not a command here. Try help.', 'error');
  };

  const complete = () => {
    const match = input.value.match(/^(\s*\S+\s+)?(\S*)$/);
    if (!match) return;
    const lead = match[1] || '', word = match[2];
    let base = '', stem = word, names;
    if (!lead) names = Object.keys(commands);
    else {
      const slash = word.lastIndexOf('/');
      base = word.slice(0, slash + 1);
      stem = word.slice(slash + 1);
      const node = walk(resolve(base, cwd));
      names = node && node.children ? list(node) : [];
    }
    const found = names.filter(name => name.startsWith(stem));
    if (!found.length) return;
    let shared = found[0];
    found.forEach(name => { while (!name.startsWith(shared)) shared = shared.slice(0, -1); });
    input.value = lead + base + shared + (!lead && found.length === 1 ? ' ' : '');
    if (found.length > 1 && shared === stem) print(found.join('   '));
  };

  const scrollDown = () => { screen.scrollTop = screen.scrollHeight; };
  const open = focus => {
    panel.hidden = false;
    document.documentElement.classList.add('terminal-open');
    opener.setAttribute('aria-expanded', 'true');
    if (!log.children.length) print('You are in ' + show(cwd) + '. Type help, or ls to look around.');
    save(true);
    if (focus) input.focus({ preventScroll: true });
    scrollDown();
  };
  function close() {
    panel.hidden = true;
    document.documentElement.classList.remove('terminal-open');
    opener.setAttribute('aria-expanded', 'false');
    save(false);
    opener.focus({ preventScroll: true });
  }

  setPrompt();
  opener.hidden = false;
  opener.setAttribute('aria-expanded', 'false');
  opener.addEventListener('click', () => { if (panel.hidden) open(true); else close(); });
  panel.querySelector('[data-terminal-close]').addEventListener('click', close);
  screen.addEventListener('click', event => { if (event.target === screen && !String(getSelection())) input.focus(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value;
    input.value = '';
    execute(text);
    setPrompt();
    scrollDown();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Tab' && !event.shiftKey && input.value.trim()) { event.preventDefault(); complete(); scrollDown(); }
    else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      recall = Math.min(history.length, Math.max(0, recall + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[recall] || '';
    }
  });
  panel.addEventListener('keydown', event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } });
  document.addEventListener('keydown', event => {
    if (event.key !== '`' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest && event.target.closest('input, textarea, select, [contenteditable]') && event.target !== input) return;
    event.preventDefault();
    if (panel.hidden) open(true); else close();
  });
  // Typing cd should not close the terminal on arrival.
  // On touch screens, leave the keyboard down until it is asked for.
  if (saved.open) open(window.matchMedia('(pointer: fine)').matches);
});
