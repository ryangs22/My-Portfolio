
// Posiciona os pedaços do dragão e abre espaços em volta dos kanjis gigantes.

(() => {
    const bg = document.getElementById('dragon-bg');

    if (!bg) return;

    const NATIVE = 1254; // Lado da imagem original
    const q = (k) => bg.querySelector(`[data-seg="${k}"]`);

    const head = q('head');
    const a = q('a');
    const b = q('b');
    const tail = q('tail');

    const KANJI = '.profile-watermark, .profile-kanji-rail';

    function layout() {
        const vw = window.innerWidth;
        const page = document.querySelector('.portfolio') || document.body;
        const pageH = page.offsetHeight; // Altura real do conteúdo da página

        bg.style.height = pageH + 'px';

        // Tamanho de cada pedaço:
        let W = Math.max(vw, 1000);

        if (vw < 1100) {
            W = Math.max(
                vw,
                Math.min(1400, Math.max(1000, pageH * 0.375 * 0.55))
            );
        }

        const s = W / NATIVE;

        // Cada pedaço aparece UMA vez; o espaço entre eles se ajusta à altura da página.
        let pos;

        if (vw >= 600 && vw < 1100) {
            // Tablet / laptop pequeno:
            // O espaço extra da página vai para os intervalos seguintes.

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
                Math.max(0.5, (pageH - W) / (2090 * s))
            );

            pos = {
                head: 0,
                a: 800 * s * f,
                b: 1440 * s * f,
                tail: 2090 * s * f
            };
        }

        [[head, 'head'], [a, 'a'], [b, 'b'], [tail, 'tail']].forEach(([el, k]) => {
            el.style.top = pos[k] + 'px';
        });

        bg.style.setProperty('--dw', W + 'px');

        const box = bg.getBoundingClientRect();
        const holes = [];

        document.querySelectorAll(KANJI).forEach((el) => {
            const r = el.getBoundingClientRect();

            if (r.width < 8 || r.height < 8) return; // Escondido (rail some abaixo de 1250px)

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

    let timer;

    const schedule = () => {
        clearTimeout(timer);
        timer = setTimeout(layout, 120);
    };

    window.addEventListener('load', layout);
    window.addEventListener('resize', schedule);

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(layout); // Kanjis só têm tamanho final depois da fonte
    }

    if ('ResizeObserver' in window) {
        new ResizeObserver(schedule).observe(document.body);
    }

    layout();
})();