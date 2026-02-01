// MATRIX BACKGROUND EFFECT
const canvas = document.getElementById('matrix');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth; canvas.height = window.innerHeight;
const drops = Array(Math.floor(canvas.width/20)).fill(1);

function draw() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.08)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--neon');
  ctx.font = "15px monospace";
  drops.forEach((y, i) => {
    ctx.fillText(Math.floor(Math.random()*2), i*20, y*20);
    if (y*20 > canvas.height && Math.random() > 0.975) drops[i] = 0;
    drops[i]++;
  });
}
setInterval(draw, 50);

// AUDIO & VOICE
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function beep(f) {
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.frequency.value = f; o.connect(g); g.connect(audioCtx.destination);
  g.gain.setTargetAtTime(0.05, audioCtx.currentTime, 0.02);
  o.start(); o.stop(audioCtx.currentTime + 0.1);
}
function say(t) { window.speechSynthesis.speak(new SpeechSynthesisUtterance(t)); }

// THEME SWITCHER
function changeTheme(color) {
  document.documentElement.style.setProperty('--neon', color);
  beep(600);
}

// NAVIGATION
function show(id) {
  beep(1000);
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active-nav'));
  document.getElementById(id + 'Section').classList.add('active');
  document.getElementById('btn-' + id).classList.add('active-nav');
}

// CLOCK LOGIC
setInterval(() => {
  const n = new Date();
  document.getElementById('clockTxt').innerText = n.toTimeString().split(' ')[0];
  document.getElementById('dateTxt').innerText = n.toLocaleDateString('en-GB');
}, 1000);

// STOPWATCH LOGIC
let swTimer, swStart, swElapsed = 0, lapCount = 0;
function startSW() {
  if (!swTimer) {
    beep(800); if (swElapsed === 0) say("Time starts now");
    swStart = Date.now() - swElapsed;
    swTimer = setInterval(() => {
      swElapsed = Date.now() - swStart;
      let d = new Date(swElapsed);
      let h = String(d.getUTCHours()).padStart(2,'0'), m = String(d.getUTCMinutes()).padStart(2,'0'), s = String(d.getUTCSeconds()).padStart(2,'0'), ms = String(Math.floor(d.getUTCMilliseconds()/10)).padStart(2,'0');
      document.getElementById('swTxt').innerHTML = `${h}:${m}:${s}<span class="ms">.${ms}</span>`;
    }, 50);
  }
}
function stopSW() { beep(400); clearInterval(swTimer); swTimer = null; }
function resetSW() { stopSW(); swElapsed = 0; lapCount = 0; document.getElementById('swTxt').innerHTML = `00:00:00<span class="ms">.00</span>`; clearLaps(); }
function addLap() {
  if (swElapsed > 0) {
    beep(660); lapCount++;
    let li = document.createElement('li');
    li.innerHTML = `<span>LAP ${lapCount}</span><span>${document.getElementById('swTxt').innerText}</span>`;
    document.getElementById('timeList').prepend(li);
  }
}
function clearLaps() { beep(330); document.getElementById('timeList').innerHTML = ''; lapCount = 0; }

// COUNTDOWN LOGIC
let cdTimer, timeLeft;
function startCD() {
  if (cdTimer) return;
  let m = parseInt(document.getElementById('cdMin').value) || 0;
  let s = parseInt(document.getElementById('cdSec').value) || 0;
  timeLeft = (m * 60) + s;
  if (timeLeft <= 0) return say("Set time");
  beep(1200); say("Countdown initiated");
  cdTimer = setInterval(() => {
    timeLeft--;
    let min = Math.floor(timeLeft/60).toString().padStart(2,'0'), sec = (timeLeft%60).toString().padStart(2,'0');
    document.getElementById('cdTxt').innerText = `${min}:${sec}`;
    if (timeLeft <= 0) { clearInterval(cdTimer); cdTimer = null; say("Mission accomplished"); alert("TIME UP!"); }
  }, 1000);
}
function stopCD() { beep(300); clearInterval(cdTimer); cdTimer = null; say("Aborted"); }

// BATTERY STATUS
navigator.getBattery?.().then(b => {
  const u = () => document.getElementById('batt').innerText = `Power: ${Math.floor(b.level*100)}%`;
  u(); b.onlevelchange = u;
});