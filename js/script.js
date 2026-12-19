// ==========================================
// CONSTANTES
// ==========================================

const INITIAL_BUDGET = 500;
const TEAM_SIZE = 5;

const RARITY_WEIGHTS = [40, 30, 18, 10, 2];

const RARITIES = [
    "Commun",
    "Rare",
    "Épique",
    "Légendaire",
    "Mythique"
];

const RARITY_COLORS = [
    "#eeeeee",
    "#48aaff",
    "#bd69ff",
    "#ffae32",
    "#ff4848"
];

const colors = [
    "red",
    "blue",
    "green",
    "purple"
];

// ==========================================
// VARIABLES GLOBALES
// ==========================================

let characters = [...defaultCharacters];

let players = [];
let deck = [];

let playerCount = 2;

let currentCharacter = null;

let starter = 0;
let currentPlayer = 0;

let highestBidder = null;
let currentBid = 0;

let round = 1;

let bonusEnabled = false;
let malusEnabled = false;

let winner = null;
let rival = null;

let currentEvent = null;
let forcedStarter = null;

let eventHistory = [];

let revealed = false;
let choosing = false;
let opening = false;

// Joueurs ayant abandonné la manche

const passed = new Set();

// ==========================================
// FONCTIONS UTILITAIRES
// ==========================================

const $ = id => document.getElementById(id);

function write(id, value) {
    $(id).textContent = value;
}

function randomElement(array) {
    return array[
        Math.floor(Math.random() * array.length)
        ];
}

function activeScreen(id) {
    return $(id).classList.contains("active");
}

function getPlayer() {
    return players[currentPlayer];
}

function remainingPlaces(player) {
    return TEAM_SIZE - player.team.length;
}

function availableMoney(player) {

    return Math.max(
        0,
        player.budget - remainingPlaces(player)
    );
}

function activePlayers() {

    return players.filter(player =>
        remainingPlaces(player) > 0
    );
}

// ==========================================
// NOMBRE DE JOUEURS
// ==========================================

function setCount(count) {

    if (![2, 3, 4].includes(count)) return;

    playerCount = count;

    document
        .querySelectorAll(".modes button")
        .forEach((button, index) => {

            button.setAttribute(
                "aria-pressed",
                String(index + 2 === count)
            );

        });

    for (let i = 1; i <= 4; i++) {

        const input = $("player" + i);

        input.parentElement.hidden = i > count;

        input.disabled = i > count;

        input.setAttribute(
            "aria-label",
            input.placeholder
        );
    }

    write("setupError", "");

    updateCharacterCount();
}

// ==========================================
// RECHERCHE DU JOUEUR SUIVANT
// ==========================================

function nextIndex(after, eligible) {

    for (
        let offset = 1;
        offset < players.length;
        offset++
    ) {

        const index =
            (after + offset) % players.length;

        if (
            remainingPlaces(players[index]) > 0 &&
            eligible(index)
        ) {
            return index;
        }
    }

    return null;
}

// ==========================================
// MESSAGE DE CONFIDENTIALITÉ
// ==========================================

function privacy(player) {

    const others = players
        .filter(p => p !== player)
        .map(p => p.name);

    if (others.length === 1) {

        return others[0] +
            ", détourne le regard !";
    }

    return "Les autres, détournez le regard !";
}

// ==========================================
// NAVIGATION
// ==========================================

function showScreen(screenId) {

    document
        .querySelectorAll(".screen")
        .forEach(screen => {

            screen.classList.remove("active");

        });

    $(screenId).classList.add("active");

    window.scrollTo(0, 0);
}

// ==========================================
// FEUILLES ANIMÉES
// ==========================================

function createLeaves() {

    $("leaves").replaceChildren();

    for (let i = 0; i < 15; i++) {

        const leaf =
            document.createElement("div");

        leaf.className = "leaf";

        leaf.style.left =
            Math.random() * 120 + "%";

        leaf.style.animationDuration =
            (5 + Math.random() * 8) + "s";

        leaf.style.animationDelay =
            (-Math.random() * 12) + "s";

        leaf.style.opacity =
            0.35 + Math.random() * 0.65;

        $("leaves").appendChild(leaf);
    }
}

createLeaves();

// ==========================================
// GESTION DES PERSONNAGES
// ==========================================

function updateCharacterCount() {

    write(
        "characterCount",
        characters.length +
        " cartes disponibles • " +
        playerCount * TEAM_SIZE +
        " minimum"
    );
}

function releaseImages() {

    characters.forEach(character => {

        if (character.image.startsWith("blob:")) {

            URL.revokeObjectURL(character.image);
        }
    });
}

// ==========================================
// IMPORTATION MANUELLE
// ==========================================

$("characterImport").addEventListener(
    "change",
    event => {

        const files = Array
            .from(event.target.files)
            .filter(file => [

                "image/png",
                "image/jpeg",
                "image/webp"

            ].includes(file.type));

        if (files.length === 0) return;

        releaseImages();

        characters = files.map(file => {

            return {

                name: file.name
                    .replace(/\.[^/.]+$/, "")
                    .replace(/[-_]/g, " "),

                image: URL.createObjectURL(file),

                color: "#26345b",

                symbol: "忍"
            };
        });

        updateCharacterCount();

        if (
            characters.length <
            TEAM_SIZE * playerCount
        ) {

            write(
                "setupError",
                "Importe au minimum " +
                TEAM_SIZE * playerCount +
                " personnages."
            );

        } else {

            write("setupError", "");
        }
    }
);

// ==========================================
// RÉINITIALISATION
// ==========================================

function resetCharacters() {

    releaseImages();

    characters = [...defaultCharacters];

    $("characterImport").value = "";

    write("setupError", "");

    updateCharacterCount();
}

setCount(2);

// ==========================================
// MÉLANGE DES CARTES
// ==========================================

function shuffle(array) {

    const result = [...array];

    for (
        let i = result.length - 1;
        i > 0;
        i--
    ) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [result[i], result[j]] =
            [result[j], result[i]];
    }

    return result;
}

// ==========================================
// CRÉATION D'UN JOUEUR
// ==========================================

function createPlayer(name) {

    return {

        name: name,

        budget: INITIAL_BUDGET,

        team: [],

        inventory: [],

        // BONUS

        shield: false,
        doubleBonus: false,
        discount: false,

        // MALUS

        curse: false,
        blind: 0,
        burn: 0,
        freeze: false,
        cap: false,
        genjutsu: false,

        // HISTORIQUE FINANCIER

        lastLoss: 0
    };
}

