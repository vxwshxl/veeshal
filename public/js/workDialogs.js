/* ============================================================
   VEESHAL.ME — project popups (home + /projects)
   The cards and their <dialog>s are server-rendered; this only
   opens and closes them. Native showModal() gives the focus trap,
   Esc to close and focus back on the card.
   ============================================================ */
(function (run) { if (document.readyState !== 'loading') run(); else document.addEventListener('DOMContentLoaded', run); })(function () {
    const dialogs = document.querySelectorAll('dialog.work-dialog');
    if (!dialogs.length) return;

    /* Full-screen photo viewer. A <dialog> of its own, so it opens on top of
       the popup it came from (both sit in the top layer); Esc or × closes it
       and leaves the popup open. */
    const lightbox = (function () {
        const box = document.createElement('dialog');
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

        const img = box.querySelector('.lb-img');
        const count = box.querySelector('.lb-count');
        const dl = box.querySelector('.lb-dl');
        const navs = box.querySelectorAll('.lb-nav');
        let list = [];
        let at = 0;

        function show(i) {
            at = (i + list.length) % list.length;
            img.src = list[at].src;
            img.alt = list[at].alt;
            count.textContent = list.length > 1 ? (at + 1) + ' / ' + list.length : '';
            /* Same-site, so the browser saves it instead of opening it. */
            dl.href = '/api/photo?src=' + encodeURIComponent(list[at].src);
        }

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

        return {
            open(srcs, i) {
                list = srcs;
                navs.forEach((n) => { n.hidden = srcs.length < 2; });
                show(i);
                box.showModal();
                box.querySelector('.lb-close').focus();
            },
        };
    })();

    function play(dialog) {
        const video = dialog.querySelector('video');
        if (video) video.play().catch(() => {});
        /* YouTube: swap the thumbnail for the player, already playing. */
        const yt = dialog.querySelector('.wd-yt');
        if (yt && !yt.querySelector('iframe')) {
            const frame = document.createElement('iframe');
            frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(yt.dataset.yt) + '?autoplay=1&rel=0&playsinline=1';
            frame.title = yt.dataset.ytTitle || 'YouTube video';
            frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
            frame.referrerPolicy = 'strict-origin-when-cross-origin';
            frame.allowFullscreen = true;
            yt.appendChild(frame);
            yt.classList.add('is-playing');
        }
    }

    document.addEventListener('click', (e) => {
        const opener = e.target.closest('[data-work-open]');
        if (opener) {
            const dialog = document.getElementById(opener.dataset.workOpen);
            if (!dialog) return;
            e.preventDefault();
            dialog.showModal();
            dialog.querySelector('.wd-sheet').scrollTop = 0;
            if (opener.hasAttribute('data-work-play')) play(dialog);
            return;
        }

        const player = e.target.closest('dialog [data-work-play]');
        if (player) {
            const dialog = player.closest('dialog');
            dialog.querySelector('.wd-sheet').scrollTo({ top: 0, behavior: 'smooth' });
            play(dialog);
            return;
        }

        /* Timeline popups: step the photo strip one photo at a time. */
        const step = e.target.closest('[data-tl-step]');
        if (step) {
            const strip = step.closest('.tl-gallery-wrap').querySelector('.tl-gallery');
            const shot = strip.querySelector('.tl-shot');
            strip.scrollBy({ left: Number(step.dataset.tlStep) * (shot ? shot.offsetWidth + 8 : strip.clientWidth), behavior: 'smooth' });
            return;
        }

        /* A photo in the strip: open it full screen. */
        const zoom = e.target.closest('[data-tl-zoom]');
        if (zoom) {
            const srcs = [...zoom.closest('.tl-gallery').querySelectorAll('.tl-shot img')].map((img) => ({ src: img.currentSrc || img.src, alt: img.alt }));
            lightbox.open(srcs, Number(zoom.dataset.tlZoom));
            return;
        }

        const closer = e.target.closest('[data-work-close]');
        if (closer) closer.closest('dialog').close();
    });

    /* Keep the count in step with the strip, however it was scrolled:
       "1–2 / 4" while two photos show at once, "2 / 4" when one does. */
    document.querySelectorAll('.tl-gallery-wrap').forEach((wrap) => {
        const strip = wrap.querySelector('.tl-gallery');
        const count = wrap.querySelector('.tl-gallery-count');
        if (!count) return;
        const shots = strip.querySelectorAll('.tl-shot');
        const update = () => {
            const w = shots[0] ? shots[0].offsetWidth + 8 : strip.clientWidth;
            const shown = Math.max(1, Math.round((strip.clientWidth + 8) / w));
            const i = Math.min(shots.length - shown, Math.round(strip.scrollLeft / w));
            const last = Math.min(shots.length, i + shown);
            count.textContent = (last > i + 1 ? (i + 1) + '–' + last : String(i + 1)) + ' / ' + shots.length;
        };
        strip.addEventListener('scroll', update, { passive: true });
        /* Sizes are known once the popup opens. */
        new ResizeObserver(update).observe(strip);
    });

    dialogs.forEach((dialog) => {
        /* The sheet fills the dialog, so a click landing on the dialog
           itself is a click on the backdrop. */
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) dialog.close();
        });
        dialog.addEventListener('close', () => {
            dialog.querySelectorAll('video').forEach((v) => v.pause());
            /* Removing the player is the only way to stop it from outside. */
            dialog.querySelectorAll('.wd-yt').forEach((yt) => {
                yt.querySelectorAll('iframe').forEach((f) => f.remove());
                yt.classList.remove('is-playing');
            });
        });
    });
});
