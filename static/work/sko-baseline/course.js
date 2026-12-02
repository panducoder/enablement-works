(function () {
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var quizSlideIndex = slides.indexOf(document.getElementById('quizSlide'));
  var current = 0, quizPassed = false, quizTaken = false;
  var answers = { q1: 'b', q2: 'b', q3: 'c' };

  SCORM.init();

  // Resume from bookmark
  var bookmark = parseInt(SCORM.get('cmi.core.lesson_location'), 10);
  if (!isNaN(bookmark) && bookmark > 0 && bookmark < slides.length) current = bookmark;
  var suspend = SCORM.get('cmi.suspend_data');
  if (suspend) { try { var s = JSON.parse(suspend); quizPassed = !!s.p; quizTaken = !!s.t; } catch (e) {} }

  function show(i) {
    slides.forEach(function (s, n) { s.classList.toggle('active', n === i); });
    current = i;
    document.getElementById('progressText').textContent = 'Slide ' + (i + 1) + ' of ' + slides.length + ' - ' + slides[i].dataset.title;
    document.getElementById('prevBtn').disabled = i === 0;
    var next = document.getElementById('nextBtn');
    next.disabled = i === slides.length - 1 || (i === quizSlideIndex && !quizTaken);
    SCORM.set('cmi.core.lesson_location', i);
    SCORM.commit();
  }

  document.getElementById('prevBtn').onclick = function () { if (current > 0) show(current - 1); };
  document.getElementById('nextBtn').onclick = function () { if (current < slides.length - 1) show(current + 1); };

  document.getElementById('quiz').onsubmit = function (e) {
    e.preventDefault();
    var form = e.target, correct = 0, total = Object.keys(answers).length;
    for (var q in answers) {
      var picked = form.querySelector('input[name="' + q + '"]:checked');
      if (picked && picked.value === answers[q]) correct++;
    }
    var score = Math.round((correct / total) * 100);
    quizTaken = true;
    quizPassed = score >= 80;
    document.getElementById('quizResult').textContent =
      'You scored ' + score + '% (' + correct + ' of ' + total + '). ' + (quizPassed ? 'Passed!' : 'Review the slides and try again.');

    SCORM.set('cmi.core.score.raw', score);
    SCORM.set('cmi.core.score.min', 0);
    SCORM.set('cmi.core.score.max', 100);
    SCORM.set('cmi.core.lesson_status', quizPassed ? 'passed' : 'failed');
    SCORM.set('cmi.suspend_data', JSON.stringify({ p: quizPassed, t: quizTaken }));
    SCORM.commit();
    document.getElementById('nextBtn').disabled = false;
    document.getElementById('finalMsg').textContent = quizPassed
      ? 'Thanks for completing the FY27 Sales Kickoff. You passed the knowledge check.'
      : 'You finished the module but did not pass the knowledge check. Go back and try again.';
  };

  document.getElementById('exitBtn').onclick = function () {
    SCORM.set('cmi.core.exit', quizPassed ? '' : 'suspend');
    SCORM.finish();
    document.getElementById('finalMsg').textContent = 'Your progress has been saved. You can close this window.';
  };

  window.addEventListener('beforeunload', function () { SCORM.finish(); });

  show(current);
})();