// ==========================================
// LANCEMENT DE LA PARTIE
// ==========================================

function startGame() {

    write("setupError", "");

    const names = Array.from(

        {length: playerCount},

        (_, index) =>
            $("player" + (index + 1))
                .value.trim()
    );

    // Vérification des prénoms

    if (names.some(name => !name)) {

        write(
            "setupError",
            "Indique le prénom de chaque joueur."
        );

        return;
    }

    // Vérification des doublons

    const uniqueNames = new Set(

        names.map(name =>
            name.normalize().toLowerCase()
        )
    );

    if (uniqueNames.size !== playerCount) {

        write(
            "setupError",
            "Les joueurs doivent avoir des noms différents."
        );

        return;
    }

    // Vérification du nombre de cartes

    const required = TEAM_SIZE * playerCount;

    if (characters.length < required) {

        write(
            "setupError",
            "Il faut au minimum " +
            required +
            " personnages."
        );

        return;
    }

    // Création des joueurs

    players = names.map(createPlayer);

    // Adaptation de l'affichage

    $("scoreboard").classList.toggle(
        "trio",
        playerCount === 3
    );

    $("finalTeams").classList.toggle(
        "trio",
        playerCount === 3
    );

    // Paramètres

    bonusEnabled = $("bonus").checked;
    malusEnabled = $("malus").checked;

    // Mélange des personnages

    deck = shuffle(characters);

    // Premier joueur aléatoire

    starter = Math.floor(
        Math.random() * players.length
    );

    // Réinitialisation

    round = 1;

    currentEvent = null;
    forcedStarter = null;

    winner = null;
    rival = null;

    revealed = false;
    opening = false;
    choosing = false;

    eventHistory = [];

    passed.clear();

    $("finalTeams").replaceChildren();
    $("eventHistory").replaceChildren();

    $("eventHistoryPanel").hidden = true;

    prepareRound();
}

// ==========================================
// PRÉPARATION D'UNE MANCHE
// ==========================================

function prepareRound() {

    if (
        deck.length === 0 ||
        activePlayers().length <= 1
    ) {

        finishGame();

        return;
    }

    passed.clear();

    currentCharacter = deck.pop();

    currentPlayer = starter;

    currentBid = 0;

    highestBidder = null;

    revealed = false;

    showTransition();
}

// ==========================================
// TRANSITION ENTRE LES JOUEURS
// ==========================================

function showTransition() {

    const player = getPlayer();

    // Nettoyer les anciennes cartes

    $("cardContainer").replaceChildren();

    $("revealedCard").replaceChildren();

    // Numéro de la manche

    write(
        "roundNumber",
        "Manche " + round
    );

    // Prénom du joueur actif

    write(
        "transitionTitle",
        player.name
    );

    // Message pour les autres joueurs

    write(
        "transitionMessage",
        privacy(player)
    );

    // Bouton de continuation

    write(
        "continueButton",
        currentBid === 0
            ? "Voir le ninja"
            : "Voir l'enchère"
    );

    // Afficher la transition

    showScreen("transition");

    // Adapter la taille du prénom

    const title = $("transitionTitle");

    title.style.fontSize = "";

    let size = parseFloat(
        window.getComputedStyle(title).fontSize
    );

    title.style.whiteSpace = "nowrap";

    while (
        title.scrollWidth > title.clientWidth &&
        size > 18
        ) {

        size -= 2;

        title.style.fontSize = size + "px";
    }

    title.style.whiteSpace = "normal";
}

// ==========================================
// CRÉATION D'UNE IMAGE
// ==========================================

function createCharacterImage(character) {

    const image =
        document.createElement("img");

    image.alt = character.name;

    image.onerror = () => {

        const fallback =
            document.createElement("div");

        fallback.className =
            "character-fallback";

        fallback.style.background =
            `radial-gradient(
                circle,
                ${character.color || "#26345b"},
                #10162e
            )`;

        fallback.textContent =
            character.symbol || "忍";

        image.replaceWith(fallback);
    };

    image.src = character.image;

    return image;
}

// ==========================================
// AFFICHAGE DES CARTES
// ==========================================

function displayCard(
    containerId,
    hidden = false
) {

    const container = $(containerId);

    container.replaceChildren();

    const card =
        document.createElement("div");

    card.className = "card";

    // Carte cachée

    if (hidden) {

        card.classList.add("mystery");

        const question =
            document.createElement("span");

        question.textContent = "?";

        card.appendChild(question);

    } else {

        // Carte visible

        const image =
            createCharacterImage(currentCharacter);

        const name =
            document.createElement("div");

        name.className = "card-name";

        name.textContent = currentCharacter.name;

        card.append(image, name);
    }

    container.appendChild(card);
}

// ==========================================
// TABLEAU DES JOUEURS
// ==========================================

function updateScoreboard() {

    const scoreboard = $("scoreboard");

    scoreboard.replaceChildren();

    players.forEach((player, index) => {

        const score =
            document.createElement("div");

        score.className = "score";

        if (index === currentPlayer) {

            score.classList.add("current");
        }

        const name =
            document.createElement("strong");

        name.className = colors[index];

        name.textContent = player.name;

        const budget =
            document.createElement("b");

        budget.textContent =
            player.budget + " M";

        const count =
            document.createElement("small");

        count.textContent =
            player.team.length +
            " / " +
            TEAM_SIZE +
            " ninjas";

        // Équipe complète

        if (remainingPlaces(player) === 0) {

            score.classList.add("done");

            count.textContent =
                "Équipe complète";

        }

        // Joueur ayant passé

        else if (passed.has(index)) {

            score.classList.add("out");

            count.textContent += " • Passé";

        }

        // Meilleur enchérisseur

        else if (index === highestBidder) {

            count.textContent += " • En tête";
        }

        score.append(name, budget, count);

        scoreboard.appendChild(score);
    });
}

// ==========================================
// CALCUL DU PRIX
// ==========================================

function calculatePrice(player, amount) {

    if (amount === 1) return 1;

    let price = amount;

    if (player.discount) {
        price *= 0.5;
    }

    if (player.curse) {
        price *= 1.25;
    }

    return Math.ceil(price);
}

// ==========================================
// MISE MAXIMALE
// ==========================================

