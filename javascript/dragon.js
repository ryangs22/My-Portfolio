(() => {
    const bg = document.getElementById('dragon-bg');
    if (!bg) return;

    const NATIVE = 1254;
    const q = (k) => bg.querySelector(`[data-seg="${k}"]`);
    const SEGS = [
        ['head', q('head')],
        ['a', q('a')],
        ['b', q('b')],
        ['tail', q('tail')]
    ];
    const KANJI = '.profile-watermark, .profile-kanji-rail';
    const pageEl = () => document.querySelector('.portfolio') || document.body;

    let baseVw = 0;
    let anchors = null; 
    function rebase() {
        const vw = window.innerWidth;
        const pageH = pageEl().offsetHeight;

        // largura de cada pedaço
        let W;

        if (vw < 1100) {
            W = Math.max(
                vw,
                Math.min(1400, Math.max(1000, pageH * 0.375 * 0.55))
            );
        } else {
            // desktop / 4K: o dragão nunca fica maior do que a página aguenta (senão os pedaços se sobrepõem)
            W = Math.min(vw, Math.max(1000, pageH / 2.45));
        }

        const s = W / NATIVE;

        // posição (topo) de cada pedaço
        let pos;

        if (vw >= 600 && vw < 1100) {
            const aTop = 800 * s;
            const g = Math.min(
                3.2,
                Math.max(0.5, ((pageH - W) - aTop) / (1290 * s))
            );

            pos = {
                head: 0,
                a: aTop,
                b: aTop + 640 * s * g,
                tail: aTop + 1290 * s * g
            };
        } else {
            const f = Math.min(
                3.2,
                Math.max(0.8, (pageH - W) / (2090 * s))
            );

            pos = {
                head: 0,
                a: 800 * s * f,
                b: 1440 * s * f,
                tail: 2090 * s * f
            };
        }

        const box = bg.getBoundingClientRect();
        const proj = document.getElementById('projects');

        let projMid = pageH * 0.62;

        if (proj) {
            const r = proj.getBoundingClientRect();
            projMid = (r.top - box.top) + r.height / 2;
        }

        anchors = {};

        SEGS.forEach(([k]) => {
            const center = pos[k] + W / 2;

            anchors[k] = center < projMid
                ? { mode: 'top', off: pos[k] }
                : { mode: 'bottom', off: pageH - pos[k] };
        });

        bg.style.setProperty('--dw', W + 'px');
        bg.classList.toggle('narrow', W < vw - 2);

        baseVw = vw;

        apply();
    }

    function apply() {
        if (!anchors) return;

        const pageH = pageEl().offsetHeight;

        bg.style.height = pageH + 'px';

        SEGS.forEach(([k, el]) => {
            const a = anchors[k];

            el.style.top = (
                a.mode === 'top'
                    ? a.off
                    : pageH - a.off
            ) + 'px';
        });

        const box = bg.getBoundingClientRect();
        const holes = [];

        document.querySelectorAll(KANJI).forEach((el) => {
            const r = el.getBoundingClientRect();

            if (r.width < 8 || r.height < 8) return;

            const cx = r.left + r.width / 2 - box.left;
            const cy = r.top + r.height / 2 - box.top;
            const rx = Math.round(r.width * 0.68);
            const ry = Math.round(r.height * 0.68);

            holes.push(
                `radial-gradient(ellipse ${rx}px ${ry}px at ${Math.round(cx)}px ${Math.round(cy)}px, rgba(0,0,0,.06) 0%, rgba(0,0,0,.06) 55%, #000 100%)`
            );
        });

        const mask = holes.join(',');

        bg.style.webkitMaskImage = mask;
        bg.style.maskImage = mask;
        bg.style.webkitMaskComposite = holes.map(() => 'source-in').join(',');
        bg.style.maskComposite = holes.map(() => 'intersect').join(',');

        bg.classList.add('ready');
    }

    let raf = 0;
    let timer = 0;

    const applySoon = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(apply);
    };

    window.addEventListener('resize', () => {
        if (window.innerWidth !== baseVw) {
            clearTimeout(timer);
            timer = setTimeout(rebase, 150);
        } else {
            applySoon();
        }
    });

    if ('ResizeObserver' in window) {
        new ResizeObserver(applySoon).observe(pageEl());
    }

    window.addEventListener('load', rebase);

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(rebase);
    }

    setTimeout(rebase, 700);
    setTimeout(rebase, 2200);

    rebase();
})();