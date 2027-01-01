// Every drawn eye on the page watches the pointer.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
  addEventListener(
    'pointermove',
    (e) => {
      document.documentElement.style.setProperty('--ex', (e.clientX / innerWidth - 0.5) * 34);
      document.documentElement.style.setProperty('--ey', (e.clientY / innerHeight - 0.5) * 34);
    },
    { passive: true },
  );

// Video links play in place on a real website. Opened as a file or inside a preview frame, where
// YouTube refuses to embed, they stay ordinary links to YouTube.
if (location.protocol.startsWith('http') && self === top)
  for (const link of document.querySelectorAll('a[data-video]')) {
    link.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const box = document.createElement('div'),
        frame = document.createElement('iframe');
      box.className = 'shot player';
      frame.src = `https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1&playsinline=1&rel=0`;
      frame.title = link.dataset.title;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      box.append(frame);
      link.replaceWith(box);
      frame.focus();
      // phone-shaped video, so the page gives it the tall layout; walking away puts the picture back
      const article = box.closest('article');
      article.classList.add('tall');
      dispatchEvent(new Event('cup-changed'));
      addEventListener(
        'hashchange',
        () => {
          box.replaceWith(link);
          article.classList.remove('tall');
        },
        { once: true },
      );
    });
  }

// Starting one trailer pauses the others.
const films = document.querySelectorAll('.film video');
films.forEach((v) =>
  v.addEventListener('play', () =>
    films.forEach((o) => {
      if (o !== v) o.pause();
    }),
  ),
);