function maximumBid(player) {

    const limit = availableMoney(player) + 1;

    let factor = 1;

    if (player.discount) {
        factor *= 0.5;
    }

    if (player.curse) {
        factor *= 1.25;
    }

    let max = Math.max(
        1,
        Math.floor(limit / factor)
    );

    if (player.cap) {

        max = Math.min(max, 50);
    }

    return max;
}

// ==========================================
// VISIBILITÉ DU PERSONNAGE
// ==========================================

function isCardHidden() {

    const player = getPlayer();

    if (revealed) return false;

    return (
        currentPlayer !== starter ||
        player.blind > 0 ||
        player.genjutsu
    );
}

// ==========================================
// BONUS ET MALUS ACTIFS
// ==========================================

function getActiveEffects(player) {

    const effects = [];

    if (player.shield) {
        effects.push("🛡️ Susanoo");
    }

    if (player.doubleBonus) {
        effects.push("🦊 Kurama ×2");
    }

    if (player.discount) {
        effects.push("👑 Réduction de 50 %");
    }

    if (player.curse) {
        effects.push("🐍 Prix +25 %");
    }

    if (player.genjutsu) {
        effects.push("👁️ Genjutsu");
    }

    if (player.blind > 0) {

        effects.push(
            "🌑 Aveugle : " +
            player.blind +
            " manche(s)"
        );
    }

    if (player.burn > 0) {

        effects.push(
            "🔥 Amaterasu : " +
            player.burn +
            " manche(s)"
        );
    }

    if (player.freeze) {
        effects.push("⛔ Surenchère interdite");
    }

    if (player.cap) {
        effects.push("⚠️ Mise maximale de 50 M");
    }

    return effects.join(" • ");
}

// ==========================================
// OUVERTURE DU TOUR
// ==========================================

function openTurn(keepBid = false) {

    const player = getPlayer();

    const opponent = players[highestBidder];

    const input = $("bidAmount");

    const max = maximumBid(player);

    const min = currentBid + 1;

    const blocked =
        max < min ||
        (currentBid > 0 && player.freeze);

    write(
        "activePlayer",
        player.name +
        " • " +
        player.budget +
        " M"
    );

    updateScoreboard();

    displayCard(
        "cardContainer",
        isCardHidden()
    );

    write(
        "activeEffects",
        getActiveEffects(player)
    );

    // Inventaire

    $("inventoryButton").hidden =
        !bonusEnabled && !malusEnabled;

    write(
        "inventoryCount",
        "(" + player.inventory.length + ")"
    );

    // Enchère actuelle

    write(
        "offerText",
        currentBid === 0
            ? "Mise de départ"
            : opponent.name +
            " propose " +
            currentBid +
            " M"
    );

    input.min = min;
    input.max = max;

    if (!keepBid) {

        input.value = currentBid === 0
            ? Math.min(50, max)
            : Math.min(currentBid + 10, max);
    }

    $("priceControl").hidden = blocked;
    $("bidButton").hidden = blocked;

    $("passButton").hidden =
        currentBid === 0;

    write("bidError", "");

    if (blocked) {

        write(
            "budgetInfo",
            "Tu dois passer ton tour."
        );

    } else {

        write(
            "budgetInfo",
            "Mise maximale : " + max + " M"
        );
    }

    updateBidButton();

    showScreen("auction");
}

// ==========================================
// ACTUALISATION DU BOUTON
// ==========================================

function updateBidButton() {

    const amount = Number($("bidAmount").value);

    const finalPrice = calculatePrice(
        getPlayer(),
        amount
    );

    write(
        "bidButton",
        highestBidder === null
            ? "Valider ma mise"
            : "Enchérir à " + amount + " M"
    );

    if (
        finalPrice !== amount &&
        !$("bidButton").hidden
    ) {

        write(
            "modifiedPrice",
            "Prix réel à payer : " +
            finalPrice +
            " M"
        );

    } else {

        write("modifiedPrice", "");
    }
}

$("bidAmount").addEventListener(
    "input",
    updateBidButton
);

// ==========================================
// MODIFICATION DU PRIX
// ==========================================

function changeBid(amount) {

    const input = $("bidAmount");

    let value = Number(input.value) + amount;

    value = Math.max(
        Number(input.min),
        value
    );

    value = Math.min(
        Number(input.max),
        value
    );

    input.value = value;

    updateBidButton();
}

// ==========================================
// PLACER UNE ENCHÈRE
// ==========================================

function placeBid() {

    if (!activeScreen("auction")) return;

    if ($("bidButton").hidden) return;

    const player = getPlayer();

    const amount =
        Number($("bidAmount").value);

    const max = maximumBid(player);

    if (
        !Number.isInteger(amount) ||
        amount <= currentBid ||
        amount > max
    ) {

        write(
            "bidError",
            "Indique une mise entière entre " +
            (currentBid + 1) +
            " et " +
            max +
            " M."
        );

        return;
    }

    player.cap = false;

    currentBid = amount;

    highestBidder = currentPlayer;

    continueAuction();
}

// ==========================================
// CONTINUER L'ENCHÈRE
// ==========================================

function continueAuction() {

    revealed = false;

    const next = nextIndex(

        currentPlayer,

        index =>
            !passed.has(index) &&
            index !== highestBidder
    );

    // Plus aucun adversaire disponible

    if (next === null) {

        settleAuction();

        return;
    }

    currentPlayer = next;

    showTransition();
}

// ==========================================
// PASSER SON TOUR
// ==========================================

function passBid() {

    if (!activeScreen("auction")) return;

    if (highestBidder === null) return;

    passed.add(currentPlayer);

    continueAuction();
}

// ==========================================
// PERTE D'ARGENT
// ==========================================

function loseMoney(player, amount) {

    const loss = Math.min(
        availableMoney(player),
        amount
    );

    player.budget -= loss;

    if (loss > 0) {
        player.lastLoss = loss;
    }

    return loss;
}

// ==========================================
// FIN DE L'ENCHÈRE
// ==========================================

