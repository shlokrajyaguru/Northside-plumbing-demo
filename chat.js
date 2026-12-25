// Sends chat messages to the n8n workflow "Website Chat - Talk to an Agent".
const CHAT_URL = 'https://shlok-raj123.app.n8n.cloud/webhook/0df43182-8c18-43df-9090-7f11ace2b456/chat';

const $ = (id) => document.getElementById(id);
const chat = $('chat'), intro = $('intro'), talk = $('talk'), log = $('log'), msg = $('msg'), fab = $('fab');
const sendBtn = $('send').querySelector('button');
// A page refresh starts a new conversation.
const sessionId = 'web-' + Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
let visitor = {}, busy = false, opener = null;

function openChat(e) {
  opener = e.currentTarget;
  chat.hidden = false;
  fab.hidden = true;
  (talk.hidden ? intro.elements.name : msg).focus();
}
function closeChat() {
  chat.hidden = true;
  fab.hidden = false;
  (opener || fab).focus();
}
document.querySelectorAll('[data-open-chat]').forEach((b) => b.addEventListener('click', openChat));
$('chat-close').addEventListener('click', closeChat);
chat.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeChat(); });

function bubble(cls, text) {
  const d = document.createElement('div');
  d.className = 'm ' + cls;
  d.textContent = text;
  log.append(d);
  log.scrollTop = log.scrollHeight;
  return d;
}

function startTalk(greeting) {
  intro.hidden = true;
  talk.hidden = false;
  bubble('bot', greeting);
  msg.focus();
}
intro.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(intro);
  const phone = f.get('phone').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  if (phone.length !== 10) {
    $('intro-err').textContent = 'Enter a 10-digit phone number.';
    intro.elements.phone.focus();
    return;
  }
  visitor = { name: f.get('name').trim(), email: f.get('email').trim(), phone };
  startTalk(`Hi ${visitor.name.split(/\s+/)[0]}, thanks for contacting Northside Plumbing & Heating. What can we help you with today?`);
});
$('skip').addEventListener('click', () => startTalk('Thanks for contacting Northside Plumbing & Heating. What can we help you with today?'));

async function ask(text) {
  busy = sendBtn.disabled = true;
  const wait = bubble('bot typing', '');
  wait.setAttribute('aria-label', 'Agent is typing');
  wait.append(...[0, 1, 2].map(() => document.createElement('i')));
  log.scrollTop = log.scrollHeight;
  try {
    const res = await fetch(CHAT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sendMessage', sessionId, chatInput: text, metadata: visitor }),
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (!data.output) throw new Error('Empty reply');
    wait.remove();
    bubble('bot', data.output.trim());
  } catch (err) {
    console.error('Chat request failed:', err);
    wait.remove();
    const f = bubble('fail', 'That message did not go through. Try again, or call (555) 555-0142.');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Try again';
    b.addEventListener('click', () => { if (!busy) { f.remove(); ask(text); } });
    f.append(b);
    log.scrollTop = log.scrollHeight;
  } finally {
    busy = sendBtn.disabled = false;
  }
}

$('send').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = msg.value.trim();
  if (!text || busy) return;
  bubble('me', text);
  msg.value = '';
  msg.style.height = '';
  ask(text);
});
msg.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('send').requestSubmit(); }
});
msg.addEventListener('input', () => { msg.style.height = ''; msg.style.height = Math.min(msg.scrollHeight + 2, 120) + 'px'; });
