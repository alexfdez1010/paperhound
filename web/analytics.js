(() => {
  const siteId = 'alexfdez1010.github.io';
  if (window.location.hostname !== siteId) return;

  const doNotTrack = navigator.doNotTrack ?? window.doNotTrack;
  if (doNotTrack === '1' || doNotTrack === 'yes' || navigator.globalPrivacyControl === true) return;

  const tracker = document.createElement('script');
  tracker.id = 'counterscale-script';
  tracker.dataset.siteId = siteId;
  tracker.src = 'https://analytics.alejandrofernandezcamello.me/tracker.js';
  document.head.appendChild(tracker);
})();