function settleAuction() {

    winner = players[highestBidder];

    rival = null;

    const paidPrice = calculatePrice(
        winner,
        currentBid
    );

    winner.budget -= paidPrice;

    winner.team.push({

        ...currentCharacter,

        price: paidPrice,

        random: false
    });

    // Effets consommés

    winner.discount = false;
    winner.curse = false;

    players[starter].genjutsu = false;

    const messages = [];

    players.forEach(player => {

        player.freeze = false;

        if (player.blind > 0) {

            player.blind--;
        }

        if (player.burn > 0) {

            player.burn--;

            const loss = loseMoney(player, 10);

            messages.push(
                "🔥 " +
                player.name +
                " perd " +
                loss +
                " M"
            );
        }
    });

    write(
        "eventMessage",
        messages.join(" • ")
    );

    write(
        "winnerName",
        winner.name + " remporte le ninja !"
    );

    displayCard("revealedCard");

    write(
        "purchasePrice",
        "Prix payé : " + paidPrice + " M"
    );

    write(
        "remainingBudget",
        "Budget restant : " +
        winner.budget +
        " M"
    );

    write(
        "remainingSlots",
        winner.team.length +
        " / " +
        TEAM_SIZE +
        " ninjas"
    );

    write("nextButton", "Continuer");

    showScreen("reveal");
}

// ==========================================
// GAIN D'ARGENT
// ==========================================

function gainMoney(amount) {

    if (winner.doubleBonus) {

        amount *= 2;

        winner.doubleBonus = false;
    }

    winner.budget += amount;

    return "+" + amount + " M";
}

// ==========================================
// TRANSFERT D'ARGENT
// ==========================================

function transferMoney(from, to, amount) {

    const money = Math.min(
        amount,
        availableMoney(from)
    );

    from.budget -= money;

    to.budget += money;

    if (from === winner) {

        from.lastLoss = money;
    }

    return to.name +
        " reçoit " +
        money +
        " M";
}

// ==========================================
// TRANSFERT DE PERSONNAGE
// ==========================================

function transferCharacter(from, to) {

    const character =
        randomElement(from.team);

    const index =
        from.team.indexOf(character);

    from.team.splice(index, 1);

    to.team.push(character);

    return character.name +
        " rejoint " +
        to.name;
}

// ==========================================
// SUPPRESSION D'UN PERSONNAGE
// ==========================================

function removeCharacter(character) {

    const index =
        winner.team.indexOf(character);

    if (index === -1) return "";

    winner.team.splice(index, 1);

    deck.unshift(character);

    return "Personnage perdu : " +
        character.name;
}

// ==========================================
// CRÉATION DES BONUS ET MALUS
// ==========================================

