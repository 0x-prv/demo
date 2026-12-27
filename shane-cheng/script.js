// Forms have no server yet, so each one hands the details to the visitor's email app.
// To collect leads directly, replace the location line with a request to your form service.
const TO = 'findshanecheng@gmail.com';
document.querySelectorAll('form[data-subject]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const body = [...new FormData(f)].filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`).join('\n');
  location.href = `mailto:${TO}?subject=${encodeURIComponent(f.dataset.subject)}&body=${encodeURIComponent(body)}`;
  f.querySelector('.note').textContent = `Your email app should now be open. If it isn’t, write to ${TO}.`;
}));
// Buttons that lead to the contact form say what the message is about.
document.querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => {
  const f = document.getElementById('cform');
  f.dataset.subject = a.dataset.topic;
  const m = f.elements.Message;
  if (!m.value || m.value === m.dataset.auto) m.value = m.dataset.auto = `I’d like to know more about: ${a.dataset.topic}`;
}));
const menu = document.querySelector('.menu');
menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.open = false; });
document.getElementById('yr').textContent = new Date().getFullYear();

// ---------- Support chat: scripted answers, runs in the page, sends nothing ----------
const $ = s => document.querySelector(s);
const chat = $('#chat'), log = $('.log'), launch = $('.launch'), askForm = $('.ask');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TEL = '<a href="tel:+16507403840">(650) 740-3840</a>', MAIL = `<a href="mailto:${TO}">${TO}</a>`;
const CALL = ['Call Shane', 'tel:+16507403840'], WRITE = ['Send a message', '#contact'], VALUE = ['Get a valuation', '#valuation'];
const START = ['What is my home worth?', 'How does the $50K program work?', 'I want to buy', 'Tell me about Bay Area Eats', 'Talk to Shane'];
// First match wins, so narrow topics come before broad ones.
const KB = [
  [/legal|\btax|attorney|lawyer|mortgage|interest rate|\bloan|financ/, `I can’t give legal, tax or loan advice. Shane can talk through your plans at ${TEL}.`, [CALL, WRITE]],
  [/repay|pay (it )?back|catch|qualif|eligib|upfront/, 'The Pre-Sale Program has no upfront costs. Shane can explain who qualifies and how the costs are settled.', [['See the program', '#sell'], CALL]],
  [/50 ?k|50,?000|pre.?sale|program|renovat|fix up|repair/, 'The Pre-Sale Program covers up to $50,000 in renovations before you list. Shane assesses your home, the upgrades are handled for you, then you list it.', [['See the program', '#sell'], 'Do I need to pay it back?']],
  [/worth|valu|apprais|estimate my|report/, 'You can request a personalized home report. It is free and there is no obligation. Just share your address and email.', [VALUE]],
  [/woodlake|condo/, 'Woodlake is a condo community in San Mateo with pools, tennis courts, a fitness center and a clubhouse. It is close to downtown and Caltrain.', [['See Woodlake', '#woodlake'], WRITE]],
  [/bath/, 'Shane can connect you with a bathroom renovation partner for a free estimate.', [['See home services', '#services'], WRITE]],
  [/garage/, 'Shane can connect you with a garage door installation partner for a free quote.', [['See home services', '#services'], WRITE]],
  [/service|contractor|partner(s)? for/, 'Shane works with trusted partners for garage doors and bathrooms.', [['See home services', '#services']]],
  [/voucher|coupon|promo|discount|newsletter/, 'Sign up with your email at the bottom of the page for food vouchers and new listings.', [['See promotions', 'https://bayareahomes.info/restaurant-promotions']]],
  [/\beats?\b|food|restaurant|facebook|collab/, 'Shane founded Bay Area Eats in 2020 to support local restaurants. It has more than 150,000 followers.', [['See Bay Area Eats', '#eats'], ['Join on Facebook', 'https://www.facebook.com/groups/449587999147524']]],
  [/event|fair|festival/, 'Shane shares community events around San Mateo and the Bay Area.', [['See events', 'https://bayareahomes.info/community-events']]],
  [/blog|market|news|trend/, 'Shane writes about the San Mateo housing market, new developments and local food.', [['See the blog', '#blog']]],
  [/licen[sc]e|\bdre\b|brokerage|\bkw\b|keller/, 'Shane Cheng is a REALTOR® with KW Advisors, DRE #01975649.', [CALL]],
  [/where|address|office|location|direction/, 'The office is KW Advisors, 1430 Howard Avenue, Burlingame, CA.', [['Get directions', 'https://www.google.com/maps/search/?api=1&query=1430+Howard+Avenue+Burlingame+CA'], CALL]],
  [/commission|\bfees?\b|how much|cost|price|charge/, `Costs depend on your home and your plans. Shane can go over them with you at ${TEL}.`, [CALL, WRITE]],
  [/\bsell|\blist my|selling/, 'A good first step is to find out what your home is worth. If it needs work first, the Pre-Sale Program may help.', [VALUE, 'How does the $50K program work?']],
  [/\bbuy|listing|for sale|looking for|house hunt|property|properties|\brent/, 'Tell Shane which area, size and budget you have in mind, and ask for the current listings.', [WRITE, 'Tell me about Woodlake']],
  [/who made|bexora|this (site|website)|website|demo/, 'This is a demo redesign made by Bexora. It is not Shane Cheng’s official website.', [['Visit Bexora', 'https://bexora.app/']]],
  [/human|person|agent|someone|shane|talk|call|phone|contact|e?mail|text\b/, `You can reach Shane at ${TEL} or ${MAIL}.`, [CALL, WRITE]],
  [/thank|great|awesome/, 'You’re welcome! Is there anything else I can help with?', [VALUE, CALL]],
  [/^(hi|hello|hey|good (morning|afternoon|evening))\b/, 'Hello! What can I help you with today?', START]];
