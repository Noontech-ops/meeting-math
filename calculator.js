const MeetingCalculator = (() => {
  let attendees = [];
  let startTime = null;
  let elapsed = 0;
  let running = false;
  let animFrameId = null;
  let onTick = null;

  const milestones = [
    { amount: 5, label: 'a fancy coffee' },
    { amount: 12, label: 'a month of Netflix' },
    { amount: 25, label: 'a nice lunch' },
    { amount: 50, label: 'a tank of gas' },
    { amount: 100, label: 'a pair of AirPods' },
    { amount: 150, label: 'a Michelin-star appetizer' },
    { amount: 250, label: 'a weekend hotel room' },
    { amount: 500, label: 'a flight to Vegas' },
    { amount: 750, label: 'a new iPhone' },
    { amount: 1000, label: 'a month of rent (somewhere)' },
    { amount: 2000, label: 'a used car down payment' },
    { amount: 5000, label: 'a semester of community college' },
    { amount: 10000, label: 'a decent used car' },
  ];

  function addAttendee(name, role, hourlyRate) {
    const id = crypto.randomUUID();
    attendees.push({ id, name, role, hourlyRate: parseFloat(hourlyRate) || 0 });
    return id;
  }

  function removeAttendee(id) {
    attendees = attendees.filter(a => a.id !== id);
  }

  function getAttendees() {
    return [...attendees];
  }

  function totalHourlyRate() {
    return attendees.reduce((sum, a) => sum + a.hourlyRate, 0);
  }

  function perSecondRate() {
    return totalHourlyRate() / 3600;
  }

  function currentCost() {
    const now = running ? elapsed + (performance.now() - startTime) / 1000 : elapsed;
    return Math.max(0, now * perSecondRate());
  }

  function elapsedSeconds() {
    return running ? elapsed + (performance.now() - startTime) / 1000 : elapsed;
  }

  function currentMilestone() {
    const cost = currentCost();
    let last = null;
    for (const m of milestones) {
      if (cost >= m.amount) last = m;
    }
    return last;
  }

  function nextMilestone() {
    const cost = currentCost();
    for (const m of milestones) {
      if (cost < m.amount) return m;
    }
    return null;
  }

  function timeToAmount(amount) {
    const rate = perSecondRate();
    if (rate <= 0) return Infinity;
    const remaining = amount - currentCost();
    return remaining > 0 ? remaining / rate : 0;
  }

  function start(tickCb) {
    if (running) return;
    if (tickCb) onTick = tickCb;
    running = true;
    startTime = performance.now();
    tick();
  }

  function pause() {
    if (!running) return;
    elapsed += (performance.now() - startTime) / 1000;
    running = false;
    if (animFrameId) cancelAnimationFrame(animFrameId);
  }

  function reset() {
    pause();
    elapsed = 0;
    if (onTick) onTick();
  }

  function isRunning() {
    return running;
  }

  function tick() {
    if (!running) return;
    if (onTick) onTick();
    animFrameId = requestAnimationFrame(tick);
  }

  function summary() {
    const secs = elapsedSeconds();
    const cost = currentCost();
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const perMin = perSecondRate() * 60;
    return `Meeting: ${mins}m ${s}s | ${attendees.length} people | $${cost.toFixed(2)} burned ($${perMin.toFixed(2)}/min)`;
  }

  return {
    addAttendee, removeAttendee, getAttendees,
    totalHourlyRate, perSecondRate, currentCost, elapsedSeconds,
    currentMilestone, nextMilestone, timeToAmount,
    start, pause, reset, isRunning, summary
  };
})();
