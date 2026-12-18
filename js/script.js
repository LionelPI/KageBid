// ==========================================
// BASE DE DONNÉES DES PERSONNAGES
// ==========================================

const defaultCharacters = [

    {
        name: "Raika",
        image: "images/personnages/raika.png",
        color: "#2276ac",
        symbol: "雷"
    },
    {
        name: "Raika - Foudre",
        image: "images/personnages/raika-foudre.png",
        color: "#4938aa",
        symbol: "雷"
    },
    {
        name: "Kaze",
        image: "images/personnages/kaze.png",
        color: "#bc421a",
        symbol: "風"
    },
    {
        name: "Kaze - Éveil",
        image: "images/personnages/kaze-eveil.png",
        color: "#ec681e",
        symbol: "炎"
    },
    {
        name: "Yuzu",
        image: "images/personnages/yuzu.png",
        color: "#bc4581",
        symbol: "花"
    },
    {
        name: "Gen",
        image: "images/personnages/gen.png",
        color: "#756143",
        symbol: "山"
    },
    {
        name: "Shin",
        image: "images/personnages/shin.png",
        color: "#247143",
        symbol: "木"
    },
    {
        name: "Mika",
        image: "images/personnages/mika.png",
        color: "#683c91",
        symbol: "月"
    },
    {
        name: "Ryu",
        image: "images/personnages/ryu.png",
        color: "#ab3022",
        symbol: "龍"
    },
    {
        name: "Aoi",
        image: "images/personnages/aoi.png",
        color: "#2663a1",
        symbol: "水"
    },
    {
        name: "Tora",
        image: "images/personnages/tora.png",
        color: "#ac721e",
        symbol: "虎"
    },
    {
        name: "Sora",
        image: "images/personnages/sora.png",
        color: "#675498",
        symbol: "空"
    },
    {
        name: "Kuro",
        image: "images/personnages/kuro.png",
        color: "#252139",
        symbol: "影"
    },
    {
        name: "Nao",
        image: "images/personnages/nao.png",
        color: "#197e89",
        symbol: "海"
    }

];

// ==========================================
// CONSTANTES
// ==========================================

const INITIAL_BUDGET = 500;
const TEAM_SIZE = 5;
const EVENT_CHANCE = 0.30;

// Probabilités de rareté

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

// ==========================================
// VARIABLES GLOBALES
// ==========================================

let characters = [...defaultCharacters];

let players = [];
let deck = [];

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

