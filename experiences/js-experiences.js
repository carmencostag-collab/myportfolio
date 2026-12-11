const SALAS = [
    {
        id: 'store', nombre: 'Official Marvel store', logo: null,
        zona: [[190, 560], [300, 200], [495, 250], [560, 430], [553, 525], [430, 575]],
        punto: [357, 417], linea: [[140, 170], [140, 417], [357, 417]]
    },

    {
        id: 'meeting', nombre: 'Meeting room', logo: null,
        zona: [[583, 248], [690, 248], [688, 435], [557, 435]],
        punto: [633, 300], linea: [[633, 90], [633, 300]]
    },

    {
        id: 'antman', nombre: 'Ant-Man Mission', logo: '',
        zona: [[702, 244], [881, 244], [881, 435], [688, 435]],
        punto: [780, 385], linea: [[780, 180], [780, 385]]
    },

    {
        id: 'shield', nombre: 'S.H.I.E.L.D. Mission', logo: '',
        zona: [[1095, 271], [1238, 271], [1250, 434], [1101, 434]],
        punto: [1165, 372], linea: [[1165, 90], [1165, 372]]
    },

    {
        id: 'wakanda', nombre: 'Wakanda Lab Kids', logo: '',
        zona: [[1226, 274], [1422, 280], [1422, 428], [1238, 428]],
        punto: [1320, 385], linea: [[1320, 180], [1320, 385]]
    },

    {
        id: 'spidermission', nombre: 'Spider-Man Mission', logo: '',
        zona: [[443, 533], [553, 533], [657, 520], [657, 744], [405, 744]],
        punto: [488, 660], linea: [[240, 925], [240, 660], [488, 660]]
    },

    {
        id: 'ironman', nombre: 'Iron Man Mission', logo: '',
        zona: [[661, 488], [875, 488], [875, 744], [649, 744]],
        punto: [752, 640], linea: [[752, 850], [752, 640]]
    },

    {
        id: 'thor', nombre: 'Thor VR', logo: '',
        zona: [[875, 512], [1137, 530], [1160, 744], [875, 744]],
        punto: [1000, 643], linea: [[1000, 925], [1000, 643]]
    },

    {
        id: 'spiderkids', nombre: 'Spider-Man Kids', logo: '',
        zona: [[1143, 488], [1416, 488], [1464, 744], [1172, 744]],
        punto: [1270, 640], linea: [[1270, 850], [1270, 640]]
    },
];

/* ---------- Construcción ---------- */
const W = 1700, H = 1000, NS = 'http://www.w3.org/2000/svg';
const mapa = document.getElementById('mapa');
const lista = document.getElementById('lista');
if (location.search.includes('debug')) mapa.classList.add('debug');

const svg = document.createElementNS(NS, 'svg');
svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
svg.setAttribute('aria-hidden', 'true');
mapa.appendChild(svg);

const el = {};   // elementos por sala

function crearLogo(sala, clase = '') {
    if (sala.logo === null) return '';
    const img = sala.logo ? `<img src="${sala.logo}" alt="">` : '';
    return `<span class="logo ${sala.logo ? 'con-imagen' : ''} ${clase}">${img}</span>`;
}

SALAS.forEach(s => {
    const poly = document.createElementNS(NS, 'polygon');
    poly.setAttribute('class', 'zona');
    poly.setAttribute('points', s.zona.map(p => p.join(',')).join(' '));
    svg.appendChild(poly);

    const lin = document.createElementNS(NS, 'polyline');
    lin.setAttribute('class', 'linea');
    lin.setAttribute('points', s.linea.map(p => p.join(',')).join(' '));

    const pt = document.createElementNS(NS, 'rect');
    pt.setAttribute('class', 'punto');
    pt.setAttribute('x', s.punto[0]); pt.setAttribute('y', s.punto[1]);

    const et = document.createElement('div');
    et.className = 'etiqueta etiqueta--' + s.id;
    et.innerHTML = `${crearLogo(s)}<button type="button" class="pastilla">${s.nombre}</button>`;

    const li = document.createElement('li');
    li.innerHTML = `<button type="button" class="pastilla">${s.nombre}</button>`;
    lista.appendChild(li);

    el[s.id] = { poly, et, lin, pt, mov: li.firstChild };
});

// Líneas y puntos por encima de las zonas
SALAS.forEach(s => { svg.appendChild(el[s.id].lin); svg.appendChild(el[s.id].pt); });
SALAS.forEach(s => mapa.appendChild(el[s.id].et));

/* ---------- Interacción ---------- */
let activa = null;

function resaltar(id, on) {
    el[id].poly.classList.toggle('hover', on);
    el[id].et.classList.toggle('hover', on);
    el[id].mov.classList.toggle('hover', on);
}

function abrir(s) {
    if (activa) {
        el[activa].poly.classList.remove('activa');
        el[activa].et.classList.remove('activa');
        el[activa].mov.classList.remove('activa');
    }
    activa = s.id;
    el[s.id].poly.classList.add('activa');
    el[s.id].et.classList.add('activa');
    el[s.id].mov.classList.add('activa');
}

