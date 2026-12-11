/* Carrusel arrastrable: el dedo usa el scroll nativo; el ratón se maneja aquí. */
(() => {
    document.querySelectorAll('.carrusel').forEach((carrusel) => {
        const pista = carrusel.querySelector('.carrusel__pista');
        if (!pista) return;

        let pulsado = false;
        let arrastrando = false;
        let inicioX = 0;
        let inicioScroll = 0;

        // Oculta el aviso la primera vez que se mueve el carrusel
        const marcarUsado = () => carrusel.classList.add('carrusel--usado');
        pista.addEventListener('scroll', marcarUsado, { once: true, passive: true });

        // Evita que el navegador arrastre la imagen como archivo
        pista.addEventListener('dragstart', (event) => event.preventDefault());

        pista.addEventListener('pointerdown', (event) => {
            if (event.pointerType !== 'mouse' || event.button !== 0) return;

            pulsado = true;
            arrastrando = false;
            inicioX = event.clientX;
            inicioScroll = pista.scrollLeft;
            pista.setPointerCapture(event.pointerId);
        });

        pista.addEventListener('pointermove', (event) => {
            if (!pulsado) return;

            const dx = event.clientX - inicioX;

            // Pequeño margen para no confundir un click con un arrastre
            if (!arrastrando && Math.abs(dx) > 4) {
                arrastrando = true;
                pista.classList.add('is-dragging'); // desactiva el snap mientras se arrastra
            }

            if (arrastrando) pista.scrollLeft = inicioScroll - dx;
        });

        function soltar(event) {
            if (!pulsado) return;

            pulsado = false;
            arrastrando = false;
            if (pista.hasPointerCapture(event.pointerId)) pista.releasePointerCapture(event.pointerId);
            pista.classList.remove('is-dragging'); // vuelve el snap y encaja la slide
        }

        pista.addEventListener('pointerup', soltar);
        pista.addEventListener('pointercancel', soltar);
    });
})();
