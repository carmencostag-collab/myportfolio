/* Envío del formulario sin recargar la página (FormSubmit, endpoint AJAX).
   Si JavaScript no está disponible, el formulario se envía igualmente de forma normal. */
(() => {
    const form = document.querySelector('.formulario');
    if (!form) return;

    const estado = form.querySelector('.formulario__estado');
    const boton = form.querySelector('.formulario__boton');
    const endpoint = form.action.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/');

    function mostrar(tipo, texto) {
        estado.dataset.tipo = tipo;
        estado.textContent = texto;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        boton.disabled = true;
        mostrar('', 'Sending…');

        try {
            const respuesta = await fetch(endpoint, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: new FormData(form),
            });
            const datos = await respuesta.json();

            if (!respuesta.ok || String(datos.success) !== 'true') throw new Error(datos.message);

            form.reset();
            mostrar('ok', 'Thank you! Your message is on its way. I will reply as soon as I can.');
        } catch (error) {
            mostrar('error', 'Something went wrong and your message was not sent. Please try again in a moment.');
        } finally {
            boton.disabled = false;
        }
    });
})();