SALAS.forEach(s => {
    const e = el[s.id];
    [e.poly, e.et].forEach(n => {
        n.addEventListener('mouseenter', () => resaltar(s.id, true));
        n.addEventListener('mouseleave', () => resaltar(s.id, false));
    });
    e.poly.addEventListener('click', () => abrir(s));
    e.et.querySelector('.pastilla').addEventListener('click', () => abrir(s));
    e.et.querySelector('.pastilla').addEventListener('focus', () => resaltar(s.id, true));
    e.et.querySelector('.pastilla').addEventListener('blur', () => resaltar(s.id, false));
    e.mov.addEventListener('click', () => abrir(s));
    e.mov.addEventListener('mouseenter', () => resaltar(s.id, true));
    e.mov.addEventListener('mouseleave', () => resaltar(s.id, false));
});

const flyer = document.querySelector('.flyer');
const inner = flyer.querySelector('.flyer__inner');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

flyer.addEventListener('click', () => {
    if (flyer.classList.contains('is-animating')) return;

    const flipped = flyer.classList.toggle('is-flipped');
    flyer.setAttribute('aria-pressed', flipped);

    if (!reduceMotion.matches) {
        flyer.classList.add('is-animating');
    }
});

inner.addEventListener('animationend', () => {
    flyer.classList.remove('is-animating');
});

const buttons = [...document.querySelectorAll('.xp-nav__btn')];

function setOpen(button, open) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;

    panel.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', open);
}

buttons.forEach((button) => {
    button.addEventListener('click', () => {
        const wasOpen = button.getAttribute('aria-expanded') === 'true';

        buttons.forEach((other) => setOpen(other, false));

        if (!wasOpen) setOpen(button, true);
    });
});


const carousels = [...document.querySelectorAll('.carousel')];
let activeCarousel = null; // el último con el que se ha interactuado (para el teclado)

function initCarousel(carousel) {
    const stage = carousel.querySelector('.carousel__stage');
    const slides = [...carousel.querySelectorAll('.slide')];
    const counter = carousel.querySelector('.carousel__count');
    const total = slides.length;

    let current = 0;
    let swiped = false;
    let startX = null;
    let visible = false; // true cuando el carrusel está en pantalla (panel abierto)

    // Carga la imagen real solo cuando hace falta
    function loadSlide(slide) {
        const img = slide.querySelector('img');
        if (img && img.dataset.src) {
            img.src = img.dataset.src;
            delete img.dataset.src;
        }
    }

    function render() {
        slides.forEach((slide, i) => {
            const diff = (i - current + total) % total;
            let pos = 'hidden';

            if (diff === 0) pos = '0';
            else if (diff === 1) pos = '1';
            else if (diff === total - 1) pos = '-1';

            slide.dataset.pos = pos;
            slide.setAttribute('aria-hidden', pos !== '0');

            // Solo la central y las dos laterales
            if (visible && pos !== 'hidden') loadSlide(slide);
        });

        counter.textContent = `${current + 1} / ${total}`;
    }

    function go(index) {
        current = (index + total) % total;
        render();
    }

    carousel.querySelector('.carousel__btn--prev').addEventListener('click', () => go(current - 1));
    carousel.querySelector('.carousel__btn--next').addEventListener('click', () => go(current + 1));

    // Click en una foto lateral para traerla al centro
    stage.addEventListener('click', (event) => {
        if (swiped) {
            swiped = false;
            return;
        }

        const slide = event.target.closest('.slide');
        if (!slide) return;

        if (slide.dataset.pos === '1') go(current + 1);
        if (slide.dataset.pos === '-1') go(current - 1);
    });

    // Deslizar con el dedo o el ratón
    stage.addEventListener('pointerdown', (event) => {
        startX = event.clientX;
    });

    stage.addEventListener('pointerup', (event) => {
        if (startX === null) return;

        const dx = event.clientX - startX;
        startX = null;

        if (Math.abs(dx) > 50) {
            swiped = true;
            go(current + (dx < 0 ? 1 : -1));
        }
    });

    stage.addEventListener('dragstart', (event) => event.preventDefault());

    // Teclado: lo controla el carrusel sobre el que está el ratón o el último usado
    ['pointerenter', 'focusin', 'pointerdown'].forEach((type) => {
        carousel.addEventListener(type, () => {
            activeCarousel = carousel;
        });
    });

    carousel.go = go;
    carousel.getCurrent = () => current;

    // Empieza a cargar imágenes solo cuando el carrusel se hace visible
    new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !visible) {
            visible = true;
            render();
        }
    }, { rootMargin: '200px' }).observe(carousel);

    render();
}

carousels.forEach(initCarousel);

document.addEventListener('keydown', (event) => {
    const carousel = activeCarousel || carousels[0];
    if (!carousel) return;

    if (event.key === 'ArrowLeft') carousel.go(carousel.getCurrent() - 1);
    if (event.key === 'ArrowRight') carousel.go(carousel.getCurrent() + 1);
});