(() => {
    function extractLinkMeta(anchorEl) {
        return {
            href: anchorEl.getAttribute("href"),
            target: anchorEl.getAttribute("target"),
            rel: anchorEl.getAttribute("rel"),
            className: anchorEl.className || "",
            styleText: anchorEl.getAttribute("style") || "",
        };
    }

    function isSameLink(a, b) {
        if (a === b) return true;
        if (!a || !b) return false;
        return (
            a.href === b.href &&
            a.target === b.target &&
            a.rel === b.rel &&
            a.className === b.className &&
            a.styleText === b.styleText
        );
    }

    function applyLinkMeta(anchorEl, meta) {
        if (meta.href !== null) anchorEl.setAttribute("href", meta.href);
        if (meta.target !== null) anchorEl.setAttribute("target", meta.target);
        if (meta.rel !== null) anchorEl.setAttribute("rel", meta.rel);
        if (meta.className) anchorEl.className = meta.className;
        if (meta.styleText) anchorEl.setAttribute("style", meta.styleText);
    }

    function collectTokens(node, state, tokens) {
        if (node.nodeType === Node.TEXT_NODE) {
            const cleanText = node.textContent.replace(/\s+/g, " ");
            for (const char of cleanText) {
                tokens.push({
                    type: "char",
                    value: char,
                    bold: state.bold,
                    link: state.link,
                });
            }
            return;
        }

        if (node.nodeType !== Node.ELEMENT_NODE) return;

        if (node.tagName === "BR") {
            tokens.push({ type: "br", bold: false, link: null });
            return;
        }

        const nextState = {
            bold: state.bold || node.tagName === "B" || node.tagName === "STRONG",
            link: node.tagName === "A" ? extractLinkMeta(node) : state.link,
        };

        for (const child of node.childNodes) {
            collectTokens(child, nextState, tokens);
        }
    }

    function extractTokens(element) {
        const rawTokens = [];
        for (const child of element.childNodes) {
            collectTokens(child, { bold: false, link: null }, rawTokens);
        }

        // Limpiar espacios sobrantes justo antes o después de un <br>
        const normalized = [];
        for (let i = 0; i < rawTokens.length; i++) {
            const current = rawTokens[i];
            const prev = normalized[normalized.length - 1];
            const next = rawTokens[i + 1];

            if (
                current.type === "char" &&
                current.value === " " &&
                ((prev && prev.type === "br") || (next && next.type === "br"))
            ) {
                continue;
            }

            normalized.push(current);
        }

        return normalized;
    }

    function renderTokens(container, tokens, count) {
        const fragment = document.createDocumentFragment();
        let buffer = "";
        let bufferBold = false;
        let bufferLink = null;

        function flushBuffer() {
            if (buffer.length === 0) return;

            let contentNode = document.createTextNode(buffer);

            if (bufferBold) {
                const b = document.createElement("b");
                b.appendChild(contentNode);
                contentNode = b;
            }

            if (bufferLink) {
                const a = document.createElement("a");
                applyLinkMeta(a, bufferLink);
                a.appendChild(contentNode);
                contentNode = a;
            }

            fragment.appendChild(contentNode);
            buffer = "";
        }

        const limit = Math.min(count, tokens.length);
        for (let i = 0; i < limit; i++) {
            const token = tokens[i];

            if (token.type === "br") {
                flushBuffer();
                fragment.appendChild(document.createElement("br"));
                bufferBold = false;
                bufferLink = null;
                continue;
            }

            if (token.bold !== bufferBold || !isSameLink(token.link, bufferLink)) {
                flushBuffer();
                bufferBold = token.bold;
                bufferLink = token.link;
            }

            buffer += token.value;
        }

        flushBuffer();
        container.replaceChildren(fragment);
    }

    const elements = Array.from(document.querySelectorAll(".reveal-text")).map(
        (el) => {
            const tokens = extractTokens(el);
            el.textContent = "";

            const textSpan = document.createElement("span");
            const cursor = document.createElement("span");
            cursor.className = "reveal-cursor";
            cursor.setAttribute("aria-hidden", "true");

            el.appendChild(textSpan);
            el.appendChild(cursor);

            return {
                el,
                textSpan,
                tokens,
                maxProgress: 0,
                completed: false,
            };
        }
    );

    if (!elements.length) return;

    let ticking = false;

    function updateReveal() {
        ticking = false;
        const viewportHeight = window.innerHeight;
        const startTrigger = viewportHeight * 0.85;
        const endTrigger = viewportHeight * 0.35;

        for (const item of elements) {
            if (item.completed) continue;

            const rect = item.el.getBoundingClientRect();
            let progress = (startTrigger - rect.top) / (startTrigger - endTrigger);
            progress = Math.max(0, Math.min(1, progress));

            if (progress > item.maxProgress) {
                item.maxProgress = progress;
                const visibleCount = Math.floor(item.tokens.length * item.maxProgress);
                renderTokens(item.textSpan, item.tokens, visibleCount);

                if (item.maxProgress >= 1) {
                    renderTokens(item.textSpan, item.tokens, item.tokens.length);
                    item.completed = true;
                    item.el.classList.add("is-revealed");
                }
            }
        }
    }

    function onScrollOrResize() {
        if (!ticking) {
            window.requestAnimationFrame(updateReveal);
            ticking = true;
        }
    }

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    updateReveal();
})();

(() => {
    const carpetas = document.querySelectorAll("[data-carpeta]");

    carpetas.forEach((carpeta) => {
        const tituloBtn = carpeta.querySelector(".carpeta-cabecera");
        if (!tituloBtn) return;

        tituloBtn.addEventListener("click", () => {
            const estaAbierta = carpeta.classList.toggle("is-open");
            tituloBtn.setAttribute("aria-expanded", String(estaAbierta));
        });
    });
})();