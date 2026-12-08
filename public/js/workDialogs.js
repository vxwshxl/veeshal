/* ============================================================
   VEESHAL.ME — project popups (home + /projects)
   The cards and their <dialog>s are server-rendered; this only
   opens and closes them. Native showModal() gives the focus trap,
   Esc to close and focus back on the card.
   ============================================================ */
(function (run) { if (document.readyState !== 'loading') run(); else document.addEventListener('DOMContentLoaded', run); })(function () {
    const dialogs = document.querySelectorAll('dialog.work-dialog');
    if (!dialogs.length) return;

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
            const img = strip.querySelector('img');
            strip.scrollBy({ left: Number(step.dataset.tlStep) * (img ? img.offsetWidth + 8 : strip.clientWidth), behavior: 'smooth' });
            return;
        }

        const closer = e.target.closest('[data-work-close]');
        if (closer) closer.closest('dialog').close();
    });

    /* Keep the "2 / 3" count in step with the strip, however it was scrolled. */
    document.querySelectorAll('.tl-gallery-wrap').forEach((wrap) => {
        const strip = wrap.querySelector('.tl-gallery');
        const count = wrap.querySelector('.tl-gallery-count');
        if (!count) return;
        const imgs = strip.querySelectorAll('img');
        strip.addEventListener('scroll', () => {
            const w = imgs[0] ? imgs[0].offsetWidth + 8 : strip.clientWidth;
            const i = Math.min(imgs.length - 1, Math.round(strip.scrollLeft / w));
            count.textContent = (i + 1) + ' / ' + imgs.length;
        }, { passive: true });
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
