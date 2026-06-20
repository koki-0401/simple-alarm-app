const clockEl = document.getElementById('clock');
const alarmTimeEl = document.getElementById('alarmTime');
const setBtn = document.getElementById('setBtn');
const alarmListEl = document.getElementById('alarmList');
const modal = document.getElementById('modal');
const modalTime = document.getElementById('modalTime');
const stopBtn = document.getElementById('stopBtn');

let alarms = [];
let ringingAudio = null;

function pad(n) {
  return String(n).padStart(2, '0');
}

function tick() {
  const now = new Date();
  const h = pad(now.getHours());
  const m = pad(now.getMinutes());
  const s = pad(now.getSeconds());
  clockEl.textContent = `${h}:${m}:${s}`;

  const hm = `${h}:${m}`;
  if (s === '00') {
    alarms.forEach(a => {
      if (a.on && a.time === hm) ring(a.time);
    });
  }
}

function ring(time) {
  modalTime.textContent = time;
  modal.classList.remove('hidden');
  ringingAudio = playBeep();
}

function playBeep() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  let stopped = false;

  function beep() {
    if (stopped) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);
    setTimeout(beep, 900);
  }

  beep();
  return { stop: () => { stopped = true; ctx.close(); } };
}

stopBtn.addEventListener('click', () => {
  modal.classList.add('hidden');
  if (ringingAudio) { ringingAudio.stop(); ringingAudio = null; }
});

setBtn.addEventListener('click', () => {
  const t = alarmTimeEl.value;
  if (!t) return;
  if (alarms.find(a => a.time === t)) return;

  const alarm = { id: Date.now(), time: t, on: true };
  alarms.push(alarm);
  renderAlarms();
  alarmTimeEl.value = '';
});

function renderAlarms() {
  alarmListEl.innerHTML = '';
  alarms.slice().sort((a, b) => a.time.localeCompare(b.time)).forEach(alarm => {
    const item = document.createElement('div');
    item.className = 'alarm-item';

    const timeEl = document.createElement('span');
    timeEl.className = 'time';
    timeEl.textContent = alarm.time;

    const controls = document.createElement('div');
    controls.className = 'controls';

    const toggle = document.createElement('div');
    toggle.className = 'toggle' + (alarm.on ? ' on' : '');
    toggle.addEventListener('click', () => {
      alarm.on = !alarm.on;
      renderAlarms();
    });

    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.textContent = '✕';
    del.addEventListener('click', () => {
      alarms = alarms.filter(a => a.id !== alarm.id);
      renderAlarms();
    });

    controls.append(toggle, del);
    item.append(timeEl, controls);
    alarmListEl.appendChild(item);
  });
}

setInterval(tick, 1000);
tick();
