const $ = (s) => document.querySelector(s);

const presets = [
  { name: 'Engineer', role: 'Engineering', rate: 85 },
  { name: 'Designer', role: 'Design', rate: 75 },
  { name: 'PM', role: 'Product', rate: 80 },
  { name: 'VP', role: 'Leadership', rate: 125 },
  { name: 'C-suite', role: 'Executive', rate: 175 },
  { name: 'Analyst', role: 'Analytics', rate: 65 },
];

const defaultAttendees = [
  { name: 'Sarah Chen', role: 'Engineering', rate: 85 },
  { name: 'Marcus Johnson', role: 'Product', rate: 80 },
  { name: 'Priya Patel', role: 'Design', rate: 75 },
  { name: 'David Kim', role: 'Engineering', rate: 85 },
  { name: 'Lisa Wang', role: 'Leadership', rate: 125 },
  { name: 'James Morton', role: 'Executive', rate: 175 },
];

let presetCounters = {};

function init() {
  defaultAttendees.forEach(a => {
    MeetingCalculator.addAttendee(a.name, a.role, a.rate);
  });

  renderPresets();
  renderAttendees();
  updateDisplay();
  bindEvents();
}

function renderPresets() {
  const container = $('.presets');
  container.innerHTML = presets.map(p =>
    `<button class="preset-btn" data-name="${p.name}" data-role="${p.role}" data-rate="${p.rate}">+ ${p.name} ($${p.rate}/hr)</button>`
  ).join('');

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-btn');
    if (!btn) return;
    const name = btn.dataset.name;
    const role = btn.dataset.role;
    const rate = parseInt(btn.dataset.rate);
    const count = (presetCounters[name] || 0) + 1;
    presetCounters[name] = count;
    const displayName = count > 1 ? `${name} ${count}` : name;
    MeetingCalculator.addAttendee(displayName, role, rate);
    renderAttendees();
    updateDisplay();
  });
}

function renderAttendees() {
  const list = $('.attendee-list');
  const attendees = MeetingCalculator.getAttendees();
  $('.attendee-count').textContent = `${attendees.length} people`;

  list.innerHTML = attendees.map(a => `
    <div class="attendee-row" data-id="${a.id}">
      <div class="attendee-info">
        <div class="attendee-name">${esc(a.name)}</div>
        ${a.role ? `<div class="attendee-role">${esc(a.role)}</div>` : ''}
      </div>
      <div class="attendee-rate">$${a.hourlyRate}/hr</div>
      <button class="remove-btn" aria-label="Remove ${esc(a.name)}">&times;</button>
    </div>
  `).join('');

  list.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.closest('.attendee-row').dataset.id;
      MeetingCalculator.removeAttendee(id);
      renderAttendees();
      updateDisplay();
    });
  });
}

function bindEvents() {
  const startBtn = $('#start-btn');
  const resetBtn = $('#reset-btn');
  const shareBtn = $('.share-btn');
  const addForm = $('.add-form');

  startBtn.addEventListener('click', () => {
    if (MeetingCalculator.isRunning()) {
      MeetingCalculator.pause();
      startBtn.textContent = 'Resume';
      startBtn.classList.remove('danger');
      startBtn.classList.add('primary');
    } else {
      MeetingCalculator.start(updateDisplay);
      startBtn.textContent = 'Pause';
      startBtn.classList.remove('primary');
      startBtn.classList.add('danger');
    }
  });

  resetBtn.addEventListener('click', () => {
    MeetingCalculator.reset();
    startBtn.textContent = 'Start Meeting';
    startBtn.classList.remove('danger');
    startBtn.classList.add('primary');
    updateDisplay();
  });

  shareBtn.addEventListener('click', () => {
    const text = MeetingCalculator.summary();
    navigator.clipboard.writeText(text).then(() => {
      shareBtn.textContent = 'Copied!';
      shareBtn.classList.add('copied');
      setTimeout(() => {
        shareBtn.textContent = 'Copy Summary';
        shareBtn.classList.remove('copied');
      }, 2000);
    }).catch(() => {
      shareBtn.textContent = text;
    });
  });

  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = addForm.querySelector('[name="name"]');
    const rateInput = addForm.querySelector('[name="rate"]');
    const name = nameInput.value.trim();
    const rate = parseFloat(rateInput.value);
    if (!name || !rate) return;
    MeetingCalculator.addAttendee(name, '', rate);
    renderAttendees();
    updateDisplay();
    nameInput.value = '';
    rateInput.value = '';
    nameInput.focus();
  });
}

function updateDisplay() {
  const cost = MeetingCalculator.currentCost();
  const perMin = MeetingCalculator.perSecondRate() * 60;
  const secs = MeetingCalculator.elapsedSeconds();
  const attendees = MeetingCalculator.getAttendees();
  const perPerson = attendees.length > 0 ? cost / attendees.length : 0;

  // Main cost
  $('.cost-value').textContent = formatMoney(cost);

  // Color coding
  const cv = $('.cost-value');
  cv.classList.remove('green', 'yellow', 'red');
  if (cost < 50) cv.classList.add('green');
  else if (cost < 200) cv.classList.add('yellow');
  else cv.classList.add('red');

  // Glow when expensive
  const display = $('.cost-display');
  if (cost > 100) display.classList.add('hot');
  else display.classList.remove('hot');

  // Per minute
  $('.cost-per-min').textContent = `$${perMin.toFixed(2)}/min`;

  // Elapsed
  const mins = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  $('.elapsed').textContent = `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  // Milestone
  const milestone = MeetingCalculator.currentMilestone();
  const milestoneEl = $('.milestone');
  if (milestone && cost > 0) {
    milestoneEl.textContent = `You've burned more than ${milestone.label}`;
  } else if (cost === 0) {
    milestoneEl.textContent = '';
  }

  // Stats
  $('#stat-per-person').textContent = `$${perPerson.toFixed(2)}`;
  $('#stat-hourly').textContent = `$${MeetingCalculator.totalHourlyRate().toFixed(0)}/hr`;

  const next = MeetingCalculator.nextMilestone();
  if (next && MeetingCalculator.isRunning()) {
    const secsTo = MeetingCalculator.timeToAmount(next.amount);
    if (secsTo < Infinity && secsTo > 0) {
      const m = Math.floor(secsTo / 60);
      const sec = Math.floor(secsTo % 60);
      $('#stat-next').textContent = `${m}m ${sec}s`;
      $('#stat-next-label').textContent = `TO $${next.amount}`;
    } else {
      $('#stat-next').textContent = '--';
    }
  } else {
    $('#stat-next').textContent = '--';
  }

  const proj30 = perMin * 30;
  $('#stat-proj').textContent = `$${proj30.toFixed(0)}`;
}

function formatMoney(amount) {
  if (amount >= 10000) return '$' + Math.floor(amount).toLocaleString();
  if (amount >= 1000) return '$' + amount.toFixed(1);
  return '$' + amount.toFixed(2);
}

function esc(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

document.addEventListener('DOMContentLoaded', init);
