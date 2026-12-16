import { lang, T } from '../i18n';
import { CITY_LIST } from '../places';
import { wireRadio } from '../radio';
import { score, stations, title, type Track } from './music';
import { worker } from './player';
import './studio.css';

const text = {
  en: {
    play: 'Drive →', number: 'Track number', go: 'Play', room: 'Listening room · Test build', city: 'City', test: 'Simulate game news',
    delivery: 'Delivered on time', home: 'First home', save: 'Instrumental · WAV', render: 'Prepare track',
    ready: 'Save WAV ↓', busy: 'Rendering…', hint: 'Tap FM or a station below. Try Local FM in Berlin, Rio and Tokyo to hear the region change.',
    info: 'Music is generated in this browser. The microphone button switches on a local announcer where available.',
  },
  de: {
    play: 'Fahren →', number: 'Titelnummer', go: 'Abspielen', room: 'Hörstudio · Testversion', city: 'Stadt', test: 'Spielnachrichten simulieren',
    delivery: 'Pünktlich geliefert', home: 'Erste Wohnung', save: 'Instrumental · WAV', render: 'Titel erstellen',
    ready: 'WAV speichern ↓', busy: 'Wird erstellt…', hint: 'Tippe auf FM oder einen Sender unten. Vergleiche Local FM in Berlin, Rio und Tokio.',
    info: 'Die Musik entsteht in diesem Browser. Das Mikrofon schaltet die lokale Radiostimme ein, sofern verfügbar.',
  },
  pt: {
    play: 'Dirigir →', number: 'Número da faixa', go: 'Tocar', room: 'Estúdio · Versão de teste', city: 'Cidade', test: 'Simular notícias do jogo',
    delivery: 'Entrega no prazo', home: 'Primeiro imóvel', save: 'Instrumental · WAV', render: 'Preparar música',
    ready: 'Salvar WAV ↓', busy: 'Gerando…', hint: 'Toque em FM ou numa rádio abaixo. Compare a Local FM em Berlim, no Rio e em Tóquio.',
    info: 'A música é gerada neste navegador. O botão de microfone ativa a locução local, se disponível.',
  },
}[lang];

const el = (id: string) => document.getElementById(id)!;
const city = el('city') as HTMLSelectElement;
const power = el('power') as HTMLButtonElement;
const prepare = el('export') as HTMLButtonElement;
const number = el('track') as HTMLInputElement;
el('number').textContent = text.number;
el('go').textContent = text.go;
const download = el('download') as HTMLAnchorElement;
const message = (line: string) => { el('message').textContent = line; };
document.documentElement.lang = lang;
el('game').textContent = text.play;
el('subtitle').textContent = text.room;
el('test').textContent = text.test;
el('delivery').textContent = text.delivery;
el('home').textContent = text.home;
el('save').textContent = text.save;
el('standby').textContent = text.hint;
download.textContent = text.ready;
prepare.textContent = text.render;
message(text.info);
city.setAttribute('aria-label', text.city);
for (const { name } of CITY_LIST) city.add(new Option(name));
const selected = () => CITY_LIST[city.selectedIndex].at;
const buttons = stations.map((station, i) => {
  const button = document.createElement('button');
  const number = document.createElement('small');
  number.textContent = '0' + (i + 1);
  button.append(number, station);
  button.onclick = () => radio.tune(station);
  el('stations').append(button);
  return button;
});

let bus: GainNode | null = null;
let current: Track | null = null;
let exporting: Worker | null = null;
let file: string | null = null;
function output() {
  try {
    if (!bus) {
      const ctx = new AudioContext();
      bus = ctx.createGain();
      bus.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
    }
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session && session.type !== 'playback') session.type = 'playback';
    const ctx = bus.context as AudioContext;
    if (ctx.state !== 'running') void ctx.resume().catch(() => message(T.radioFailed));
    return bus;
  } catch { return null; }
}

function clearExport() {
  exporting?.terminate();
  exporting = null;
  if (file) URL.revokeObjectURL(file);
  file = null;
  download.hidden = true;
  download.removeAttribute('href');
  prepare.textContent = text.render;
  prepare.hidden = false;
  prepare.disabled = !current;
}
const radio = wireRadio({
  power, bar: el('radio-bar'), output, message, noOutput: T.radioFailed, conditions: () => ({ snow: false, traffic: 0 }),
  changed(track) {
    current = track;
    clearExport();
    if (track && document.activeElement !== number) number.value = String(track.number);
    el('standby').hidden = !!track;
    el('catalogue').textContent = track ? '#' + track.number + ' / ' + score(track).bpm + ' BPM' : '3DA / 01';
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(stations[i] === track?.station)));
    message(text.info);
  },
});
const update = () => radio.update(selected(), true);
city.onchange = update;
update();
el('catalogue').textContent = '3DA / 01';
window.setInterval(update, 500);
for (const id of ['home','delivery']) {
  el(id).onclick = () => {
    radio.report(id === 'home' ? 'home' : 'delivered');
    radio.tune('3DA News');
  };
}

el('replay').onsubmit = (event) => {
  event.preventDefault();
  number.blur();
  radio.replay(number.valueAsNumber);
};
prepare.onclick = () => {
  if (!current) return;
  const track = current;
  const fail = () => { clearExport(); message(T.radioFailed); };
  prepare.textContent = text.busy;
  prepare.disabled = true;
  try {
    exporting = worker();
    exporting.onerror = fail;
    exporting.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
      exporting?.terminate();
      exporting = null;
      file = URL.createObjectURL(new Blob([data], { type: 'audio/wav' }));
      download.href = file;
      download.download = ['3DA', track.station, track.city, title(track), track.number].join(' - ') + '.wav';
      prepare.hidden = true;
      download.hidden = false;
    };
    exporting.postMessage({ track, section: 'export' });
  } catch { fail(); }
};
