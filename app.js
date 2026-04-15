// SOFA-2 Calculator
(function () {
  'use strict';

  const organs = ['brain', 'respiratory', 'cardiovascular', 'liver', 'kidney', 'hemostasis'];
  const circumference = 2 * Math.PI * 52; // ~326.7

  const scoreCard = document.getElementById('scoreCard');
  const totalScoreEl = document.getElementById('totalScore');
  const scoreArc = document.getElementById('scoreArc');
  const interpretationEl = document.getElementById('interpretation');
  const resetBtn = document.getElementById('resetBtn');

  // Theme toggle
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const root = document.documentElement;
  let theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', theme);
  updateThemeIcon();

  themeToggle.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', theme);
    updateThemeIcon();
  });

  function updateThemeIcon() {
    themeToggle.innerHTML = theme === 'dark'
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  // Score calculation
  function getScores() {
    const scores = {};
    organs.forEach(organ => {
      const checked = document.querySelector(`input[name="${organ}"]:checked`);
      scores[organ] = checked ? parseInt(checked.value, 10) : 0;
    });
    return scores;
  }

  function getInterpretation(total) {
    if (total === 0) return { text: 'Выберите значения для каждой системы органов', severity: 'none' };
    if (total <= 3) return { text: `${total} балл${pluralize(total)} — минимальная органная дисфункция. Прогнозируемая летальность < 10%.`, severity: 'low' };
    if (total <= 6) return { text: `${total} балл${pluralize(total)} — умеренная органная дисфункция. Прогнозируемая летальность ~10–20%.`, severity: 'moderate' };
    if (total <= 9) return { text: `${total} балл${pluralize(total)} — выраженная органная дисфункция. Прогнозируемая летальность ~20–35%.`, severity: 'moderate' };
    if (total <= 12) return { text: `${total} балл${pluralize(total)} — тяжёлая полиорганная дисфункция. Прогнозируемая летальность ~35–55%.`, severity: 'high' };
    if (total <= 17) return { text: `${total} балл${pluralize(total)} — переход дисфункции в недостаточность. Прогнозируемая летальность ~55–80%.`, severity: 'very-high' };
    return { text: `${total} балл${pluralize(total)} — критическая полиорганная недостаточность. Прогнозируемая летальность > 80%.`, severity: 'critical' };
  }

  function pluralize(n) {
    if (n === 1 || n === 21) return '';
    if ((n >= 2 && n <= 4) || (n >= 22 && n <= 24)) return 'а';
    return 'ов';
  }

  function updateDisplay() {
    const scores = getScores();
    const total = Object.values(scores).reduce((s, v) => s + v, 0);

    // Total score
    totalScoreEl.textContent = total;

    // Arc
    const progress = total / 24;
    const offset = circumference * (1 - progress);
    scoreArc.style.strokeDashoffset = offset;

    // Interpretation
    const interp = getInterpretation(total);
    interpretationEl.textContent = interp.text;
    scoreCard.setAttribute('data-severity', interp.severity);

    if (interp.severity !== 'none') {
      interpretationEl.classList.add('active');
    } else {
      interpretationEl.classList.remove('active');
    }

    // Per-organ scores
    organs.forEach(organ => {
      const val = scores[organ];
      const scoreEl = document.getElementById(organ + 'Score');
      scoreEl.textContent = val;
      scoreEl.setAttribute('data-level', val);
    });
  }

  // Option click handling
  document.querySelectorAll('.organ-card').forEach(card => {
    card.querySelectorAll('.option').forEach(option => {
      option.addEventListener('click', () => {
        const radio = option.querySelector('input[type="radio"]');
        radio.checked = true;

        // Update selected state
        card.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
        option.classList.add('selected');

        updateDisplay();
      });
    });
  });

  // Reset
  resetBtn.addEventListener('click', () => {
    organs.forEach(organ => {
      const firstRadio = document.querySelector(`input[name="${organ}"][value="0"]`);
      if (firstRadio) firstRadio.checked = true;
    });

    document.querySelectorAll('.organ-card').forEach(card => {
      card.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
      const first = card.querySelector('.option[data-value="0"]');
      if (first) first.classList.add('selected');
    });

    updateDisplay();

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Initial
  updateDisplay();
})();
