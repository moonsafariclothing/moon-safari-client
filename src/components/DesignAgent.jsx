import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useShop } from '../context/ShopContext.jsx';
import { clp, storage } from '../lib/api.js';
import CapSVG from './CapSVG.jsx';
import { customDesign } from '../three/designs.js';
const Cap3D = lazy(() => import('../three/Cap3D.jsx'));
import Mascot from './Mascot.jsx';
import { ANIMALS, COLORS, VISORS, MOTIFS, THREADS, DEFAULT_DESIGN, opt, describe, embLabel } from '../config/custom.js';

const STEPS = ['animal', 'motif', 'color', 'visor', 'thread', 'initials'];
const animalImg = (id) => (id === 'conejo' ? '/img/emb/rosa.webp' : `/img/emb/animal-${id}.webp`);

// Palabras que Luna entiende en texto libre
const WORDS = {
  animal: [['conejo', /conej|liebre/], ['lobo', /lobo/], ['pantera', /pantera|puma|jaguar|felino/], ['ciervo', /ciervo|venado|reno/], ['gorila', /gorila|mono|simio/], ['leon', /le[oó]n/], ['aguila', /[aá]guila|halc[oó]n|ave/], ['zorro', /zorr/], ['serpiente', /serpiente|cobra|v[ií]bora/]],
  color: [['negro', /negr|black/], ['beige', /beige|arena|crema|camel/], ['cafe', /caf[eé]|marr[oó]n|chocolate|brown/], ['oliva', /verde|oliva|militar/], ['burdeo', /burde|vino|granate|rojo oscuro/], ['hueso', /blanc|hueso|marfil/], ['marino', /azul|marino|navy/], ['gris', /gris|plomo|piedra/]],
  motif: [['rosa', /rosa|flor|rom[aá]nt/], ['bandana', /bandana|pa[nñ]uelo|rebeld/], ['corona', /corona|rey|reina|realeza/], ['lentes', /lente|gafa|anteojo/], ['lazo', /lazo|mo[nñ]o|cinta/], ['gorro', /gorro|beanie|misteri/], ['trebol', /tr[eé]bol|suerte/]],
  thread: [['original', /original|como viene|igual al modelo/], ['gris', /gris|plata|plateado/], ['negro', /negr/], ['blanco', /blanc/], ['dorado', /dorad|oro|gold/]],
  visor: [['igual', /igual|mismo|misma/], ['negro', /negr/], ['beige', /beige|arena/], ['cafe', /caf[eé]|marr[oó]n/]],
};
const match = (key, text) => WORDS[key].find(([, re]) => re.test(text))?.[0];
const norm = (s) => s.toLowerCase().normalize('NFC');

const QUESTIONS = {
  animal: '¿Qué animal quieres bordado? Son los mismos de nuestra luna: elige el que te represente.',
  motif: '¡Un conejo Moon Safari! ¿Con qué accesorio? Estos son nuestros bordados reales.',
  color: 'Ahora el color de la gamuza. ¿Cuál va contigo?',
  visor: '¿La visera del mismo color o en contraste?',
  thread: '¿Dejamos el bordado en sus colores originales o lo hacemos en otro tono de hilo?',
  initials: '¿Quieres tus iniciales bordadas al costado? Escríbelas (hasta 3 letras) o elige "Sin iniciales".',
};

