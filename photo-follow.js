/* Big product photo follows the thumbnail that was clicked.
   Used by eyewear, shoes and pedals: their photo lists can be taller than the
   screen, so the big photo slides next to the clicked row instead of staying at
   the top of the card. Pages with short lists (Lazer, PRO, Softgoods) don't need it. */
(function () {
  var css = document.createElement('style');
  css.textContent = '.model-gallery-main{transition:transform .25s ease}' +
    '@media (prefers-reduced-motion:reduce){.model-gallery-main{transition:none}}';
  document.head.appendChild(css);

  function follow(thumb) {
    var gal = thumb.closest('.model-gallery');
    var main = gal && gal.querySelector('.model-gallery-main');
    var list = thumb.closest('.model-gallery-colors, .model-gallery-thumbs');
    if (!main || !list) return;
    var L = list.getBoundingClientRect(), M = main.getBoundingClientRect();
    if (L.left < M.right - 1) { main.style.transform = ''; return; }   // stacked layout: nothing to follow
    var row = thumb.closest('.color-group-grid');
    var y = ((row && row.previousElementSibling) || thumb).getBoundingClientRect().top - L.top;
    // keep it clear of the header, the eyewear lens bar and the news line
    var bar = document.querySelector('#lensBar.on .lb-row') || document.querySelector('header');
    var top = (bar ? bar.getBoundingClientRect().bottom : 0) + 8;
    y = Math.min(y, window.innerHeight - 48 - main.offsetHeight - L.top);
    y = Math.max(y, top - L.top);
    y = Math.max(0, Math.min(y, list.offsetHeight - main.offsetHeight));
    main.style.transform = 'translateY(' + Math.round(y) + 'px)';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.model-gallery-thumb');
    if (t) follow(t);
  });
})();