function createEventPool(positive) {

    const player = winner;

    const opponents = activePlayers()
        .filter(p => p !== winner);

    const lastCharacter =
        player.team[player.team.length - 1];

    const hasRoom =
        remainingPlaces(player) > 0;

    const canContinue =
        hasRoom && deck.length > 0;

    const tiers = [[], [], [], [], []];

    // ======================================
    // AJOUT D'UN ÉVÉNEMENT
    // ======================================

    function add(
        level,
        name,
        description,
        condition,
        apply
    ) {

        if (!condition) return;

        tiers[level].push({

            level,
            name,
            description,
            positive,
            apply
        });
    }

    // ======================================
    // POUVOIR CIBLANT UN ADVERSAIRE
    // ======================================

    function targeted(
        level,
        name,
        description,
        eligible,
        effect
    ) {

        const targets =
            opponents.filter(eligible);

        add(

            level,

            name,

            description,

            targets.length > 0,

            () => {

                function applyTo(target) {

                    rival = target;

                    const result = effect(target);

                    if (result) {

                        return target.name +
                            " • " +
                            result;
                    }
                }

                // Un seul adversaire disponible

                if (targets.length === 1) {

                    return applyTo(targets[0]);
                }

                // Plusieurs adversaires

                choosing = true;

                write("selectionTitle", name);

                write(
                    "selectionTechnique",
                    RARITIES[level]
                );

                write(
                    "selectionDescription",
                    winner.name +
                    ", choisis un adversaire."
                );

                $("cancelSelectionButton").hidden =
                    true;

                const list = $("selectionList");

                list.classList.add("targets");

                list.replaceChildren();

                targets.forEach(target => {

                    const button =
                        document.createElement("button");

                    button.className =
                        "btn-secondary";

                    button.textContent =
                        target.name +
                        " • " +
                        target.budget +
                        " M • " +
                        target.team.length +
                        "/" +
                        TEAM_SIZE +
                        " ninjas";

                    button.onclick = () => {

                        if (
                            !activeScreen("characterSelection") ||
                            !list.contains(button)
                        ) return;

                        list.replaceChildren();

                        list.classList.remove("targets");

                        choosing = false;

                        const result = applyTo(target);

                        if (!choosing) {

                            displayEventResult(result);
                        }
                    };

                    list.appendChild(button);
                });

                showScreen("characterSelection");
            }
        );
    }

    // ======================================
    // EFFETS AUTOMATIQUES
    // ======================================

    function addStatus(
        level,
        name,
        description,
        property,
        value = true
    ) {

        add(
            level,
            name,
            description,

            canContinue && !player[property],

            () => {

                player[property] = value;

                return "Effet activé !";
            }
        );
    }

    // ======================================
    // TECHNIQUES DANS L'INVENTAIRE
    // ======================================

    function addTechnique(
        level,
        name,
        description,
        condition = true
    ) {

        const alreadyOwned =
            player.inventory.some(
                technique => technique.name === name
            );

        add(
            level,
            name,
            description,

            canContinue &&
            condition &&
            !alreadyOwned,

            () => {

                player.inventory.push({
                    name,
                    description,
                    level
                });

                return "Ajouté à ton inventaire !";
            }
        );
    }

    // ======================================
    // BONUS
    // ======================================

    if (positive) {

        // MISSIONS

        add(
            0,
            "Mission de rang D",
            "Gagne 25 millions.",
            true,
            () => gainMoney(25)
        );

        add(
            0,
            "Mission de rang B",
            "Gagne 50 millions.",
            true,
            () => gainMoney(50)
        );

        add(
            1,
            "Mission de rang A",
            "Gagne 100 millions.",
            true,
            () => gainMoney(100)
        );

        add(
            2,
            "Mission de rang S",
            "Gagne 150 millions.",
            true,
            () => gainMoney(150)
        );

        // INVOCATION

        add(
            2,
            "Invocation",
            "Obtiens gratuitement un ninja aléatoire.",
            canContinue,

            () => {

                const character = deck.pop();

                player.team.push({

                    ...character,
                    price: 0,
                    random: true
                });

                return character.name +
                    " rejoint ton équipe !";
            }
        );

        // PILLAGE

        targeted(
            1,
            "Pillage",
            "Vole jusqu'à 50 M à un adversaire.",

            p => availableMoney(p) > 0,

            p => transferMoney(p, player, 50)
        );

        // DÉSERTION

        targeted(
            3,
            "Désertion",
            "Vole un ninja aléatoire à un adversaire.",

            p =>
                hasRoom &&
                p.team.length > 0 &&
                availableMoney(p) >= 1,

            p => transferCharacter(p, player)
        );

        // BLOCAGE

        targeted(
            2,
            "Blocage",
            "Empêche un adversaire de surenchérir à la prochaine manche.",

            p => !p.freeze,

            p => {

                p.freeze = true;

                return "Surenchère bloquée à la prochaine manche.";
            }
        );

        // VOLONTÉ DU FEU

        add(
            1,
            "Volonté du feu",
            "Récupère 50 % de ton dernier achat.",
            true,

            () => gainMoney(
                Math.ceil(lastCharacter.price / 2)
            )
        );

        // DOUBLE FORTUNE

        add(
            4,
            "Double fortune",
            "Double ton budget restant.",
            player.budget > 0,

            () => gainMoney(player.budget)
        );

        // SHARINGAN

        addTechnique(
            1,
            "Sharingan",
            "Révèle le personnage caché pendant ton tour."
        );

        // BYAKUGAN

        addTechnique(
            2,
            "Byakugan",
            "Découvre les deux prochaines cartes.",
            deck.length >= 2
        );

        // KAMUI

        addTechnique(
            2,
            "Kamui",
            "Remplace le personnage avant la première mise."
        );

        // SUSANOO

        addStatus(
            1,
            "Susanoo",
            "Bloque automatiquement le prochain malus.",
            "shield"
        );

        // HIRAISHIN

        add(
            1,
            "Hiraishin",
            "Tu commences la prochaine manche.",

            canContinue &&
            players.indexOf(player) !==
            nextIndex(starter, () => true),

            () => {

                forcedStarter =
                    players.indexOf(player);

                return "Tu commenceras la prochaine manche !";
            }
        );

        // CHAKRA DE KURAMA

        addStatus(
            2,
            "Chakra de Kurama",
            "Double ton prochain gain financier direct.",
            "doubleBonus"
        );

        // NINJUTSU MÉDICAL

        add(
            1,
            "Ninjutsu médical",
            "Récupère ta dernière perte financière.",

            player.lastLoss > 0,

            () => {

                const amount = player.lastLoss;

                player.lastLoss = 0;

                return gainMoney(amount);
            }
        );

        // POUVOIR DU HOKAGE

        addStatus(
            3,
            "Pouvoir du Hokage",
            "Ton prochain achat coûte 50 % moins cher.",
            "discount"
        );

        // IZANAGI

        add(
            2,
            "Izanagi",
            "Annule et rembourse ta dernière acquisition.",
            true,

            () => {

                removeCharacter(lastCharacter);

                player.budget += lastCharacter.price;

                return "Remboursement de " +
                    lastCharacter.price +
                    " M";
            }
        );

        // AMENOTEJIKARA

        targeted(
            3,
            "Amenotejikara",
            "Échange un ninja avec un adversaire.",

            p => p.team.length > 0,

            swapCharacterChoice
        );

        // RINNEGAN

        add(
            4,
            "Rinnegan",
            "Choisis gratuitement un ninja parmi cinq.",

            hasRoom && deck.length >= 5,

            freeCharacterChoice
        );

        // SAGE DES SIX CHEMINS

        add(
            4,
            "Sage des Six Chemins",
            "Gagne 100 M et une protection.",

            canContinue && !player.shield,

            () => {

                player.shield = true;

                return gainMoney(100) +
                    " • Susanoo activé";
            }
        );

    } else {

        // ==================================
        // MALUS
        // ==================================

        add(
            0,
            "Mission échouée",
            "Perds 25 millions.",

            availableMoney(player) > 0,

            () => "-" +
                loseMoney(player, 25) +
                " M"
        );

        add(
            0,
            "Embuscade",
            "Perds 50 millions.",

            availableMoney(player) > 0,

            () => "-" +
                loseMoney(player, 50) +
                " M"
        );

        add(
            1,
            "Destruction du village",
            "Perds 100 millions.",

            availableMoney(player) > 0,

            () => "-" +
                loseMoney(player, 100) +
                " M"
        );

        add(
            2,
            "Guerre ninja",
            "Perds 150 millions.",

            availableMoney(player) > 0,

            () => "-" +
                loseMoney(player, 150) +
                " M"
        );

        // MORT AU COMBAT

        add(
            2,
            "Mort au combat",
            "Perds un personnage aléatoire.",

            availableMoney(player) >= 1,

            () => removeCharacter(
                randomElement(player.team)
            )
        );

        // CORRUPTION

        targeted(
            1,
            "Corruption",
            "Donne jusqu'à 50 M à un adversaire.",

            () => availableMoney(player) > 0,

            p => transferMoney(player, p, 50)
        );

        // TRAHISON

        targeted(
            3,
            "Trahison",
            "Un de tes ninjas rejoint un adversaire.",

            () => availableMoney(player) >= 1,

            p => transferCharacter(player, p)
        );

        // FAILLITE

        add(
            4,
            "Faillite",
            "Perds la moitié de ton budget restant.",

            availableMoney(player) > 0,

            () => {

                const amount =
                    Math.ceil(player.budget / 2);

                return "-" +
                    loseMoney(player, amount) +
                    " M";
            }
        );

        // GENJUTSU

        addStatus(
            1,
            "Genjutsu",
            "Ton prochain personnage de départ sera caché.",
            "genjutsu"
        );

        // AMATERASU

        addStatus(
            1,
            "Amaterasu",
            "Perds 10 M pendant trois manches.",
            "burn",
            3
        );

        // TSUKUYOMI

        addStatus(
            2,
            "Tsukuyomi",
            "Impossible de surenchérir à la prochaine manche.",
            "freeze"
        );

        // MARQUE MAUDITE

        addStatus(
            1,
            "Marque maudite",
            "Ton prochain achat coûte 25 % plus cher.",
            "curse"
        );

        // ÉPUISEMENT DU CHAKRA

        addStatus(
            0,
            "Épuisement du chakra",
            "Ta prochaine mise est limitée à 50 M.",
            "cap"
        );

        // SHINRA TENSEI

        add(
            3,
            "Shinra Tensei",
            "Perds ton personnage le plus cher.",

            availableMoney(player) >= 1,

            () => {

                const expensiveCharacter =
                    player.team.reduce((a, b) => {

                        return a.price >= b.price
                            ? a
                            : b;
                    });

                return removeCharacter(
                    expensiveCharacter
                );
            }
        );

        // TSUKUYOMI INFINI

        addStatus(
            4,
            "Tsukuyomi infini",
            "Deux manches entièrement à l'aveugle.",
            "blind",
            2
        );
    }

    return tiers;
}