let busy = false;
const add = el => { log.append(el); log.scrollTop = log.scrollHeight; return el; };
const say = (text, me) => { const d = document.createElement('div'); d.className = me ? 'msg me' : 'msg'; me ? d.textContent = text : d.innerHTML = text; return add(d); };
const chips = list => {
  const box = document.createElement('div'); box.className = 'chips';
  list.forEach(o => {
    const [t, href] = [].concat(o), el = document.createElement(href ? 'a' : 'button'); el.textContent = t;
    if (href) { el.href = href; if (href.startsWith('http')) { el.target = '_blank'; el.rel = 'noopener'; } }
    else { el.type = 'button'; el.onclick = () => ask(t); }
    box.append(el);
  });
  add(box);
};
const reply = (text, list) => {
  busy = true;
  const dots = say('<i></i><i></i><i></i>'); dots.classList.add('typing'); dots.setAttribute('aria-hidden', 'true');
  setTimeout(() => { busy = false; dots.remove(); say(text); chips(list); }, calm ? 0 : 650);
};
function ask(q) {
  q = q.trim(); if (!q || busy) return;
  log.querySelectorAll('.chips').forEach(e => e.remove());
  say(q, true);
  const hit = KB.find(([r]) => r.test(q.toLowerCase()));
  hit ? reply(hit[1], hit[2]) : reply(`I’m not sure about that one. Shane can help at ${TEL}, or try one of these.`, START.slice(0, 4));
}
const toggle = open => {
  if (open !== chat.hidden) return;
  chat.hidden = !open; launch.hidden = open; launch.setAttribute('aria-expanded', open);
  if (!open) return launch.focus();
  if (!log.children.length) reply('Hi, welcome. Ask me about selling, buying, home values or Bay Area Eats.', START);
  matchMedia('(hover: hover)').matches ? askForm.elements[0].focus() : $('.x').focus();
};
document.querySelectorAll('[data-chat]').forEach(b => b.addEventListener('click', () => { menu.open = false; toggle(true); }));
$('.x').onclick = () => toggle(false);
chat.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
askForm.addEventListener('submit', e => { e.preventDefault(); if (busy) return; ask(askForm.elements[0].value); askForm.reset(); });
// On a phone the chat covers the page, so following a link inside it closes it.
log.addEventListener('click', e => { if (innerWidth <= 820 && e.target.closest('a[href^="#"]')) toggle(false); });
// On a phone the button waits until the hero has scrolled away, so it never covers the cards.
new IntersectionObserver(([e]) => launch.classList.toggle('wait', e.intersectionRatio > .35), { threshold: [.35] }).observe($('.hero'));
