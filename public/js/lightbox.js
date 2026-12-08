/* ============================================================
   VEESHAL.ME — full-screen photo viewer
   window.veeLightbox.open([{ src, alt }], index). A <dialog> of its own,
   so it opens on top of a popup it came from (both sit in the top layer);
   Esc or × closes it and leaves the popup open. Used by the popups'
   photo strips (workDialogs.js) and the /timeline sliders.
   ============================================================ */
window.veeLightbox = (function () {
    let box, img, count, dl, navs;
    let list = [];
    let at = 0;

    function show(i) {
        at = (i + list.length) % list.length;
        img.src = list[at].src;
        img.alt = list[at].alt || '';
        count.textContent = list.length > 1 ? (at + 1) + ' / ' + list.length : '';
        /* A browser only saves a same-site file; the bucket's photos go
           through /api/photo to become one. */
        const url = new URL(list[at].src, location.href);
        dl.href = url.origin === location.origin ? url.pathname : '/api/photo?src=' + encodeURIComponent(url.href);
    }

    function build() {
        box = document.createElement('dialog');
        box.className = 'lightbox';
        box.setAttribute('aria-label', 'Photo');
        box.innerHTML =
            '<div class="lb-bar">' +
                '<span class="lb-count" aria-live="polite"></span>' +
                '<a class="lb-btn lb-dl" aria-label="Download photo" download>' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>' +
                '</a>' +
                '<button type="button" class="lb-btn lb-close" aria-label="Close">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
                '</button>' +
            '</div>' +
            '<button type="button" class="lb-nav lb-prev" aria-label="Previous photo">&#8249;</button>' +
            '<img class="lb-img" alt="">' +
            '<button type="button" class="lb-nav lb-next" aria-label="Next photo">&#8250;</button>';
        document.body.appendChild(box);

        img = box.querySelector('.lb-img');
        count = box.querySelector('.lb-count');
        dl = box.querySelector('.lb-dl');
        navs = box.querySelectorAll('.lb-nav');

        box.addEventListener('click', (e) => {
            if (e.target.closest('.lb-prev')) return show(at - 1);
            if (e.target.closest('.lb-next')) return show(at + 1);
            if (e.target.closest('.lb-close') || e.target === box) box.close();
        });
        box.addEventListener('keydown', (e) => {
            if (list.length < 2) return;
            if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
            if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
        });
        box.addEventListener('close', () => { img.removeAttribute('src'); });
    }

    return {
        open(srcs, i) {
            if (!srcs.length) return;
            if (!box) build();
            list = srcs;
            navs.forEach((n) => { n.hidden = srcs.length < 2; });
            show(i || 0);
            box.showModal();
            box.querySelector('.lb-close').focus();
        },
    };
})();
