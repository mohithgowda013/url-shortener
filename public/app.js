const $ = (id) => document.getElementById(id);
let selected = null; // code of the link being inspected, or null for all

// textContent (never innerHTML) keeps user-entered URLs from running as code
function el(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function bars(id, items) {
  const max = Math.max(1, ...items.map((i) => i.count));
  $(id).replaceChildren(...items.map((item) => {
    const row = el('div', '', 'row');
    const bar = el('div', '', 'bar');
    bar.style.width = (item.count / max) * 100 + '%';
    row.append(el('span', item.name), bar, el('span', item.count));
    return row;
  }));
  if (!items.length) $(id).textContent = 'No clicks yet';
}

function button(label, action) {
  const b = el('button', label);
  b.onclick = action;
  return b;
}

async function load() {
  const data = await (await fetch('/api/stats' + (selected ? '?code=' + selected : ''))).json();
  $('scope').textContent = `${selected ? '/' + selected : 'All links'}: ${data.total} clicks, ${data.links.length} links saved`;

  $('rows').replaceChildren(...data.links.map((link) => {
    const short = `${location.origin}/${link.code}`;
    const a = el('a', '/' + link.code);
    a.href = short;
    a.target = '_blank';
    const first = el('td');
    first.append(a);
    const actions = el('td');
    actions.append(
      button('Copy', async () => { await navigator.clipboard.writeText(short); $('msg').textContent = 'Copied ' + short; }),
      button(selected === link.code ? 'Show all' : 'Stats', () => { selected = selected === link.code ? null : link.code; load(); }),
      button('Delete', async () => {
        if (!confirm('Delete /' + link.code + ' and its stats?')) return;
        await fetch('/api/links/' + link.code, { method: 'DELETE' });
        if (selected === link.code) selected = null;
        load();
      })
    );
    const tr = el('tr');
    tr.append(first, el('td', link.url, 'long'), el('td', link.clicks), el('td', link.last || 'Never'), actions);
    return tr;
  }));

  for (const key of ['days', 'referrers', 'browsers', 'devices']) bars(key, data[key]);
}

$('form').onsubmit = async (event) => {
  event.preventDefault();
  const res = await fetch('/api/links', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(new FormData(event.target))),
  });
  const data = await res.json();
  $('msg').textContent = res.ok ? `Created ${location.origin}/${data.code}` : data.error;
  if (res.ok) { event.target.reset(); load(); }
};

load();
setInterval(load, 5000); // refresh so new clicks appear
