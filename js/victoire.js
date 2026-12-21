// ==========================================
// KAGEBID - ÉCRAN DE VICTOIRE
// ==========================================

(() => {

    const screen = document.getElementById("reveal");

    const name = screen?.querySelector("#winnerName");

    const count = screen?.querySelector("#remainingSlots");

    if (
        !name ||
        !count ||
        screen.classList.contains("kv-win")
    ) return;

    const bg = new URL(
        "../images/victoire.webp",
        document.currentScript.src || document.baseURI
    );

    const style = document.createElement("style");

    style.textContent = `

    /* ===================================== */
    /* ÉCRAN PRINCIPAL                       */
    /* ===================================== */

    .app #reveal.kv-win {

        --title: Bangers, Impact,
                 "Barlow Condensed", sans-serif;

        isolation: isolate;
        container-type: inline-size;
        box-sizing: border-box;

        overflow-x: hidden;
        overflow-y: auto;

        width: 100%;
        max-width: 100%;

        height: 100dvh;
        min-height: 0;

        padding:
            max(10px, env(safe-area-inset-top))
            4.5%
            max(12px, env(safe-area-inset-bottom));

        gap: clamp(6px, 1.25dvh, 14px);

        background:
            linear-gradient(
                #060b20a1,
                #10082029 40%,
                #080d21ba 87%,
                #070d22
            ),
            url("${bg.href}") center / cover no-repeat,
            #090f24;
    }

    /* ===================================== */
    /* TITRE ACQUISITION                     */
    /* ===================================== */

    #reveal.kv-win .banner {

        background: none;
        box-shadow: none;
        border: 0;

        padding: 0;
        margin: 0;

        transform: none;

        display: flex;
        justify-content: center;
        align-items: center;

        gap: 10px;
        width: 100%;
    }

    #reveal.kv-win .headband {
        display: none;
    }

    #reveal.kv-win .banner::before,
    #reveal.kv-win .banner::after {

        content: "";

        height: 2px;
        width: 17%;

        background: linear-gradient(
            90deg,
            transparent,
            #ffce6c
        );
    }

    #reveal.kv-win .banner::after {
        transform: scaleX(-1);
    }

    #reveal.kv-win .banner h2 {

        font: 800
            clamp(15px, min(5.6cqw, 2.8dvh), 24px)
            / 1.1 "Barlow Condensed", sans-serif;

        color: #fff2cf;

        text-shadow: 0 2px 4px #000;

        letter-spacing: .15em;
        text-transform: uppercase;
    }

    /* ===================================== */
    /* NOM DU GAGNANT                        */
    /* ===================================== */

    #reveal.kv-win #winnerName {

        display: grid;
        justify-items: center;

        gap: .35dvh;

        transform: none;
        background: none;
        box-shadow: none;

        padding: 0;

        max-width: 100%;
        width: 100%;

        color: #ffdb81;

        font: 400 min(8cqw, 4.5dvh)
              / 1.08 var(--title);

        text-transform: uppercase;
    }

    #reveal.kv-win #winnerName b {

        font: 400 min(17cqw, 8.8dvh)
              / 1.06 var(--title);

        letter-spacing: .035em;

        max-width: 100%;

        padding: 0 .13em .04em;

        overflow-wrap: anywhere;

        background: linear-gradient(
            #fff5ac,
            #ffcd47 45%,
            #ff870c 93%
        );

        background-clip: text;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;

        filter:
            drop-shadow(0 2px #a13907)
            drop-shadow(2px 3px #100c1b);

        transform: rotate(-3deg);
    }

    /* Adaptation aux prénoms longs */

    #reveal.kv-win #winnerName b.long {

        font-size: min(10cqw, 5.7dvh);
    }

    /* ===================================== */
    /* REMPORTE LE NINJA                     */
    /* ===================================== */

    #reveal.kv-win #winnerName span {

        font-size: clamp(
            16px,
            min(6cqw, 3.3dvh),
            27px
        );

        letter-spacing: .045em;

        background: linear-gradient(
            95deg,
            #ce8c4d,
            #fff2c6 24%,
            #ffe6b7 80%,
            #d49856
        );

        color: #27121c;

        padding: .21em 1.2em;

        transform: rotate(-1.7deg);

        clip-path: polygon(
            0 5%,
            100% 0,
            96% 48%,
            100% 95%,
            0 100%,
            4% 55%
        );
    }

    /* ===================================== */
    /* CONTENEUR DU PERSONNAGE               */
    /* ===================================== */

    #reveal.kv-win #revealedCard {

        display: flex;

        position: relative;
        isolation: isolate;

        align-items: center;
        justify-content: center;

        container-type: size;

        width: 100%;
        max-width: 100%;

        flex: 1 0 90px;
        min-height: 90px;

        overflow: clip;
        overflow-clip-margin: 12px;
    }

    /* Rayons de lumière */

    #reveal.kv-win #revealedCard::before {

        content: "";

        position: absolute;
        inset: -4%;

        pointer-events: none;

        background: repeating-conic-gradient(
            from 15deg,
            #ffc65354 0deg,
            transparent 4deg 13deg
        );

        mask-image: radial-gradient(
            ellipse,
            #000 25%,
            transparent 72%
        );
    }

    /* ===================================== */
    /* CARTE DU PERSONNAGE                   */
    /* ===================================== */

    #reveal.kv-win #revealedCard .card {

        position: relative;

        display: block;
        box-sizing: border-box;

        flex: none;

        aspect-ratio: 1 / 1;

        height: min(96cqh, 98cqw);
        width: min(96cqh, 98cqw);

        padding: 0;
        margin: 0;

        overflow: hidden;

        border-radius: 15px;
        border: 2px solid #ffe598;

        box-shadow:
            0 0 0 2px #a85a16,
            0 0 0 3px #ffcc58,
            0 0 20px #ffb02e96,
            0 9px 22px #0008;
    }

    /* Image entièrement remplie */

    #reveal.kv-win #revealedCard .card img {

        display: block;

        width: 100%;
        height: 100%;

        object-fit: cover;
        object-position: center;
    }

    /* Suppression du nom du ninja */

    #reveal.kv-win #revealedCard .card-name {

        display: none;
    }

    /* Ombre intérieure */

    #reveal.kv-win #revealedCard .card::after {

        content: "";

        position: absolute;
        inset: 0;

        pointer-events: none;

        box-shadow: inset 0 0 16px #38160047;
    }

    /* ===================================== */
    /* PANNEAU DES INFORMATIONS              */
    /* ===================================== */

    #reveal.kv-win .parchment {

        display: grid;

        grid-template-columns:
            minmax(0, 1fr)
            minmax(0, 1fr);

        width: 100%;
        max-width: 100%;

        box-sizing: border-box;

        padding: clamp(8px, 1.5dvh, 15px) 3%;

        border-radius: 13px;
        border: 1px solid #ffd47a;

        background: radial-gradient(
            ellipse at top,
            #34456bfa,
            #080f25fa 82%
        );

        color: #fff2d4;

        box-shadow:
            0 5px 16px #0008,
            inset 0 0 0 3px #080c21,
            inset 0 0 0 4px #f4be4d55;

        gap: clamp(5px, 1dvh, 10px) 0;
    }

    #reveal.kv-win .parchment::before,
    #reveal.kv-win .parchment::after {

        display: none;
    }

    /* ===================================== */
    /* PRIX PAYÉ                             */
    /* ===================================== */

    #reveal.kv-win #purchasePrice {

        grid-column: 1 / -1;

        color: #ffda7c;

        text-shadow: 1px 2px #191221;

        letter-spacing: .04em;

        font: 400
            clamp(20px, 3.55dvh, 33px)
            / 1.1 var(--title);

        padding-bottom: .6dvh;

        border-bottom: 1px solid #ffda7c59;
    }

    /* ===================================== */
    /* BUDGET ET NOMBRE DE NINJAS            */
    /* ===================================== */

    #reveal.kv-win .parchment p {

        font: 700
            clamp(15px, min(4.8cqw, 2.6dvh), 22px)
            / 1.1 "Barlow Condensed", sans-serif;

        color: #fff2d7;

        margin: 0;
    }

    #reveal.kv-win #remainingBudget {

        border-right: 1px solid #fed38666;

        padding: 0 4px;
    }

    /* ===================================== */
    /* BARRE DE PROGRESSION                  */
    /* ===================================== */

    #reveal.kv-win .kv-meter {

        display: flex;

        gap: 4px;

        margin: 5px auto 0;

        width: 75%;
    }

    #reveal.kv-win .kv-meter i {

        height: 5px;

        flex: 1;

        background: #53607a;

        border-radius: 3px;
    }

    #reveal.kv-win .kv-meter i.on {

        background: linear-gradient(
            90deg,
            #ff9b16,
            #ffe793
        );

        box-shadow: 0 0 5px #ffab3355;
    }

    /* ===================================== */
    /* ÉVÉNEMENTS ET EFFETS                  */
    /* ===================================== */

    #reveal.kv-win #eventMessage:not(:empty) {

        grid-column: 1 / -1;

        color: #ffe5ac;

        font-size: clamp(14px, 2.2dvh, 19px);

        line-height: 1.15;

        overflow-wrap: anywhere;
    }

    /* ===================================== */
    /* BOUTON CONTINUER                      */
    /* ===================================== */

    #reveal.kv-win #nextButton {

        display: flex;
        align-items: center;
        justify-content: center;

        width: 96%;
        max-width: 96%;

        box-sizing: border-box;

        margin: 0;

        min-height: 45px;

        position: relative;

        overflow: hidden;

        transform: none;

        border-block: 2px solid #ffe195;

        padding: .35em 7%;

        font: 400
            clamp(22px, 4dvh, 36px)
            / 1.1 var(--title);

        color: #fff4d6;

        text-align: center;

        text-shadow:
            1px 2px #40111a,
            -1px -1px #221815;

        letter-spacing: .04em;

        background: linear-gradient(
            110deg,
            #ffbc15,
            #ff7705 65%,
            #ec4300
        );

        box-shadow:
            inset 0 3px 5px #fff8,
            inset 0 -4px #b43909;

        clip-path: polygon(
            0 50%,
            6% 0,
            94% 0,
            100% 50%,
            94% 100%,
            6% 100%
        );

        cursor: pointer;

        transition: transform .15s ease;
    }

    /* Suppression des chevrons */

    #reveal.kv-win #nextButton::after {

        content: none !important;

        display: none !important;
    }

    #reveal.kv-win #nextButton:active {

        transform: scale(.97);
    }

    #reveal.kv-win #nextButton:focus-visible {

        outline: 2px solid white;

        outline-offset: -5px;
    }

    /* ===================================== */
    /* ANIMATIONS                            */
    /* ===================================== */

    @media (prefers-reduced-motion: no-preference) {

        #reveal.kv-win.active #winnerName b {

            animation: kvWinTitle .44s ease-out;
        }

        #reveal.kv-win.active #revealedCard .card {

            animation:
                kvWinCard .56s
                cubic-bezier(.16, .8, .3, 1)
                both;
        }

        /* Reflet lumineux */

        #reveal.kv-win.active #revealedCard .card::before,
        #reveal.kv-win #nextButton::before {

            content: "";

            position: absolute;
            inset: 0;

            z-index: 2;

            pointer-events: none;

            background: linear-gradient(
                110deg,
                transparent 38%,
                #fff8 50%,
                transparent 62%
            );

            animation: kvWinGlint .82s .36s both;
        }

        #reveal.kv-win #nextButton::before {

            animation: kvWinGlint 1.1s .9s both;
        }

        /* Apparition du panneau */

        #reveal.kv-win.active .parchment {

            animation: kvWinUp .4s .16s both;
        }

        /* Progression de l'équipe */

        #reveal.kv-win .kv-meter i.on {

            animation: kvWinFill .35s ease-out both;

            transform-origin: left;
        }

        /* Particules dorées */

        #reveal.kv-win .kv-gold {

            position: absolute;

            z-index: 3;

            pointer-events: none;

            top: 50%;
            left: 50%;

            width: 5px;
            height: 10px;

            background: linear-gradient(
                #fff8bb,
                #ff970e
            );

            border-radius: 60% 0;

            animation: kvWinBurst 1.1s ease-out both;
        }
    }

    /* Animation du prénom */

    @keyframes kvWinTitle {

        from {
            transform: scale(1.3) rotate(-7deg);
            opacity: 0;
        }
    }

    /* Animation de la carte */

    @keyframes kvWinCard {

        from {
            transform:
                translateY(14px)
                scale(.84)
                rotate(-4deg);

            opacity: .2;
        }

        to {
            transform: none;
            opacity: 1;
        }
    }

    /* Animation du panneau */

    @keyframes kvWinUp {

        from {
            transform: translateY(8px);
            opacity: 0;
        }

        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    /* Animation de la progression */

    @keyframes kvWinFill {

        from {
            transform: scaleX(0);
        }

        to {
            transform: scaleX(1);
        }
    }

    /* Reflet lumineux */

    @keyframes kvWinGlint {

        from {
            transform: translateX(-115%);
        }

        to {
            transform: translateX(115%);
        }
    }

    /* Explosion de particules dorées */

    @keyframes kvWinBurst {

        0% {
            transform:
                rotate(var(--dir))
                translateY(25cqh);

            opacity: 0;
        }

        28% {
            opacity: 1;
        }

        100% {
            opacity: 0;

            transform:
                rotate(var(--dir))
                translateY(min(68cqw, 67cqh))
                rotate(240deg);
        }
    }

    /* ===================================== */
    /* PETITS ÉCRANS                         */
    /* ===================================== */

    @media (max-height: 650px) {

        .app #reveal.kv-win {

            gap: 5px;

            padding-top: max(
                6px,
                env(safe-area-inset-top)
            );

            padding-bottom: max(
                7px,
                env(safe-area-inset-bottom)
            );
        }

        #reveal.kv-win .parchment {

            padding: 7px 3%;
        }

        #reveal.kv-win #winnerName b {

            font-size: min(14cqw, 7dvh);
        }

        #reveal.kv-win #winnerName b.long {

            font-size: min(9cqw, 5dvh);
        }

        #reveal.kv-win #nextButton {

            min-height: 42px;
        }
    }

    /* Réduction des animations */

    @media (prefers-reduced-motion: reduce) {

        #reveal.kv-win,
        #reveal.kv-win * {

            animation: none !important;
            transition: none !important;
        }
    }

    `;

    // ==========================================
    // AJOUT DU STYLE
    // ==========================================

    document.head.append(style);

    screen.classList.add("kv-win");

    const area = screen.querySelector("#revealedCard");

    // ==========================================
    // MISE À JOUR DE L'ÉCRAN
    // ==========================================

    function update() {

        if (!screen.classList.contains("active")) {
            return;
        }

        // ======================================
        // AFFICHAGE DU GAGNANT
        // ======================================

        const match = name.textContent.match(
            /^(.+?)( remporte le ninja\s*!)$/i
        );

        if (match && !name.querySelector("b")) {

            const playerName =
                document.createElement("b");

            const message =
                document.createElement("span");

            playerName.textContent = match[1];

            message.textContent = match[2];

            // Réduction si le prénom est long

            if (match[1].length > 8) {

                playerName.className = "long";
            }

            name.replaceChildren(
                playerName,
                message
            );
        }

        // ======================================
        // BARRE DE PROGRESSION DE L'ÉQUIPE
        // ======================================

        const progress = count.textContent.match(
            /(\d+)\s*\/\s*(\d+)/
        );

        if (
            progress &&
            !count.querySelector(".kv-meter")
        ) {

            const meter =
                document.createElement("span");

            meter.className = "kv-meter";

            meter.setAttribute(
                "aria-hidden",
                "true"
            );

            const current = Number(progress[1]);
            const maximum = Number(progress[2]);

            for (
                let i = 0;
                i < Math.min(12, maximum);
                i++
            ) {

                const bar =
                    document.createElement("i");

                if (i < current) {

                    bar.className = "on";
                }

                bar.style.animationDelay =
                    (.38 + i * .09) + "s";

                meter.append(bar);
            }

            count.append(meter);
        }

        // ======================================
        // PARTICULES DORÉES
        // ======================================

        if (
            area &&
            !area.querySelector(".kv-gold") &&
            !window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {

            for (let i = 0; i < 24; i++) {

                const spark =
                    document.createElement("i");

                spark.className = "kv-gold";

                spark.setAttribute(
                    "aria-hidden",
                    "true"
                );

                spark.style.setProperty(
                    "--dir",
                    i * 137.5 + "deg"
                );

                spark.style.animationDelay =
                    (.17 + i % 5 * .05) + "s";

                area.append(spark);
            }
        }
    }

    // ==========================================
    // DÉTECTION DES CHANGEMENTS
    // ==========================================

    const observer = new MutationObserver(update);

    observer.observe(screen, {

        attributes: true,

        attributeFilter: ["class"]
    });

    observer.observe(name, {

        childList: true
    });

    observer.observe(count, {

        childList: true
    });

    // Initialisation

    update();

})();