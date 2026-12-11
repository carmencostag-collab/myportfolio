(() => {
    const anillo = document.querySelector(".merch__anillo");
    if (!anillo) return;

    const items = [...anillo.children];
    const total = items.length;
    const paso = 360 / total;
    let actual = 0;
    let auto;

    function render() {
        anillo.style.setProperty("--giro", `${-actual * paso}deg`);

        items.forEach((item, i) => {
            const d = Math.abs(((i - actual) % total + total) % total);
            item.style.setProperty("--dist", Math.min(d, total - d));
        });
    }

    function ir(n) {
        actual += n;
        render();
    }

    function iniciarAuto() {
        detenerAuto();
        auto = setInterval(() => ir(1), 3000);
    }

    function detenerAuto() {
        clearInterval(auto);
    }

    document.querySelector(".merch__btn--next").addEventListener("click", () => ir(1));
    document.querySelector(".merch__btn--prev").addEventListener("click", () => ir(-1));

    items.forEach((item, i) => {
        item.addEventListener("click", () => {
            let d = ((i - actual) % total + total) % total;
            if (d > total / 2) d -= total;
            ir(d);
        });
    });

    const merch = document.querySelector(".merch");
    merch.addEventListener("mouseenter", detenerAuto);
    merch.addEventListener("mouseleave", iniciarAuto);

    render();
    iniciarAuto();
})();