function optionsFor(step) {
  switch (step) {
    case 'animal': return ANIMALS.map((x) => ({ value: x.id, label: x.label, sub: x.desc, img: animalImg(x.id) }));
    case 'color': return COLORS.map((x) => ({ value: x.id, label: x.label, swatch: x.hex }));
    case 'visor': return VISORS.map((x) => ({ value: x.id, label: x.label, swatch: x.hex }));
    case 'motif': return MOTIFS.map((x) => ({ value: x.id, label: x.label, sub: x.desc, img: `/img/emb/${x.id}.webp` }));
    case 'thread': return THREADS.map((x) => ({ value: x.id, label: x.label, swatch: x.hex }));
    case 'initials': return [{ value: '', label: 'Sin iniciales' }];
    default: return [];
  }
}
const REACT = {
  animal: (d) => ({ conejo: '¡Mi familia! Sabía que tenías buen gusto.', lobo: 'Un lobo… aullando a la luna. Poderoso.', pantera: 'Pantera: sigilosa y elegante.', ciervo: 'Ciervo, nobleza pura.', gorila: 'Gorila: fuerza tranquila.', leon: 'El rey de la selva. Gran elección.', aguila: 'Águila: mirada que llega lejos.', zorro: 'Zorro, astuto como tú.', serpiente: 'Serpiente… misteriosa. Me intriga.' }[d.animal]),
  color: (d) => `${opt.color(d).label}… elegante.`,
  visor: (d) => (d.visor === 'igual' ? 'Todo del mismo tono, muy limpio.' : `Visera ${opt.visor(d).label.toLowerCase()}, buen contraste.`),
  motif: (d) => ({ rosa: 'Romántico pero salvaje. Como yo.', bandana: 'Modo rebelde activado.', corona: 'Su majestad el conejo.', lentes: 'Puro estilo.', lazo: 'Coqueto y con carácter.', gorro: 'Misterioso… me gusta.', trebol: 'Que la suerte te acompañe.' }[d.motif]),
  thread: (d) => (d.thread === 'original' ? 'Colores originales, tal como lo bordamos.' : `Hilo ${opt.thread(d).label.toLowerCase()}, va a brillar.`),
  initials: (d) => (d.initials ? `"${d.initials}" bordado al costado. Único.` : 'Sin iniciales, perfecto.'),
};

