/* The enquiry form: choices write the message */
const EMAIL = 'digvijaysingh5360@gmail.com';
const form = $('#brief-form');
const msg = $('#msg');
const send = $('#send');
const status = $('#status');
let edited = false;

const list = items => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

function updateLink() {
  send.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Website project')}&body=${encodeURIComponent(msg.value.replace(/\n/g, '\r\n'))}`;
}
function write() {
  const data = new FormData(form);
  const needs = data.getAll('need');
  const when = data.get('when');
  msg.value = [
    'Hi Digvijay,',
    `I run ${data.get('biz')} and I'd like a website${needs.length ? '. It should ' + list(needs) : ''}.`,
    when ? `I'd like it ready ${when}.` : "I don't have a date in mind yet.",
    'Can we talk about it?',
  ].join('\n\n');
  updateLink();
}
form.addEventListener('change', () => {
  if (edited) { // never overwrite what the visitor typed
    status.textContent = 'You edited the message, so your choices no longer change it.';
    return;
  }
  write();
});
form.addEventListener('submit', e => e.preventDefault());
msg.addEventListener('input', () => {
  edited = msg.value.trim() !== '';
  status.textContent = '';
  updateLink();
});
$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(msg.value);
    status.textContent = 'Message copied.';
  } catch {
    msg.select();
    status.textContent = 'Press Ctrl+C to copy the selected message.';
  }
});
write();
