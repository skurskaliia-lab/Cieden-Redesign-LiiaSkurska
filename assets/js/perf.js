/* Runs first, in <head>. Every visitor gets the full site with all animations and the live 3D studio.
   For testing only: ?perf=lite sets <html data-perf="lite">, the still version of the site
   (no smooth scroll, no loops, no reveals). */
if (new URLSearchParams(location.search).get('perf') === 'lite') document.documentElement.dataset.perf = 'lite';