// ==========================================
// TIRAGE DES RARETÉS
// ==========================================

function drawEvent(positive) {

    const tiers = createEventPool(positive);

    const weights = tiers.map((tier, index) => {

        return tier.length > 0
            ? RARITY_WEIGHTS[index]
            : 0;
    });

    const total = weights.reduce(
        (sum, weight) => sum + weight,
        0
    );

    if (total === 0) return null;

    let random = Math.random() * total;

    for (let i = 0; i < weights.length; i++) {

        random -= weights[i];

        if (random < 0) {

            return randomElement(tiers[i]);
        }
    }

    return null;
}

// ==========================================
// PASSAGE APRÈS UNE ACQUISITION
// ==========================================

function nextRound() {

    if (!activeScreen("reveal")) return;

    // Équipe complète

    if (remainingPlaces(winner) === 0) {

        advanceRound();

        return;
    }

    currentEvent = null;

    // Bonus et malus activés

    if (bonusEnabled && malusEnabled) {

        const positive = Math.random() < 0.5;

        currentEvent = drawEvent(positive);

        if (!currentEvent) {
            currentEvent = drawEvent(!positive);
        }

    }

    // Uniquement les bonus

    else if (bonusEnabled) {

        currentEvent = drawEvent(true);
    }

    // Uniquement les malus

    else if (malusEnabled) {

        currentEvent = drawEvent(false);
    }

    // Aucun événement disponible

    if (!currentEvent) {

        advanceRound();

        return;
    }

    // Affichage du parchemin

    write(
        "eventPlayer",
        "À toi, " + winner.name
    );

    write(
        "eventPrivacyMessage",
        privacy(winner)
    );

    write(
        "mysteryLabel",
        "Quel sera ton destin ?"
    );

    $("mysteryScroll")
        .classList.remove("opening");

    $("openScrollButton").disabled = false;

    showScreen("mysteryEvent");
}

// ==========================================
// OUVERTURE DU PARCHEMIN
// ==========================================

function openScroll() {

    if (opening) return;

    if (!activeScreen("mysteryEvent")) return;

    if (!currentEvent) return;

    opening = true;

    $("openScrollButton").disabled = true;

    $("mysteryScroll")
        .classList.add("opening");

    const delay = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches ? 0 : 650;

    setTimeout(() => {

        opening = false;

        const event = currentEvent;

        const blocked =
            !event.positive && winner.shield;

        if (blocked) {

            winner.shield = false;
        }

        // Type d'événement

        if (blocked) {

            write("eventType", "Malus bloqué !");

            write("eventIcon", "🛡️");

        } else if (event.positive) {

            write("eventType", "BONUS");

            write("eventIcon", "✦");

        } else {

            write("eventType", "MALUS");

            write("eventIcon", "☠");
        }

        write("eventName", event.name);

        write(
            "eventDescription",
            event.description
        );

        write(
            "eventRarity",
            RARITIES[event.level]
        );

        $("eventCard").style.setProperty(
            "--rarity",
            RARITY_COLORS[event.level]
        );

        $("eventCard").classList.toggle(
            "bonus",
            event.positive
        );

        $("eventCard").classList.toggle(
            "malus",
            !event.positive
        );

        $("eventCharacter").replaceChildren();

        write("eventStatus", "");

        let result;

        if (blocked) {

            result =
                "Ton Susanoo a absorbé le malus !";

        } else {

            result = event.apply();
        }

        // Certains pouvoirs demandent un choix

        if (!choosing) {

            displayEventResult(result);
        }

    }, delay);
}

// ==========================================
// RÉSULTAT DE L'ÉVÉNEMENT
// ==========================================

function displayEventResult(result) {

    choosing = false;

    write("eventResult", result);

    write(
        "eventStats",

        winner.name +
        " • " +
        winner.budget +
        " M • " +
        winner.team.length +
        " / " +
        TEAM_SIZE +
        " ninjas"
    );

    eventHistory.push(

        "Manche " +
        round +
        " • " +
        winner.name +
        " • " +
        currentEvent.name +
        " — " +
        result
    );

    showScreen("eventReveal");
}

// ==========================================
// FIN DE L'ÉVÉNEMENT
// ==========================================

function finishEvent() {

    if (!activeScreen("eventReveal")) return;

    advanceRound();
}

// ==========================================
// MANCHE SUIVANTE
// ==========================================

function advanceRound() {

    // Il ne reste qu'une équipe incomplète

    if (activePlayers().length <= 1) {

        finishGame();

        return;
    }

    // Utilisation de Hiraishin

    if (
        forcedStarter !== null &&
        remainingPlaces(players[forcedStarter]) > 0
    ) {

        starter = forcedStarter;

    } else {

        starter = nextIndex(
            starter,
            () => true
        );
    }

    forcedStarter = null;

    currentEvent = null;

    round++;

    prepareRound();
}

// ==========================================
// INVENTAIRE
// ==========================================

function openInventory() {

    if (!activeScreen("auction")) return;

    const player = getPlayer();

    write(
        "inventoryPlayer",
        player.name
    );

    write(
        "automaticEffectsList",
        getActiveEffects(player) ||
        "Aucun effet actif"
    );

    $("inventoryList").replaceChildren();

    $("emptyInventory").hidden =
        player.inventory.length > 0;

    write(
        "emptyInventory",
        "Tu ne possèdes aucune technique."
    );

    write("inventoryError", "");

    player.inventory.forEach(technique => {

        const button =
            document.createElement("button");

        button.className =
            "btn-secondary technique-button";

        let reason = "";

        // Vérification du Sharingan

        if (
            technique.name === "Sharingan" &&
            !isCardHidden()
        ) {

            reason =
                "La carte est déjà visible.";
        }

        // Vérification du Kamui

        if (
            technique.name === "Kamui" &&
            (currentBid > 0 || deck.length === 0)
        ) {

            reason =
                "Utilisable uniquement avant la première mise.";
        }

        // Vérification du Byakugan

        if (
            technique.name === "Byakugan" &&
            deck.length < 2
        ) {

            reason =
                "Pas assez de cartes restantes.";
        }

        button.disabled = reason !== "";

        button.textContent =
            technique.name +
            " • " +
            (reason || technique.description);

        button.onclick = () => {

            useTechnique(technique);
        };

        $("inventoryList").appendChild(button);
    });

    showScreen("inventory");
}