export default function DesignAgent() {
  const { config, addCustom } = useShop();
  const custom = config?.custom;
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [design, setDesign] = useState(() => storage.get('ms_design', DEFAULT_DESIGN));
  const [done, setDone] = useState(() => new Set());
  const [msgs, setMsgs] = useState([]);
  const [typing, setTyping] = useState(false);
  const [step, setStep] = useState('intro');
  const [text, setText] = useState('');
  const [wink, setWink] = useState(false);
  const log = useRef(null);
  const queue = useRef(Promise.resolve());

  useEffect(() => { storage.set('ms_design', design); }, [design]);
  useEffect(() => {
    const h = () => setOpen(true);
    window.addEventListener('ms:designer', h);
    const t = setTimeout(() => { if (!storage.get('ms_luna_seen', false)) setTeaser(true); }, 6000);
    return () => { window.removeEventListener('ms:designer', h); clearTimeout(t); };
  }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' }); }, [msgs, typing]);
  useEffect(() => {
    if (!open) return;
    setTeaser(false); storage.set('ms_luna_seen', true);
    document.body.style.overflow = 'hidden';
    const k = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', k);
    if (!msgs.length) {
      say('¡Hola! Soy Luna, la conejita de Moon Safari. 🐰');
      say('Te ayudo a crear tu propio jockey: eliges el animal, el bordado, el color y la visera, y lo ves aquí mismo. Puedes girarlo 360°.', { options: [{ value: 'go', label: '¡Diseñemos!' }, { value: 'surprise', label: 'Sorpréndeme' }, { value: 'idea:classic', label: 'Idea: Clásico Moon' }, { value: 'idea:king', label: 'Idea: Realeza' }, { value: 'idea:wolf', label: 'Idea: Lobo nocturno' }] });
    }
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', k); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Luna "escribe" sus mensajes en orden, con una pausa natural
  function say(t, extra = {}) {
    queue.current = queue.current.then(() => new Promise((res) => {
      setTyping(true);
      setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { from: 'luna', text: t, ...extra }]); res(); }, Math.min(1100, 380 + t.length * 9));
    }));
  }
  const user = (t) => setMsgs((m) => [...m, { from: 'user', text: t }]);
  const blink = () => { setWink(true); setTimeout(() => setWink(false), 450); };

  function ask(next) {
    setStep(next);
    if (next === 'summary') return summary();
    say(QUESTIONS[next], { options: optionsFor(next), step: next });
  }
  function nextAfter(d, doneSet) {
    const n = STEPS.find((s) => !doneSet.has(s) && !(s === 'motif' && (d.animal || 'conejo') !== 'conejo'));
    return n || 'summary';
  }
  function summary(d = design) {
    setStep('summary');
    say(`¡Listo! Tu jockey: ${describe(d)}.`);
    say(`Lo fabricamos a pedido para ti${custom?.leadTime ? ` en ${custom.leadTime}` : ''}. Precio: ${clp(custom?.price)}.`, {
      options: [{ value: 'buy', label: 'Agregar a la bolsa', primary: true }, { value: 'edit', label: 'Cambiar algo' }, { value: 'surprise', label: 'Otra idea' }, { value: 'reset', label: 'Empezar de nuevo' }],
    });
  }

  function apply(key, value, label) {
    const d = { ...design, [key]: value };
    if (key === 'animal' && value !== 'conejo') d.motif = 'solo';
    if (key === 'animal' && value === 'conejo' && d.motif === 'solo') d.motif = 'rosa';
    const doneSet = new Set(done); doneSet.add(key);
    setDesign(d); setDone(doneSet); blink();
    user(label);
    say(REACT[key](d));
    ask(nextAfter(d, doneSet));
  }

  function preset(d, label, intro) {
    user(label);
    const full = { ...DEFAULT_DESIGN, ...d };
    setDesign(full); setDone(new Set(STEPS)); blink();
    say(intro);
    summary(full);
  }
  function surprise(label = 'Sorpréndeme') {
    const pick = (l) => l[Math.floor(Math.random() * l.length)].id;
    const animal = pick(ANIMALS);
    const d = { animal, motif: animal === 'conejo' ? pick(MOTIFS) : 'solo', color: pick(COLORS), visor: Math.random() < 0.6 ? 'igual' : pick(VISORS.slice(1)), thread: Math.random() < 0.6 ? 'original' : pick(THREADS) };
    preset(d, label, `¡Mira esto! ${embLabel({ ...DEFAULT_DESIGN, ...d })} sobre ${opt.color({ ...DEFAULT_DESIGN, ...d }).label.toLowerCase()}. ¿Qué te parece?`);
  }
  function choose(o, m) {
    if (o.value === 'surprise') return surprise(o.label);
    if (o.value === 'idea:classic') return preset({ animal: 'conejo', motif: 'rosa', color: 'beige', visor: 'igual', thread: 'original' }, o.label, 'El clásico: conejo con rosa sobre beige arena. Romántico y salvaje.');
    if (o.value === 'idea:king') return preset({ animal: 'leon', motif: 'solo', color: 'cafe', visor: 'igual', thread: 'dorado' }, o.label, 'Realeza: león bordado en hilo dorado sobre café.');
    if (o.value === 'idea:wolf') return preset({ animal: 'lobo', motif: 'solo', color: 'negro', visor: 'igual', thread: 'gris' }, o.label, 'Lobo nocturno: hilo plata sobre negro profundo.');
    if (step === 'intro' || o.value === 'go') {
      user(o.label);
      if (o.value === 'help') {
        say('Muy fácil: te hago unas preguntas cortas. Puedes tocar las opciones o escribirme, por ejemplo "león dorado sobre café" o "conejo con corona en negro".');
        say('Mientras diseñas, arrastra el jockey para girarlo 360° o toca "Ver bordado". Cuando te guste, lo agregas a la bolsa. ¿Partimos?', { options: [{ value: 'go', label: '¡Partamos!' }, { value: 'surprise', label: 'Sorpréndeme' }] });
        return;
      }
      return ask(nextAfter(design, done));
    }
    if (step === 'summary' || m?.step === 'edit') {
      if (o.value === 'buy') { user('Agregar a la bolsa'); addCustom(design); say('¡Agregado! 🎉 Te espera en tu bolsa. Si quieres, diseñamos otro.', { options: [{ value: 'reset', label: 'Diseñar otro' }] }); setStep('after'); return; }
      if (o.value === 'edit') { user('Cambiar algo'); say('¿Qué quieres cambiar?', { step: 'edit', options: [['animal', 'Animal'], ...((design.animal || 'conejo') === 'conejo' ? [['motif', 'Accesorio']] : []), ['color', 'Color'], ['visor', 'Visera'], ['thread', 'Hilo'], ['initials', 'Iniciales']].map(([v, l]) => ({ value: v, label: l })) }); setStep('edit'); return; }
      if (o.value === 'surprise') return surprise(o.label);
      if (o.value === 'reset') return reset(o.label);
    }
    if (step === 'edit') {
      user(o.label); const d = new Set(done); d.delete(o.value); setDone(d); return ask(o.value);
    }
    if (step === 'after' && o.value === 'reset') return reset(o.label);
    const key = m?.step || step;
    if (STEPS.includes(key)) apply(key, o.value, o.label);
  }

  function reset(label) {
    user(label || 'Empezar de nuevo');
    setDesign(DEFAULT_DESIGN); setDone(new Set());
    say('¡Hoja en blanco! Vamos de nuevo.');
    ask('animal');
  }

  // Texto libre: Luna busca forma, colores, bordado, hilo, visera e iniciales en lo que escribas
  function send(e) {
    e.preventDefault();
    const raw = text.trim(); if (!raw) return;
    setText('');
    const t = norm(raw);
    if (/empez|reinici|de nuevo|borrar/.test(t)) return reset(raw);
    if (/sorpr|al azar|aleatori|lo que quieras/.test(t)) return surprise(raw);
    if (/hola|buenas|hey/.test(t) && t.length < 14) { user(raw); return say('¡Hola! 🐰 Cuéntame qué animal te gusta o toca una opción.', { options: optionsFor(step === 'intro' ? 'animal' : step), step: step === 'intro' ? 'animal' : step }); }
    if (/gracias/.test(t)) { user(raw); return say('¡A ti! Me encanta diseñar contigo. 💛'); }
    if (/precio|cu[aá]nto|valor|cuesta/.test(t)) { user(raw); return say(`Cada jockey personalizado cuesta ${clp(custom?.price)} y se fabrica a pedido${custom?.leadTime ? ` en ${custom.leadTime}` : ''}.`); }
    if (/demora|plazo|cu[aá]ndo|tarda/.test(t)) { user(raw); return say(`Lo fabricamos para ti${custom?.leadTime ? ` en ${custom.leadTime}` : ''} y luego se despacha como cualquier pedido.`); }
    if (/comprar|agregar|bolsa|listo|me gusta/.test(t) && step !== 'intro') { user(raw); addCustom(design); setStep('after'); return say('¡Agregado a tu bolsa! 🎉 ¿Diseñamos otro?', { options: [{ value: 'reset', label: 'Diseñar otro' }] }); }

    const d = { ...design }; const changed = [];
    const set = (k, v) => { if (v) { d[k] = v; changed.push(k); } };
    const visorPart = t.match(/visera\s+([a-záéíóúñ ]+)/)?.[1];
    const hiloPart = t.match(/(?:hilo|bordad[oa] en|en hilo)\s+([a-záéíóúñ]+)/)?.[1];
    if (visorPart) set('visor', match('visor', visorPart));
    if (hiloPart) set('thread', match('thread', hiloPart));
    const rest = t.replace(/visera\s+[a-záéíóúñ]+/, '').replace(/(?:hilo|bordad[oa] en|en hilo)\s+[a-záéíóúñ]+/, '');
    const an = match('animal', rest);
    if (an) { set('animal', an); if (an !== 'conejo') d.motif = 'solo'; else if (d.motif === 'solo') d.motif = 'rosa'; }
    const mo = match('motif', rest);
    if (mo) { set('motif', mo); if (!an) set('animal', 'conejo'); }
    const colorWord = match('color', rest);
    if (colorWord) {
      if (step === 'thread' && !hiloPart) set('thread', match('thread', rest));
      else if (step === 'visor' && !visorPart) set('visor', match('visor', rest));
      else set('color', colorWord);
    }
    if (/dorad|oro/.test(rest) && !changed.includes('thread')) set('thread', 'dorado');
    const ini = raw.match(/iniciales?\s+([A-Za-zÑñ0-9]{1,3})\b/i)?.[1] || (step === 'initials' && /^[A-Za-zÑñ0-9]{1,3}$/.test(raw) ? raw : null);
    if (ini) set('initials', ini.toUpperCase());
    if (step === 'initials' && /^(no|sin|ninguna|nada)/.test(t)) set('initials', '');

    user(raw);
    if (!changed.length) {
      return say('Mmm, no te entendí del todo 🙈. Puedes tocar una opción o escribirme algo como "negro, visera beige, conejo con corona en hilo dorado".', { options: optionsFor(step), step });
    }
    const doneSet = new Set(done); changed.forEach((k) => doneSet.add(k));
    if (changed.includes('animal') && d.animal !== 'conejo') doneSet.add('motif');
    if (changed.includes('initials') && !d.initials) doneSet.add('initials');
    setDesign(d); setDone(doneSet); blink();
    say(changed.length > 1 ? '¡Anotado todo! Mira cómo va quedando.' : REACT[changed[0]](d));
    const n = nextAfter(d, doneSet);
    if (n === 'summary') summary(d); else ask(n);
  }

  if (!custom) return null;
  const lastWithOptions = [...msgs].reverse().find((m) => m.from === 'luna' && m.options);

  return (
    <>
      {!open && (
        <div className="luna-launch">
          {teaser && (
            <div className="luna-teaser" role="status">
              <button className="luna-teaser-x" aria-label="Cerrar" onClick={() => { setTeaser(false); storage.set('ms_luna_seen', true); }}>×</button>
              <b>¿Creamos tu jockey?</b><span>Elige tu animal, color y bordado, y míralo girar 360°.</span>
            </div>
          )}
          <button className="luna-btn" onClick={() => setOpen(true)} aria-label="Crea tu jockey con Luna">
            <Mascot size={58} />
          </button>
        </div>
      )}

      {open && (
        <div className="luna-scrim" onClick={() => setOpen(false)}>
          <div className="luna" role="dialog" aria-modal="true" aria-label="Crea tu jockey con Luna" onClick={(e) => e.stopPropagation()}>
            <div className="luna-preview">
              <div className="luna-preview-top">
                <span className="eyebrow">Tu jockey Moon Safari</span>
                <button className="luna-x" onClick={() => setOpen(false)} aria-label="Cerrar">✕</button>
              </div>
              <div className="luna-cap">
                <Suspense fallback={<CapSVG design={design} />}><Cap3D design={customDesign(design)} label="Tu jockey" controls={false} /></Suspense>
              </div>
              <div className="luna-specs">
                {[['Animal', embLabel(design)], ['Color', opt.color(design).label, opt.color(design).hex], ['Visera', design.visor === 'igual' ? 'Mismo color' : opt.visor(design).label, design.visor === 'igual' ? opt.color(design).hex : opt.visor(design).hex], ['Hilo', opt.thread(design).label, opt.thread(design).hex], ['Iniciales', design.initials || '—']].map(([k, v, hex]) => (
                  <div key={k}><span>{k}</span><b>{hex && <i className="swatch" style={{ background: hex }} />}{v}</b></div>
                ))}
              </div>
              <div className="luna-buy">
                <div><b>{clp(custom.price)}</b><span>Fabricado a pedido · {custom.leadTime}</span></div>
                <button className="btn btn-dark" onClick={() => { addCustom(design); setStep('after'); say('¡Agregado a tu bolsa! 🎉 ¿Diseñamos otro?', { options: [{ value: 'reset', label: 'Diseñar otro' }] }); }}>Agregar a la bolsa</button>
              </div>
              <p className="luna-note">Arrastra para girar 360°. Bordados reales de nuestra colección; los animales nuevos se bordan a pedido y pueden variar levemente.</p>
            </div>

            <div className="luna-chat">
              <div className="luna-head">
                <Mascot size={48} mood={wink ? 'wink' : 'happy'} className={typing ? 'talking' : ''} />
                <div><b>Luna</b><span>Asesora de diseño · en línea</span></div>
              </div>
              <div className="luna-log" ref={log} aria-live="polite">
                {msgs.map((m, i) => (
                  <div key={i} className={`msg ${m.from === 'luna' ? 'bot' : 'user'}`}>
                    <p>{m.text}</p>
                    {m.options && m === lastWithOptions && (
                      <div className="msg-opts">
                        {m.options.map((o) => (
                          <button key={o.value + o.label} className={`opt ${o.primary ? 'primary' : ''} ${(m.step && design[m.step] === o.value && done.has(m.step)) ? 'on' : ''}`} onClick={() => choose(o, m)}>
                            {o.swatch && <i className="swatch" style={{ background: o.swatch, margin: 0 }} />}
                            {o.img && <img className="opt-img" src={o.img} alt="" loading="lazy" />}
                            <span>{o.label}{o.sub && <small>{o.sub}</small>}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {typing && <div className="msg bot"><p className="typing"><i /><i /><i /></p></div>}
              </div>
              <form className="luna-input" onSubmit={send}>
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder={step === 'initials' ? 'Escribe tus iniciales…' : 'Escríbele a Luna… ej: "león dorado sobre café"'} maxLength={120} aria-label="Mensaje para Luna" />
                <button className="btn btn-dark" disabled={!text.trim()}>Enviar</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