function getOpponent() {

    return players[1 - currentPlayer];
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

// ==========================================
// NAVIGATION ENTRE LES ÉCRANS
// ==========================================

function showScreen(screenId) {

    document.querySelectorAll(".screen")
        .forEach(screen => {

            screen.classList.remove("active");

        });

    $(screenId).classList.add("active");

    window.scrollTo(0, 0);
}

// ==========================================
// ANIMATION DES FEUILLES
// ==========================================

function createLeaves() {

    $("leaves").replaceChildren();

    for (let i = 0; i < 15; i++) {

        const leaf = document.createElement("div");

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
// IMPORTATION DES PERSONNAGES
// ==========================================

function updateCharacterCount() {

    write(
        "characterCount",
        characters.length + " cartes disponibles"
    );
}

function releaseImages() {

    characters.forEach(character => {

        if (character.image.startsWith("blob:")) {

            URL.revokeObjectURL(character.image);
        }
    });
}

$("characterImport").addEventListener("change", event => {

    const files = Array.from(event.target.files)
        .filter(file =>
            [
                "image/png",
                "image/jpeg",
                "image/webp"
            ].includes(file.type)
        );

    if (files.length === 0) return;

    releaseImages();

    characters = files.map(file => {

        return {

            name: file.name
                .replace(/\.[^/.]+$/, "")
                .replaceAll("_", " "),

            image: URL.createObjectURL(file),

            color: "#26345b",

            symbol: "忍"
        };
    });

    updateCharacterCount();

    if (characters.length < TEAM_SIZE * 2) {

        write(
            "setupError",
            "Importe au minimum 10 personnages."
        );

    } else {

        write("setupError", "");
    }
});

function resetCharacters() {

    releaseImages();

    characters = [...defaultCharacters];

    $("characterImport").value = "";

    write("setupError", "");

    updateCharacterCount();
}

updateCharacterCount();

// ==========================================
// MÉLANGE DES PERSONNAGES
// ==========================================

function shuffle(array) {

    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {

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

        // Inventaire des techniques

        inventory: [],

        // Bonus actifs

        shield: false,
        doubleBonus: false,
        discount: false,

        // Malus actifs

        curse: false,
        blind: 0,
        burn: 0,
        freeze: false,
        cap: false,
        genjutsu: false,

        // Dernière perte financière

        lastLoss: 0
    };
}

// ==========================================
// LANCEMENT DE LA PARTIE
// ==========================================

function startGame() {

    const name1 = $("player1").value.trim();

    const name2 = $("player2").value.trim();

    write("setupError", "");

    if (!name1 || !name2) {

        write(
            "setupError",
            "Indique le nom des deux joueurs."
        );

        return;
    }

    if (name1.toLowerCase() === name2.toLowerCase()) {

        write(
            "setupError",
            "Les joueurs doivent avoir des noms différents."
        );

        return;
    }

    if (characters.length < TEAM_SIZE * 2) {

        write(
            "setupError",
            "Il faut au minimum 10 personnages."
        );

        return;
    }

    players = [

        createPlayer(name1),

        createPlayer(name2)

    ];

    bonusEnabled = $("bonus").checked;

    malusEnabled = $("malus").checked;

    deck = shuffle(characters);

    starter = Math.floor(Math.random() * 2);

    round = 1;

    currentEvent = null;
    forcedStarter = null;

    winner = null;
    rival = null;

    revealed = false;
    opening = false;
    choosing = false;

    eventHistory = [];

    $("finalTeams").replaceChildren();

    $("eventHistory").replaceChildren();

    $("eventHistoryPanel").hidden = true;

    prepareRound();
}

// ==========================================
// PRÉPARATION D'UNE MANCHE
// ==========================================

function prepareRound() {

    if (deck.length === 0) {

        finishGame();

        return;
    }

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

    const opponent = getOpponent();

    $("cardContainer").replaceChildren();

    $("revealedCard").replaceChildren();

    write(
        "roundNumber",
        "Manche " + round
    );

    write(
        "transitionTitle",
        "À toi, " + player.name
    );

    write(
        "transitionMessage",
        opponent.name + ", détourne le regard !"
    );

    write(
        "continueButton",
        currentBid === 0
            ? "Voir le ninja"
            : "Voir l'enchère"
    );

    showScreen("transition");
}

// ==========================================
// CRÉATION DE L'IMAGE D'UN PERSONNAGE
// ==========================================

function createCharacterImage(character) {

    const image = document.createElement("img");

    image.alt = character.name;

    image.onerror = () => {

        const fallback = document.createElement("div");

        fallback.className = "character-fallback";

        fallback.style.background =
            `radial-gradient(circle,
            ${character.color},
            #10162e)`;

        fallback.textContent =
            character.symbol || "忍";

        image.replaceWith(fallback);
    };

    image.src = character.image;

    return image;
}

// ==========================================
// AFFICHAGE D'UNE CARTE
// ==========================================

function displayCard(containerId, hidden = false) {

    const container = $(containerId);

    container.replaceChildren();

    const card = document.createElement("div");

    card.className = "card";

    if (hidden) {

        card.classList.add("mystery");

        const question = document.createElement("span");

        question.textContent = "?";

        card.appendChild(question);

    } else {

        const image =
            createCharacterImage(currentCharacter);

        const name = document.createElement("div");

        name.className = "card-name";

        name.textContent = currentCharacter.name;

        card.append(image, name);
    }

    container.appendChild(card);
}

// ==========================================
// AFFICHAGE DES SCORES
// ==========================================

function updateScoreboard() {

    const scoreboard = $("scoreboard");

    scoreboard.replaceChildren();

    players.forEach((player, index) => {

        const score = document.createElement("div");

        score.className = "score";

        if (index === currentPlayer) {

            score.classList.add("current");
        }

        const name = document.createElement("strong");

        name.className = index === 0
            ? "red"
            : "blue";

        name.textContent = player.name;

        const budget = document.createElement("b");

        budget.textContent = player.budget + " M";

        const count = document.createElement("small");

        count.textContent =
            player.team.length +
            " / " +
            TEAM_SIZE +
            " ninjas";

        score.append(name, budget, count);

        scoreboard.appendChild(score);
    });
}

// ==========================================
// CALCUL DU PRIX APRÈS BONUS ET MALUS
// ==========================================

function calculatePrice(player, amount) {

    // Une mise de 1 M reste toujours possible.

    if (amount === 1) return 1;

    let price = amount;

    // Pouvoir du Hokage

    if (player.discount) {

        price *= 0.5;
    }

    // Marque maudite

    if (player.curse) {

        price *= 1.25;
    }

    return Math.ceil(price);
}

// ==========================================
// CALCUL DU BUDGET MAXIMUM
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

    // Épuisement du chakra

    if (player.cap) {

        max = Math.min(max, 50);
    }

    return max;
}

// ==========================================
// VÉRIFICATION DE LA VISIBILITÉ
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
// EFFETS ACTIFS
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

    const opponent = getOpponent();

    const input = $("bidAmount");

    const max = maximumBid(player);

    const min = currentBid + 1;

    const blocked =

        max < min ||

        (currentBid > 0 && player.freeze);

    write(
        "activePlayer",
        player.name + " • " + player.budget + " M"
    );

    updateScoreboard();

    displayCard(
        "cardContainer",
        isCardHidden()
    );

    // Effets actifs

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

    // Offre actuelle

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

    $("passButton").hidden = currentBid === 0;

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
// AFFICHAGE DU PRIX
// ==========================================

function updateBidButton() {

    const amount = Number($("bidAmount").value);

    const finalPrice = calculatePrice(
        getPlayer(),
        amount
    );

    if (highestBidder === null) {

        write(
            "bidButton",
            "Valider ma mise"
        );

    } else {

        write(
            "bidButton",
            "Enchérir à " + amount + " M"
        );
    }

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
// MODIFICATION DE LA MISE
// ==========================================

function changeBid(amount) {

    const input = $("bidAmount");

    let value = Number(input.value) + amount;

    value = Math.max(Number(input.min), value);

    value = Math.min(Number(input.max), value);

    input.value = value;

    updateBidButton();
}

// ==========================================
// VALIDATION D'UNE ENCHÈRE
// ==========================================

function placeBid() {

    if (!activeScreen("auction")) return;

    if ($("bidButton").hidden) return;

    const player = getPlayer();

    const amount = Number($("bidAmount").value);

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

    // Fin du malus de limitation

    player.cap = false;

    currentBid = amount;

    highestBidder = currentPlayer;

    currentPlayer = 1 - currentPlayer;

    revealed = false;

    showTransition();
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
// ABANDON DE L'ENCHÈRE
// ==========================================

function passBid() {

    if (!activeScreen("auction")) return;

    if (highestBidder === null) return;

    winner = players[highestBidder];

    rival = getPlayer();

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

    // Consommation des effets liés à l'achat

    winner.discount = false;

    winner.curse = false;

    players[starter].genjutsu = false;

    // Application des effets de fin de manche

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

    write(
        "nextButton",
        "Continuer"
    );

    showScreen("reveal");
}

// ==========================================
// GAIN D'ARGENT
// ==========================================

function gainMoney(amount) {

    // Chakra de Kurama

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
// TRANSFERT D'UN PERSONNAGE
// ==========================================

function transferCharacter(from, to) {

    const character = randomElement(from.team);

    const index = from.team.indexOf(character);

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

    const index = winner.team.indexOf(character);

    if (index === -1) return "";

    winner.team.splice(index, 1);

    // Remise dans la réserve

    deck.unshift(character);

    return "Personnage perdu : " +
        character.name;
}

// ==========================================
// CRÉATION DES BONUS ET MALUS
// ==========================================

function createEventPool(positive) {

    const player = winner;

    const opponent = rival;

    const lastCharacter =
        player.team[player.team.length - 1];

    const hasRoom =
        remainingPlaces(player) > 0;

    const canContinue =
        hasRoom && deck.length > 0;

    const tiers = [[], [], [], [], []];

    // Ajoute un événement uniquement
    // si celui-ci est applicable.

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

    // Technique automatique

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

    // Technique utilisable dans l'inventaire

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

        // BONUS FINANCIERS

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

        add(
            1,
            "Pillage",
            "Vole jusqu'à 50 millions à ton adversaire.",
            availableMoney(opponent) > 0,
            () => transferMoney(opponent, player, 50)
        );

        // DÉSERTION

        add(
            3,
            "Désertion",
            "Vole un ninja aléatoire à ton adversaire.",
            hasRoom &&
            opponent.team.length > 0 &&
            availableMoney(opponent) >= 1,
            () => transferCharacter(opponent, player)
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

        // ==================================
        // TECHNIQUES SPÉCIALES
        // ==================================

        addTechnique(
            1,
            "Sharingan",
            "Révèle le personnage caché pendant ton tour."
        );

        addTechnique(
            2,
            "Byakugan",
            "Découvre les deux prochaines cartes.",
            deck.length >= 2
        );

        addTechnique(
            2,
            "Kamui",
            "Remplace le personnage avant la première mise."
        );

        addStatus(
            1,
            "Susanoo",
            "Bloque automatiquement le prochain malus.",
            "shield"
        );

        add(
            1,
            "Hiraishin",
            "Tu commences la prochaine manche.",
            canContinue &&
            player === players[starter],
            () => {

                forcedStarter =
                    players.indexOf(player);

                return "Tu commenceras la prochaine manche !";
            }
        );

        addStatus(
            2,
            "Chakra de Kurama",
            "Double ton prochain gain financier direct.",
            "doubleBonus"
        );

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

        add(
            3,
            "Amenotejikara",
            "Échange un ninja avec ton adversaire.",
            opponent.team.length > 0,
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
        // MALUS FINANCIERS
        // ==================================

        add(
            0,
            "Mission échouée",
            "Perds 25 millions.",
            availableMoney(player) > 0,
            () => "-" + loseMoney(player, 25) + " M"
        );

        add(
            0,
            "Embuscade",
            "Perds 50 millions.",
            availableMoney(player) > 0,
            () => "-" + loseMoney(player, 50) + " M"
        );

        add(
            1,
            "Destruction du village",
            "Perds 100 millions.",
            availableMoney(player) > 0,
            () => "-" + loseMoney(player, 100) + " M"
        );

        add(
            2,
            "Guerre ninja",
            "Perds 150 millions.",
            availableMoney(player) > 0,
            () => "-" + loseMoney(player, 150) + " M"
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

        add(
            1,
            "Corruption",
            "Donne jusqu'à 50 M à ton adversaire.",
            availableMoney(player) > 0,
            () => transferMoney(player, opponent, 50)
        );

        // TRAHISON

        add(
            3,
            "Trahison",
            "Un de tes ninjas rejoint ton adversaire.",
            availableMoney(player) >= 1 &&
            remainingPlaces(opponent) > 0,
            () => transferCharacter(player, opponent)
        );

        // FAILLITE

        add(
            4,
            "Faillite",
            "Perds la moitié de ton budget restant.",
            availableMoney(player) > 0,
            () => {

                const amount = Math.ceil(
                    player.budget / 2
                );

                return "-" +
                    loseMoney(player, amount) +
                    " M";
            }
        );

        // ==================================
        // TECHNIQUES NÉGATIVES
        // ==================================

        addStatus(
            1,
            "Genjutsu",
            "Ton prochain personnage de départ sera caché.",
            "genjutsu"
        );

        addStatus(
            1,
            "Amaterasu",
            "Perds 10 M pendant trois manches.",
            "burn",
            3
        );

        addStatus(
            2,
            "Tsukuyomi",
            "Impossible de surenchérir à la prochaine manche.",
            "freeze"
        );

        addStatus(
            1,
            "Marque maudite",
            "Ton prochain achat coûte 25 % plus cher.",
            "curse"
        );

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
// TIRAGE D'UNE RARETÉ
// ==========================================

function drawEvent(positive) {

    const tiers = createEventPool(positive);

    // Les raretés sans événement disponible
    // sont retirées du tirage.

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
// TIRAGE DU PARCHEMIN
// ==========================================

function nextRound() {

    if (!activeScreen("reveal")) return;

    const random = Math.random();

    currentEvent = null;

    // 30 % de bonus

    if (random < EVENT_CHANCE) {

        if (bonusEnabled) {

            currentEvent = drawEvent(true);
        }

        // 30 % de malus

    } else if (random < EVENT_CHANCE * 2) {

        if (malusEnabled) {

            currentEvent = drawEvent(false);
        }
    }

    // Aucun événement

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
        rival.name + ", détourne le regard !"
    );

    if ($("mysteryLabel")) {

        write(
            "mysteryLabel",
            "Quel sera ton destin ?"
        );
    }

    $("mysteryScroll").classList.remove("opening");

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

    $("mysteryScroll").classList.add("opening");

    const delay = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches ? 0 : 650;

    setTimeout(() => {

        opening = false;

        const event = currentEvent;

        // Vérification du Susanoo

        const blocked =
            !event.positive && winner.shield;

        if (blocked) {

            winner.shield = false;
        }

        // Type de l'événement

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

        // Nom de l'événement

        write("eventName", event.name);

        write(
            "eventDescription",
            event.description
        );

        // Rareté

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

        // Application de l'effet

        let result;

        if (blocked) {

            result =
                "Ton Susanoo a absorbé le malus !";

        } else {

            result = event.apply();
        }

        // Les techniques nécessitant un choix
        // ouvrent leur propre écran.

        if (!choosing) {

            displayEventResult(result);
        }

    }, delay);
}

// ==========================================
// AFFICHAGE DU RÉSULTAT DE L'ÉVÉNEMENT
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

    // Enregistrement dans l'historique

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
// PASSAGE À LA MANCHE SUIVANTE
// ==========================================

function advanceRound() {

    const fullTeam = players.some(player => {

        return player.team.length >= TEAM_SIZE;
    });

    // Vérification après application de l'effet

    if (fullTeam) {

        finishGame();

        return;
    }

    // Hiraishin permet de modifier le premier joueur

    if (forcedStarter !== null) {

        starter = forcedStarter;

    } else {

        starter = 1 - starter;
    }

    forcedStarter = null;

    currentEvent = null;

    round++;

    prepareRound();
}

// ==========================================
// OUVERTURE DE L'INVENTAIRE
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

    if ($("inventoryError")) {

        write("inventoryError", "");
    }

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

            reason = "La carte est déjà visible.";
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

        // ==================================
        // SHARINGAN
        // ==================================

        case "Sharingan":

            if (!isCardHidden()) return;

            revealed = true;

            player.inventory.splice(index, 1);

            closeInventory();

            break;

        // ==================================
        // BYAKUGAN
        // ==================================

        case "Byakugan":

            if (deck.length < 2) return;

            player.inventory.splice(index, 1);

            showByakugan();

            break;

        // ==================================
        // KAMUI
        // ==================================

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

// ==========================================
// FERMETURE DE L'INVENTAIRE
// ==========================================

function closeInventory() {

    openTurn(true);
}

// ==========================================
// CRÉATION D'UNE CARTE SÉLECTIONNABLE
// ==========================================

function createSelectionCard(character, callback) {

    const card = document.createElement(
        callback ? "button" : "div"
    );

    card.className = "pick";

    const image =
        createCharacterImage(character);

    const name = document.createElement("p");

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
// SÉLECTION DE PERSONNAGES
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

    if ($("selectionTechnique")) {

        write(
            "selectionTechnique",
            RARITIES[currentEvent.level]
        );
    }

    if ($("cancelSelectionButton")) {

        $("cancelSelectionButton").hidden = true;
    }

    const container = $("selectionList");

    container.replaceChildren();

    list.forEach(character => {

        const card = createSelectionCard(

            character,

            selected => {

                if (!activeScreen("characterSelection")) {
                    return;
                }

                callback(selected);
            }
        );

        container.appendChild(card);
    });

    showScreen("characterSelection");
}

// Les choix du Rinnegan et d'Amenotejikara
// sont obligatoires.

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

                "Choisis le ninja adverse à récupérer.",

                rival.team,

                enemyCharacter => {

                    const myIndex =
                        winner.team.indexOf(myCharacter);

                    const enemyIndex =
                        rival.team.indexOf(enemyCharacter);

                    if (myIndex === -1 || enemyIndex === -1) {
                        return;
                    }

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

    const availableCharacters = deck.slice(-5);

    showCharacterSelection(

        "Choisis gratuitement un ninja parmi cinq.",

        availableCharacters,

        character => {

            const index = deck.indexOf(character);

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

        // Compléter les équipes incomplètes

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
// HISTORIQUE DES ÉVÉNEMENTS
// ==========================================

function displayEventHistory() {

    const container = $("eventHistory");

    container.replaceChildren();

    $("eventHistoryPanel").hidden =
        eventHistory.length === 0;

    eventHistory.forEach(event => {

        const line = document.createElement("p");

        line.textContent = event;

        container.appendChild(line);
    });
}

// ==========================================
// AFFICHAGE DES ÉQUIPES FINALES
// ==========================================

function displayResults() {

    const teams = $("finalTeams");

    teams.replaceChildren();

    players.forEach((player, index) => {

        const team = document.createElement("div");

        team.className = "team";

        const title = document.createElement("h3");

        title.className =
            index === 0 ? "red" : "blue";

        title.textContent = player.name;

        team.appendChild(title);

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

                price.textContent = "🎲 Aléatoire";

            } else if (character.price === 0) {

                price.textContent = "Gratuit";

            } else {

                price.textContent =
                    character.price + " M";
            }

            info.append(name, price);

            member.append(image, info);

            team.appendChild(member);
        });

        const budget = document.createElement("p");

        budget.textContent =
            player.budget + " M restants";

        team.appendChild(budget);

        teams.appendChild(team);
    });

    showScreen("results");
}