// ==========================================
// UTILISATION D'UNE TECHNIQUE
// ==========================================

function useTechnique(technique) {

    if (!activeScreen("inventory")) return;

    const player = getPlayer();

    const index =
        player.inventory.indexOf(technique);

    if (index === -1) return;

    switch (technique.name) {

        // SHARINGAN

        case "Sharingan":

            if (!isCardHidden()) return;

            revealed = true;

            player.inventory.splice(index, 1);

            closeInventory();

            break;

        // BYAKUGAN

        case "Byakugan":

            if (deck.length < 2) return;

            player.inventory.splice(index, 1);

            showByakugan();

            break;

        // KAMUI

        case "Kamui":

            if (currentBid > 0) return;

            if (deck.length === 0) return;

            const oldCharacter = currentCharacter;

            currentCharacter = deck.pop();

            deck.unshift(oldCharacter);

            player.inventory.splice(index, 1);

            revealed = false;

            closeInventory();

            break;

        default:

            return;
    }
}

function closeInventory() {

    openTurn(true);
}

// ==========================================
// CRÉATION D'UNE CARTE DE SÉLECTION
// ==========================================

function createSelectionCard(
    character,
    callback
) {

    const card = document.createElement(
        callback ? "button" : "div"
    );

    card.className = "selection-card";

    const image =
        createCharacterImage(character);

    const name =
        document.createElement("p");

    name.className = "selection-card-name";

    name.textContent = character.name;

    card.append(image, name);

    if (callback) {

        card.onclick = () => {

            callback(character);
        };
    }

    return card;
}

// ==========================================
// BYAKUGAN
// ==========================================

function showByakugan() {

    const nextCharacters = deck
        .slice(-2)
        .reverse();

    const container = $("byakuganCards");

    container.replaceChildren();

    nextCharacters.forEach(character => {

        const card =
            createSelectionCard(character);

        container.appendChild(card);
    });

    showScreen("byakuganScreen");
}

function closeByakugan() {

    $("byakuganCards").replaceChildren();

    openTurn(true);
}

// ==========================================
// SÉLECTION D'UN PERSONNAGE
// ==========================================

function showCharacterSelection(
    description,
    list,
    callback
) {

    choosing = true;

    write(
        "selectionTitle",
        currentEvent.name
    );

    write(
        "selectionDescription",
        description
    );

    write(
        "selectionTechnique",
        RARITIES[currentEvent.level]
    );

    $("cancelSelectionButton").hidden = true;

    const container = $("selectionList");

    container.classList.remove("targets");

    container.replaceChildren();

    list.forEach(character => {

        const card = createSelectionCard(

            character,

            selected => {

                if (
                    !activeScreen("characterSelection")
                ) return;

                callback(selected);
            }
        );

        container.appendChild(card);
    });

    showScreen("characterSelection");
}

// ==========================================
// ANNULATION
// ==========================================

function cancelSelection() {

    if (choosing) return;

    closeInventory();
}

// ==========================================
// AMENOTEJIKARA
// ==========================================

function swapCharacterChoice() {

    showCharacterSelection(

        "Choisis le ninja que tu souhaites donner.",

        winner.team,

        myCharacter => {

            showCharacterSelection(

                "Choisis le ninja de " +
                rival.name +
                " à récupérer.",

                rival.team,

                enemyCharacter => {

                    const myIndex =
                        winner.team.indexOf(
                            myCharacter
                        );

                    const enemyIndex =
                        rival.team.indexOf(
                            enemyCharacter
                        );

                    if (
                        myIndex === -1 ||
                        enemyIndex === -1
                    ) return;

                    winner.team[myIndex] =
                        enemyCharacter;

                    rival.team[enemyIndex] =
                        myCharacter;

                    displayEventResult(

                        myCharacter.name +
                        " échangé contre " +
                        enemyCharacter.name +
                        " !"
                    );
                }
            );
        }
    );
}

// ==========================================
// RINNEGAN
// ==========================================

function freeCharacterChoice() {

    const availableCharacters =
        deck.slice(-5);

    showCharacterSelection(

        "Choisis gratuitement un ninja parmi cinq.",

        availableCharacters,

        character => {

            const index =
                deck.indexOf(character);

            if (index === -1) return;

            deck.splice(index, 1);

            winner.team.push({

                ...character,

                price: 0,

                random: false
            });

            displayEventResult(

                character.name +
                " rejoint gratuitement ton équipe !"
            );
        }
    );
}

// ==========================================
// FIN DE PARTIE
// ==========================================

function finishGame() {

    players.forEach(player => {

        // Complétion des équipes restantes

        while (
            player.team.length < TEAM_SIZE &&
            deck.length > 0
            ) {

            const character = deck.pop();

            player.team.push({

                ...character,

                price: 0,

                random: true
            });
        }
    });

    displayEventHistory();

    displayResults();
}

// ==========================================
// HISTORIQUE DE LA PARTIE
// ==========================================

function displayEventHistory() {

    const container = $("eventHistory");

    container.replaceChildren();

    $("eventHistoryPanel").hidden =
        eventHistory.length === 0;

    eventHistory.forEach(event => {

        const line =
            document.createElement("p");

        line.textContent = event;

        container.appendChild(line);
    });
}

// ==========================================
// AFFICHAGE DES RÉSULTATS
// ==========================================

function displayResults() {

    const teams = $("finalTeams");

    teams.replaceChildren();

    players.forEach((player, index) => {

        const team =
            document.createElement("div");

        team.className = "team";

        // Nom du joueur

        const title =
            document.createElement("h3");

        title.className = colors[index];

        title.textContent = player.name;

        team.appendChild(title);

        // Personnages de l'équipe

        player.team.forEach(character => {

            const member =
                document.createElement("div");

            member.className = "member";

            const image =
                createCharacterImage(character);

            const info =
                document.createElement("div");

            info.className = "member-info";

            const name =
                document.createElement("strong");

            name.textContent = character.name;

            const price =
                document.createElement("small");

            if (character.random) {

                price.textContent =
                    "🎲 Aléatoire";

            } else if (character.price === 0) {

                price.textContent =
                    "Gratuit";

            } else {

                price.textContent =
                    character.price + " M";
            }

            info.append(name, price);

            member.append(image, info);

            team.appendChild(member);
        });

        // Budget restant

        const budget =
            document.createElement("p");

        budget.textContent =
            player.budget +
            " M restants";

        team.appendChild(budget);

        teams.appendChild(team);
    });

    showScreen("results");
}

