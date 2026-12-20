/* COPY of masters/play-section/play-section.js for Phase 2 (sb-), made 2026-12-19 by npm run component:copy. Don't edit: change the master and copy again. master:78b59261e6b2 copy:4f736f172083 */
/* Homepage only. The existing data-view handler opens the full game. */
(function () {
  var sec = document.getElementById('tp-home-kick');
  if (!sec) return;
  // Static sample, matching the initial nation table in masters/drop-goal/game.js.
  var sample = [['Ireland', 63], ['France', 54], ['Fiji', 48], ['Japan', 45], ['Samoa', 39]];
  sec.setAttribute('aria-labelledby', 'tp-home-kick-title');
  sec.innerHTML =
    '<button type="button" class="sb-demo-hit" id="sb-demo-hit" data-view="kick" aria-label="Tap to kick – play Drop Goal">' +
      '<img class="kick-field" src="assets/images/drop-goal-pitch.jpg" alt="">' +
      '<img class="kick-player" src="assets/images/drop-goal-kicker.png" alt="">' +
      '<span class="kick-meter" aria-hidden="true"><img src="assets/images/drop-goal-ball.png" alt=""></span>' +
      '<span class="kick-prompt"><span>Tap</span> To Kick</span>' +
    '</button>' +
    '<div class="kick-info">' +
      '<div class="kick-intro">' +
        '<h3 id="tp-home-kick-title">Drop Goal</h3>' +
        '<p>Line up your kick and go for goal. Wherever the ball lands is your next idea for somewhere to go in Sydney or NSW. Keep kicking to find more.</p>' +
      '</div>' +
      '<div class="kick-ranking">' +
        // Provisional explanation for content review in place of Figma lorem ipsum.
        '<p>Sample leaderboard. The top five teams are ranked by points. Kicks in the game don’t change these scores.</p>' +
        '<table aria-label="Sample Drop Goal leaderboard"><thead><tr>' +
          '<th scope="col"><span class="visually-hidden">Rank</span></th>' +
          '<th scope="col"><span class="visually-hidden">Team</span></th>' +
          '<th scope="col"><span class="visually-hidden">Points</span></th>' +
        '</tr></thead><tbody>' +
        sample.map(function (row, i) {
          return '<tr><td>' + (i + 1) + '</td><th scope="row">' + row[0] + '</th><td>' + row[1] + '</td></tr>';
        }).join('') + '</tbody></table>' +
      '</div>' +
    '</div>';

  // Start on entry, stop after two passes, and leave reduced-motion users a still target.
  if (window.IntersectionObserver) {
    var observer = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      sec.querySelector('.kick-meter').classList.add('is-active');
      observer.disconnect();
    });
    observer.observe(sec.querySelector('.kick-meter'));
  }
})();
