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
}

function abrir(s) {
    if (activa) { el[activa].poly.classList.remove('activa'); el[activa].et.classList.remove('activa'); }
    activa = s.id;
    el[s.id].poly.classList.add('activa');
    el[s.id].et.classList.add('activa');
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
});