// ==========================================
// ANIMATION DU GENJUTSU D'ITACHI
// ==========================================

function initGenjutsu() {

    const container = document.querySelector(
        "#transition .itachi-container"
    );

    if (!container) return;

    // Éviter les doublons

    if (container.querySelector(".genjutsu-wave")) {
        return;
    }

    // Ondes de genjutsu

    for (let i = 0; i < 2; i++) {

        const wave = document.createElement("div");

        wave.className = "genjutsu-wave";

        wave.style.animationDelay =
            -(i * 1.5) + "s";

        container.appendChild(wave);
    }

    // Particules rouges

    for (let i = 0; i < 35; i++) {

        const particle = document.createElement("div");

        particle.className = "chakra-particle";

        particle.style.left =
            Math.random() * 95 + "%";

        particle.style.top =
            30 + Math.random() * 65 + "%";

        particle.style.animationDuration =
            2 + Math.random() * 3 + "s";

        particle.style.animationDelay =
            -Math.random() * 5 + "s";

        particle.style.setProperty(
            "--drift",
            Math.random() * 100 - 50 + "px"
        );

        const size = 2 + Math.random() * 5;

        particle.style.width = size + "px";
        particle.style.height = size + "px";

        container.appendChild(particle);
    }

    // Plumes de corbeaux

    for (let i = 0; i < 12; i++) {

        const feather = document.createElement("div");

        feather.className = "crow-feather";

        feather.style.left =
            Math.random() * 95 + "%";

        feather.style.top =
            Math.random() * 35 + "%";

        feather.style.animationDuration =
            4 + Math.random() * 4 + "s";

        feather.style.animationDelay =
            -Math.random() * 8 + "s";

        container.appendChild(feather);
    }
}

// Lancement automatique

initGenjutsu();

// ==========================================
// CONSULTATION DE MON ÉQUIPE
// ==========================================

function initTeamButton() {

    const inventoryButton =
        document.getElementById("inventoryButton");

    if (!inventoryButton) return;

    if (document.getElementById("teamButton")) return;

    // Conteneur des deux boutons

    const container = document.createElement("div");

    container.className = "team-actions";

    inventoryButton.before(container);

    // Création du bouton Mon équipe

    const teamButton = document.createElement("button");

    teamButton.id = "teamButton";
    teamButton.type = "button";
    teamButton.className = "btn-secondary";

    teamButton.innerHTML = "👥 Mon équipe";

    teamButton.onclick = openMyTeam;

    // Placer les deux boutons côte à côte

    container.append(
        inventoryButton,
        teamButton
    );

    // Création de la fenêtre

    const dialog = document.createElement("dialog");

    dialog.id = "teamDialog";

    dialog.setAttribute(
        "aria-labelledby",
        "teamTitle"
    );

    dialog.innerHTML = `

        <div class="team-modal-content">

            <h2 id="teamTitle">
                Mon équipe
            </h2>

            <div id="teamPlayerName"></div>

            <div id="teamStats"></div>

            <div class="separator"></div>

            <div id="myTeamList"></div>

            <button class="btn-primary"
                    onclick="closeMyTeam()">

                Retour à l'enchère

            </button>

        </div>

    `;

    document.body.appendChild(dialog);

    // Fermer en cliquant à l'extérieur

    dialog.addEventListener("click", event => {

        if (event.target === dialog) {

            closeMyTeam();
        }
    });

    // Effacer les informations à la fermeture

    dialog.addEventListener("close", () => {

        if (dialog.open) return;

        document.getElementById("myTeamList")
            .replaceChildren();

        document.getElementById("teamPlayerName")
            .textContent = "";

        document.getElementById("teamStats")
            .textContent = "";
    });

    // Fermer automatiquement en quittant l'enchère

    const auction = document.getElementById("auction");

    const observer = new MutationObserver(() => {

        if (!auction.classList.contains("active")) {

            closeMyTeam();
        }
    });

    observer.observe(auction, {

        attributes: true,
        attributeFilter: ["class"]
    });
}


// ==========================================
// OUVRIR MON ÉQUIPE
// ==========================================

function openMyTeam() {

    if (!activeScreen("auction")) return;

    const player = getPlayer();

    const dialog =
        document.getElementById("teamDialog");

    if (dialog.open) return;

    const list =
        document.getElementById("myTeamList");

    list.replaceChildren();

    // Nom du joueur

    document.getElementById("teamPlayerName")
        .textContent = player.name;

    // Statistiques du joueur

    document.getElementById("teamStats")
        .textContent =
        player.budget + " M • " +
        player.team.length + " / " +
        TEAM_SIZE + " ninjas";

    // Si aucun personnage n'a été acheté

    if (player.team.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-team";

        empty.innerHTML = `

            <div class="empty-team-icon">
                忍
            </div>

            <p>
                Tu n'as encore recruté aucun ninja.
            </p>

        `;

        list.appendChild(empty);
    }

    // Affichage de chaque personnage

    player.team.forEach(character => {

        const card = document.createElement("div");

        card.className = "my-team-card";

        // Image du personnage

        const image = createCharacterImage(character);

        // Informations du personnage

        const info = document.createElement("div");

        info.className = "my-team-info";

        // Nom

        const name = document.createElement("div");

        name.className = "my-team-name";

        name.textContent = character.name;

        // Prix d'achat

        const price = document.createElement("div");

        price.className = "my-team-price";

        if (character.price > 0) {

            price.textContent =
                "Prix payé : " +
                character.price +
                " M";

        } else {

            price.textContent = "Obtenu gratuitement";
        }

        info.append(name, price);

        card.append(image, info);

        list.appendChild(card);
    });

    // Ouvrir la fenêtre

    dialog.showModal();

    list.scrollTop = 0;
}


// ==========================================
// FERMER MON ÉQUIPE
// ==========================================

function closeMyTeam() {

    const dialog =
        document.getElementById("teamDialog");

    if (dialog && dialog.open) {

        dialog.close();
    }
}


// ==========================================
// INITIALISATION
// ==========================================

initTeamButton();