// Layout matching the PCB card: rectangle = ends with dash (-), circle = ends with dot (.)
const TREE_NODES = [
  // Top Row
  { char: 'O', code: '---',  x: 45,  y: 85,  lx: 45,  ly: 62 },
  { char: 'M', code: '--',   x: 115, y: 85,  lx: 115, ly: 62 },
  { char: 'T', code: '-',    x: 165, y: 85,  lx: 165, ly: 62 },
  { char: 'E', code: '.',    x: 230, y: 85,  lx: 230, ly: 62 },
  { char: 'I', code: '..',   x: 265, y: 85,  lx: 265, ly: 62 },
  { char: 'S', code: '...',  x: 295, y: 85,  lx: 295, ly: 62 },
  { char: 'H', code: '....', x: 325, y: 85,  lx: 325, ly: 62 },

  // Left Subtree (T branch)
  { char: 'Q', code: '--.-', x: 65,  y: 130, lx: 42,  ly: 130 },
  { char: 'G', code: '--.',  x: 115, y: 130, lx: 138, ly: 130 },
  { char: 'Z', code: '--..', x: 115, y: 175, lx: 138, ly: 175 },

  { char: 'Y', code: '-.--', x: 65,  y: 225, lx: 42,  ly: 225 },
  { char: 'K', code: '-.-',  x: 115, y: 225, lx: 115, ly: 202 },
  { char: 'N', code: '-.',   x: 165, y: 225, lx: 188, ly: 225 },
  { char: 'C', code: '-.-.', x: 115, y: 270, lx: 138, ly: 270 },

  { char: 'X', code: '-..-', x: 105, y: 335, lx: 82,  ly: 335 },
  { char: 'D', code: '-..',  x: 165, y: 335, lx: 188, ly: 325 },
  { char: 'B', code: '-...', x: 145, y: 380, lx: 122, ly: 380 },

  // Right Subtree (E branch)
  // Right Subtree (E branch)
  { char: 'U', code: '..-',  x: 265, y: 145, lx: 245, ly: 145 },
  { char: 'V', code: '...-', x: 295, y: 145, lx: 318, ly: 145 },
  { char: 'F', code: '..-.', x: 265, y: 195, lx: 288, ly: 195 },

  { char: 'A', code: '.-',   x: 230, y: 255, lx: 208, ly: 255 },
  { char: 'R', code: '.-.',  x: 272, y: 255, lx: 272, ly: 278 },
  { char: 'L', code: '.-..', x: 312, y: 255, lx: 334, ly: 255 },

  { char: 'W', code: '.--',  x: 230, y: 345, lx: 206, ly: 345 },
  { char: 'P', code: '.--.', x: 275, y: 345, lx: 298, ly: 345 },
  { char: 'J', code: '.---', x: 220, y: 395, lx: 242, ly: 395 }
];

const MORSE_MAP = Object.fromEntries(TREE_NODES.map(n => [n.code, n.char]));
const nodesLayer = document.getElementById('nodesLayer');

// Render SVG nodes dynamically
TREE_NODES.forEach(node => {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'node');
  g.setAttribute('data-code', node.code);

  const isDash = node.code.endsWith('-');
  let shape;
  if (isDash) {
    shape = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    shape.setAttribute('x', node.x - 12);
    shape.setAttribute('y', node.y - 7);
    shape.setAttribute('width', 24);
    shape.setAttribute('height', 14);
    shape.setAttribute('rx', 2);
  } else {
    shape = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    shape.setAttribute('cx', node.x);
    shape.setAttribute('cy', node.y);
    shape.setAttribute('r', 9);
  }
  shape.setAttribute('class', 'node-shape');

  const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  label.setAttribute('x', node.lx);
  label.setAttribute('y', node.ly);
  label.setAttribute('class', 'node-label');
  label.textContent = node.char;

  g.appendChild(shape);
  g.appendChild(label);
  nodesLayer.appendChild(g);
});

// Audio Synthesizer (650 Hz telegraph beep)
let audioCtx = null;
let oscillator = null;

function startBeep() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  oscillator = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(650, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  oscillator.connect(gain);
  gain.connect(audioCtx.destination);
  oscillator.start();
}

function stopBeep() {
  if (oscillator) {
    oscillator.stop();
    oscillator.disconnect();
    oscillator = null;
  }
}

// State & Timing Logic
const DASH_MS = 220;
const LETTER_GAP_MS = 650;
const BACKSPACE_HOLD_MS = 220;

let buffer = '';
let decodedOutput = '';
let pressStart = 0;
let letterTimer = null;

const bufferDisplay = document.getElementById('bufferDisplay');
const outputText = document.getElementById('outputText');

function updateTreeHighlight() {
  bufferDisplay.textContent = buffer || '---';
  document.querySelectorAll('.node').forEach(el => {
    const code = el.getAttribute('data-code');
    el.classList.remove('active', 'visited');
    if (buffer.length > 0) {
      if (code === buffer) {
        el.classList.add('active');
      } else if (buffer.startsWith(code)) {
        el.classList.add('visited');
      }
    }
  });
}

function commitLetter() {
  if (!buffer) return;
  const char = MORSE_MAP[buffer] || '?';
  decodedOutput += char;
  outputText.textContent = decodedOutput;
  buffer = '';
  updateTreeHighlight();
}

// Morse Button Handlers
const morseBtn = document.getElementById('morseBtn');
let isKeyDown = false;

function handleKeyDown(e) {
  e.preventDefault();
  if (isKeyDown) return;
  isKeyDown = true;
  clearTimeout(letterTimer);
  pressStart = performance.now();
  morseBtn.classList.add('pressed');
  startBeep();
}

function handleKeyUp(e) {
  e.preventDefault();
  if (!isKeyDown) return;
  isKeyDown = false;
  morseBtn.classList.remove('pressed');
  stopBeep();

  const duration = performance.now() - pressStart;
  buffer += duration < DASH_MS ? '.' : '-';
  updateTreeHighlight();

  letterTimer = setTimeout(commitLetter, LETTER_GAP_MS);
}

morseBtn.addEventListener('pointerdown', handleKeyDown);
window.addEventListener('pointerup', handleKeyUp);

// Desktop Spacebar Support
window.addEventListener('keydown', e => {
  if (e.code === 'Space' && !e.repeat) handleKeyDown(e);
});
window.addEventListener('keyup', e => {
  if (e.code === 'Space') handleKeyUp(e);
});

// Space / Backspace Button
const spaceBtn = document.getElementById('spaceBtn');
let spaceStart = 0;

spaceBtn.addEventListener('pointerdown', e => {
  e.preventDefault();
  spaceStart = performance.now();
});

spaceBtn.addEventListener('pointerup', e => {
  e.preventDefault();
  const held = performance.now() - spaceStart;
  clearTimeout(letterTimer);

  if (held >= BACKSPACE_HOLD_MS) {
    if (buffer.length > 0) {
      buffer = '';
      updateTreeHighlight();
    } else {
      decodedOutput = decodedOutput.slice(0, -1);
      outputText.textContent = decodedOutput;
    }
  } else {
    commitLetter();
    decodedOutput += ' ';
    outputText.textContent = decodedOutput;
  }
});

// Clear Button
document.getElementById('clearBtn').addEventListener('click', () => {
  clearTimeout(letterTimer);
  buffer = '';
  decodedOutput = '';
  outputText.textContent = '';
  updateTreeHighlight();
});
