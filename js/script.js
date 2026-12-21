// ==========================================
// CONSTANTES
// ==========================================

const INITIAL_BUDGET = 500;
const TEAM_SIZE = 5;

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

let winner = null;
let forcedStarter = null;

let eventHistory = [];

let revealed = false;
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


// ==========================================
// NOMBRE DE JOUEURS
// ==========================================

function setCount(count) {

    if (![2, 3, 4].includes(count)) return;

    playerCount = count;
    $("setup").setAttribute("data-count",String(count));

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
// Décor de Konoha au crépuscule. Aucun tirage aléatoire du jeu.
(()=> {
    const root=document.getElementById("leaves");
    if(!root)return;
    const css=document.createElement("style");
    css.textContent=`
 .app{background:#151e3b!important}
 .app #home{background:transparent!important}
 .app #transition{background:radial-gradient(ellipse at center,#5e042930,#080919aa)!important}
 .app #leaves,.app:has(#transition.active) #leaves{
   display:block;position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0;opacity:1;
   background:linear-gradient(#17234a,#20294a 68%,#10182e);isolation:isolate;
 }
 #leaves .kv-scene{position:absolute;left:0;top:0;width:100%;height:100%;container-type:size;overflow:hidden}
 #leaves .kv-land{position:absolute;top:0;left:0;width:100%;aspect-ratio:941/1672;background:url("images/konoha-crepuscule.webp") center/100% 100% no-repeat}
 @supports(height:1cqh){
   #leaves .kv-land{top:clamp(-35cqw,calc((100cqh - 177.68cqw)*.26),0px)}
   @container (aspect-ratio < 941/1672){
     #leaves .kv-land{mask-image:linear-gradient(black 84%,transparent);-webkit-mask-image:linear-gradient(black 84%,transparent)}
   }
 }
 #leaves .kv-scene:after{content:"";position:absolute;inset:0;background:linear-gradient(#0610360a,transparent 40%,#08102b35);box-shadow:inset 0 0 36px #0b123550}
 #leaves .kv-light{position:absolute;transform-origin:50% 0;animation:kv-swing 5.4s ease-in-out infinite alternate}
 #leaves .kv-light.a{left:1.29%;top:19.8%;width:12.42%;height:11.91%}
 #leaves .kv-light.b{left:86.37%;top:34.12%;width:9.95%;height:9.53%;animation-duration:4.5s;animation-delay:-3s}
 #leaves .kv-light svg{width:100%;height:100%;display:block;overflow:visible}
 #leaves .kv-light:before{content:"";position:absolute;inset:-23% -64% -28%;border-radius:50%;background:radial-gradient(ellipse,#ffb63775,transparent 69%);animation:kv-ember 3.1s ease-in-out infinite alternate}
 #leaves .b:before{animation-delay:-2s}
 @keyframes kv-swing{from{transform:rotate(-1.9deg)}to{transform:rotate(2.2deg)}}
 @keyframes kv-ember{from{opacity:.46}to{opacity:.94}}
 #leaves .kv-haze{position:absolute;left:24%;width:48%;height:7%;top:5%;opacity:.31;animation:kv-cloud 39s ease-in-out infinite alternate}
 #leaves .kv-haze.second{top:11.4%;left:40%;opacity:.38;animation-duration:53s;animation-delay:-28s}
 @keyframes kv-cloud{from{transform:translateX(-37%)}to{transform:translateX(32%)}}
 #leaves .kv-petal{position:absolute;top:-4%;width:var(--size);height:108%;animation:kv-fall var(--time) linear var(--lag) infinite}
 #leaves .kv-petal i{position:absolute;width:100%;aspect-ratio:1.62;background:linear-gradient(155deg,#fff3ea,#ffaabf 57%,#dc689e);border-radius:88% 14% 72% 22%;clip-path:polygon(0 0,77% 0,74% 27%,100% 6%,100% 100%,0 100%);animation:kv-turn var(--spin) ease-in-out var(--lag) infinite alternate;box-shadow:0 0 3px #ef809a60}
 @keyframes kv-fall{0%{transform:translate(0,0);opacity:0}9%{opacity:.9}44%{transform:translate(17px,44%)}78%{opacity:.78}100%{transform:translate(-12px,100%);opacity:0}}
 @keyframes kv-turn{0%{transform:translateX(-8px) rotate(6deg) rotateX(15deg)}45%{transform:translateX(13px) rotate(130deg) rotateX(78deg)}100%{transform:translateX(-14px) rotate(255deg) rotateX(168deg)}}
 #leaves .kv-fly{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff7b2;box-shadow:0 0 4px 1px #ffde67,0 0 10px 3px #ff9b32a6;animation:kv-flight var(--time) ease-in-out var(--lag) infinite}
 @keyframes kv-flight{0%,100%{transform:translate(0,0);opacity:0}24%{transform:translate(13px,-18px);opacity:.75}54%{transform:translate(-6px,-32px);opacity:.23}76%{transform:translate(-16px,-11px);opacity:.88}}
 @media(prefers-reduced-motion:reduce){
   #leaves .kv-scene *,#leaves .kv-scene *:before{animation:none!important}
   #leaves .kv-scene .kv-land>* ,#leaves .kv-fly,#leaves .kv-petal{display:none}
 }
 body:has(dialog[open]) #leaves .kv-scene *,body:has(dialog[open]) #leaves .kv-scene *:before{animation-play-state:paused}
 `;
    document.head.append(css);
    root.setAttribute("aria-hidden","true");
    root.replaceChildren();
    function layer(parent,cls){
        const n=document.createElement("div");n.className=cls;parent.append(n);return n;
    }
    const stage=layer(root,"kv-scene"),land=layer(stage,"kv-land");
    for(const key of ["a","b"]){
        const light=layer(land,"kv-light "+key);
        const ribs=Array.from({length:16},(_,i)=>{
            const y=35+i*8.6;
            return '<path d="M3 '+y+' Q55 '+(y-13+i*1.65)+' 107 '+y+'"/>';
        }).join("");
        light.innerHTML='<svg aria-hidden="true" viewBox="0 0 110 188"><defs><radialGradient id="kvSun'+key+'" cx=".49" cy=".55" r=".56"><stop stop-color="#fffad0"/><stop offset=".53" stop-color="#ffbf46"/><stop offset=".86" stop-color="#fa853b"/><stop offset="1" stop-color="#db5021"/></radialGradient><clipPath id="kvCut'+key+'"><rect x="4" y="26" width="102" height="146" rx="46"/></clipPath></defs>'+
            '<path fill="#241524" d="M52 0h6v21h22v15H30V21h22zM33 161h45v18Q55 191 33 179Z"/><rect x="4" y="26" width="102" height="146" rx="46" fill="url(#kvSun'+key+')" stroke="#552225" stroke-width="2"/><g clip-path="url(#kvCut'+key+')" fill="none" stroke="#a53c21" opacity=".68">'+ribs+'</g><path stroke="#ffbd54" opacity=".7" d="M32 24h46M36 179Q55 186 75 179"/></svg>';
    }
    for(const cls of ["kv-haze","kv-haze second"]){
        layer(land,cls).innerHTML='<svg viewBox="0 0 340 75" fill="#ffbba3"><path d="M0 59l61-9 42-16-17 12 36-8 33-20-12 13 48-9-17 7 60-6-81 19-22-2-44 13zM135 56l80-17 72-12-28 8 77-6-93 15zM15 71l46-7 58-3-48 9Z"/></svg>';
    }
    for(let i=0;i<13;i++){
        const petal=layer(stage,"kv-petal");petal.append(document.createElement("i"));
        petal.style.left=(3+i*37%94)+"%";
        petal.style.setProperty("--size",(6+i*7%6)+"px");
        petal.style.setProperty("--time",(12+i*5%9)+"s");
        petal.style.setProperty("--spin",(2+i*.11)+"s");
        petal.style.setProperty("--lag",(-i*1.39-.6)+"s");
    }
    for(let i=0;i<12;i++){
        const fly=layer(stage,"kv-fly");
        fly.style.left=(i%2?76+i*5%21:4+i*5%21)+"%";
        fly.style.top=(38+i*13%54)+"%";
        fly.style.setProperty("--time",(5+i*.32)+"s");
        fly.style.setProperty("--lag",(-i*1.13)+"s");
    }
})();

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
    return {name, budget: INITIAL_BUDGET, team: [], inventory: [], shield: false};
}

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

    // Mélange des personnages

    deck = shuffle(characters);

    // Premier joueur aléatoire

    starter = Math.floor(
        Math.random() * players.length
    );

    // Réinitialisation

    round = 1;


    forcedStarter = null;

    winner = null;


    revealed = false;

    eventHistory = [];

    passed.clear();

    $("finalTeams").replaceChildren();
    $("eventHistory").replaceChildren();

    $("eventHistoryPanel").hidden = true;

    prepareRound();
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

// Les notes appartiennent au portrait affiché, même sous Genjutsu.
function enableAuctionFlip(card,shown){
    const values=KageDuels.stats(shown).slice();
    const names=KageDuels.cats,tones=KageDuels.hues;
    let back=null,showStats=false;
    const part=(tag,style,text)=>{
        const el=document.createElement(tag);
        el.className=style;
        if(text!==undefined)el.textContent=text;
        return el;
    };
    card.type="button";
    function announce(){
        card.setAttribute("aria-pressed",String(showStats));
        card.setAttribute("aria-label",showStats
            ? names.map((name,i)=>name+" "+values[i]+" sur 100").join(", ")+". Revoir le portrait"
            : "Voir les statistiques du ninja");
    }
    announce();
    card.onclick=()=>{
        if(!back){
            back=part("span","kf-back");
            back.setAttribute("aria-hidden","true");
            const title=part("span","kf-title","Statistiques");
            title.append(part("small","","SUR 100"));back.append(title);
            names.forEach((name,i)=>{
                const row=part("span","kf-row");
                row.style.setProperty("--tone",tones[i]);
                const bar=part("span","kf-bar"),fill=part("i","");
                fill.style.width=values[i]+"%";
                bar.append(fill);
                row.append(part("span","",name),part("b","",values[i]),bar);
                back.append(row);
            });
            back.append(part("span","kf-return","↻  Revoir le portrait"));
            card.append(back);
            void back.offsetWidth;
        }
        showStats=!showStats;announce();
    };
}
function displayCard(
    containerId,
    hidden = false
) {

    const container = $(containerId);

    container.replaceChildren();

    const card =
        document.createElement(!hidden && containerId==="cardContainer" ? "button" : "div");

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

        if (containerId === "cardContainer") {
            image.alt = "Ninja de l’enchère";
            card.classList.add("portrait-enchere");
            card.appendChild(image);
            enableAuctionFlip(card,currentCharacter);
        } else {
            const name = document.createElement("div");
            name.className = "card-name";
            name.textContent = currentCharacter.name;
            card.append(image, name);
        }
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

    // Les effets de perte peuvent épuiser une pioche de taille minimale.
    const occupied = new Set(players.flatMap(p=>p.team.map(c=>c.image)));
    const reserves = shuffle(characters.filter(c=>!occupied.has(c.image)));
    for(const p of players){
        while(p.team.length<TEAM_SIZE && reserves.length){
            const c=reserves.pop();
            if(occupied.has(c.image))continue;
            occupied.add(c.image);
            p.team.push({...c,price:0,random:true});
        }
    }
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

// Ne créer les portraits et le journal qu'après une demande explicite.
function displayResults(){
    KageDuels.mount();
    if (!$("kb-rosters")){
        const panel=document.createElement("div");
        panel.id="kb-sealed";
        panel.innerHTML='<svg viewBox="0 0 200 110" aria-hidden="true"><defs><g id="kb-back"><rect x="-33" y="-44" width="66" height="88" rx="7" fill="#0b142e" stroke="#ebad4f" stroke-width="2"/><rect x="-28" y="-39" width="56" height="78" rx="4" fill="#1c3051" stroke="#eab65e"/><path d="M0-37L26 0 0 37-26 0Z" stroke="#bb925a" fill="#0f1b36"/><circle r="20" stroke="#f7cf81" fill="none" stroke-dasharray="3 3"/></g></defs><use href="#kb-back" transform="translate(52 60) rotate(-14)"/><use href="#kb-back" transform="translate(148 60) rotate(14)"/><use href="#kb-back" transform="translate(100 48)"/><g transform="translate(100 48)" fill="#ffcf72"><path d="M-9-2v-5a9 9 0 0 1 18 0v5" stroke="#ffcf72" stroke-width="4" fill="none"/><rect x="-13" y="-3" width="26" height="18" rx="4"/><path d="M0 1a3 3 0 1 0 .1 6L2 11h-4l1-5" fill="#141932"/></g></svg><h3>Équipes secrètes</h3><p>Lancez les duels pour garder la surprise ou révélez les équipes à tout le monde.</p>';
        const toggle=document.createElement("button");
        toggle.id="kb-rosters";toggle.type="button";toggle.className="btn-secondary";
        toggle.setAttribute("aria-controls","finalTeams eventHistoryPanel");
        toggle.onclick=()=>setRosters($("finalTeams").hidden);
        $("kd-start").before(panel);
        $("finalTeams").before(toggle);
        const css=document.createElement("style");
        css.textContent=`
        #results [hidden]{display:none!important}
        #results.active:has(#finalTeams[hidden]){justify-content:center;gap:clamp(7px,1.55dvh,18px);padding-block:clamp(20px,4dvh,45px)}
        #kb-sealed{width:100%;padding:clamp(10px,2dvh,24px) 5%;border-radius:14px;border:1px solid #ffc96d;color:#fff1d5;background:radial-gradient(ellipse at 50% 10%,#33476b,#0c152df5 80%);box-shadow:0 7px 24px #03061899,inset 0 0 0 4px #10162c}
        #kb-sealed svg{display:block;width:min(57%,25dvh);margin:0 auto 7px;filter:drop-shadow(0 4px 5px #050b1e)}
        #results #kb-sealed h3{font:400 clamp(24px,4.1dvh,34px)/1 Bangers,Impact,sans-serif;color:#ffdc92;letter-spacing:1px}
        #results #kb-sealed p{margin:7px auto 0;max-width:34ch;line-height:1.2;font-size:clamp(16px,2.55dvh,20px);text-wrap:balance}
        #results #kb-rosters{border:1px solid #f6be59;color:#ffe7b5;background:linear-gradient(115deg,#283b60,#111934);box-shadow:0 3px #090b18;font-size:clamp(19px,3dvh,26px)}
        #results #kd-start{margin:2px 0}
        @media(max-height:540px){#kb-sealed svg{display:none}#results.active:has(#finalTeams[hidden]){gap:5px;padding-block:16px}#results #kb-sealed p{font-size:15px}}
        `;
        document.head.append(css);
    }
    setRosters(false);
    showScreen("results");
}
function setRosters(visible){
    const teams=$("finalTeams"),panel=$("eventHistoryPanel"),toggle=$("kb-rosters");
    const legend=$("results").querySelector(".subtitle");
    if(legend)legend.hidden=!visible;
    teams.hidden=!visible;
    $("kb-sealed").hidden=visible;
    toggle.textContent=visible?"Masquer les équipes":"Voir les équipes";
    toggle.setAttribute("aria-expanded",String(visible));
    panel.open=false;panel.hidden=true;
    $("eventHistory").replaceChildren();
    teams.replaceChildren();
    if(visible){renderRosters();displayEventHistory()}
}

function renderRosters() {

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

var openMyTeam;
var prepareRound,openTurn,openInventory,placeBid,passBid,nextRound,updateBidButton;
// Préparation de partie · les quatre éléments
;(()=>{
    const root=document.getElementById("setup");
    if(!root?.querySelector(".parchment"))return;
    const css=document.createElement("style");
    css.textContent=`#setup.active{--ks-gap:clamp(9px,1.8dvh,18px);--ks-row:clamp(43px,7.3dvh,62px);--ks-edge:#ffcf68;--ks-white:#fff2d0;display:flex;align-items:center;justify-content:center;padding:max(18px,env(safe-area-inset-top)) 5% max(7px,env(safe-area-inset-bottom));gap:clamp(6px,1.45dvh,15px);color:var(--ks-white);min-height:100vh;min-height:100dvh;height:auto}
#setup.active>*{flex:none}
#setup :is(svg,.ks-pen,.emblem,.ks-corner,.ks-brush){pointer-events:none}
#setup svg{display:block;width:100%;height:100%}
#setup .banner{position:relative;isolation:isolate;margin:clamp(16px,4dvh,44px) 0 auto;width:106%;padding:clamp(17px,3.4dvh,32px) 0 clamp(14px,2.5dvh,22px);border:none;background:none;box-shadow:none;transform:rotate(-.8deg);filter:drop-shadow(0 4px 4px #08081299)}
#setup .ks-brush{position:absolute;inset:0;z-index:-1;color:#09132b}
#setup .banner h2{font:400 clamp(22px,min(8.4vw,4.9dvh),44px)/1.04 Bangers,Impact,sans-serif;text-transform:uppercase;color:var(--ks-white);letter-spacing:.035em;text-shadow:1px 3px #070917,0 0 8px #030613;transform:skew(-5deg)}
#setup .headband{top:-11%;width:22%;max-width:96px;aspect-ratio:3.1;height:auto;padding:0;border:2px solid #211732;box-shadow:inset 0 1px white,inset 0 -2px #644c5a88,0 3px 5px #050514aa;background:linear-gradient(115deg,#746d85,#fff 32%,#a5a0b1 56%,#ccc8d4 78%,#797087)}
#setup .headband span{display:block;width:100%;height:100%}
#setup .parchment{position:relative;display:flex;flex-direction:column;gap:var(--ks-gap);padding:clamp(12px,2.45dvh,24px) 4%;width:100%;color:var(--ks-white);background:radial-gradient(ellipse at 50% -45%,#324570 0%,transparent 63%),linear-gradient(125deg,#070f23fa,#111e3afa 54%,#080e21fc);border:2px solid var(--ks-edge);border-radius:6px;box-shadow:0 2px 0 2px #532d16,0 8px 22px #010419ac,inset 0 0 0 2px #09091b,inset 0 0 0 3px #b88b448c,inset 0 0 20px #04091a}
#setup .parchment:before,#setup .parchment:after{position:absolute;top:4px;bottom:auto;width:26%;height:24%;left:4px;border:0;box-shadow:none;pointer-events:none;background:repeating-radial-gradient(circle at 14px 20px,transparent 0 3px,#567dcc42 4px 5px,transparent 6px 7px) 0 0/28px 20px;mask-image:linear-gradient(135deg,#000,transparent 55%);border-radius:0}
#setup .parchment:after{left:auto;right:4px;transform:scaleX(-1)}
#setup .ks-corner{position:absolute;display:block;width:clamp(20px,6.3vw,31px);aspect-ratio:1;left:-5px;top:-5px;filter:drop-shadow(1px 2px 1px #0b0e18)}
#setup .ks-c1,#setup .ks-c3{left:auto;right:-5px;scale:-1 1}
#setup .ks-c2,#setup .ks-c3{top:auto;bottom:-5px;transform:scaleY(-1)}
#setup .player-count{width:100%;padding:0;position:relative}
#setup legend{width:100%;text-transform:uppercase;font:italic 800 clamp(16px,2.7dvh,23px)/1.08 "Barlow Condensed",Arial,sans-serif;letter-spacing:.055em;color:#ffdf8b;text-shadow:1px 2px 2px #080913;margin:0 auto var(--ks-gap)}
#setup legend:before,#setup legend:after,#setup>.btn-secondary:before,#setup>.btn-secondary:after{content:"";display:inline-block;width:12%;height:2px;margin:0 3%;background:linear-gradient(90deg,transparent,#ffdb70);vertical-align:middle}
#setup legend:after,#setup>.btn-secondary:after{transform:scaleX(-1)}
#setup .modes{display:flex;gap:2.4%}
#setup .modes button,#setup .player-input input{background:linear-gradient(170deg,#2f426c,#111e3e 49%,#08112b);border:1.5px solid #ffcf6c;border-radius:10px;color:var(--ks-white);box-shadow:inset 0 1px 2px #fff3,inset 0 -1px 0 #bf7012,0 4px 6px #040717b0}
#setup .modes button{display:flex;align-items:center;justify-content:center;gap:9%;height:calc(var(--ks-row)*.92);font:italic 800 clamp(23px,4.2dvh,36px)/1 "Barlow Condensed",sans-serif;padding:0;transition:color .16s,box-shadow .18s,transform .15s}
#setup .modes button span{width:31%;height:55%}
#setup .modes button[aria-pressed=true]{background:radial-gradient(ellipse at 40% 0,#ffed79,transparent 60%),linear-gradient(155deg,#ffba00,#ff6707);color:#180e25;border-color:#fff2a5;box-shadow:inset 0 0 0 2px #ff8a05,0 0 0 1px #ffad23,0 0 13px #ff85088c}
#setup .player-input{position:relative;display:flex;align-items:center;height:var(--ks-row);width:100%;padding:0 0 0 calc(var(--ks-row)*.48)}
#setup .player-input[hidden]{display:none}
#setup .player-input input{padding:0 36px 0 calc(var(--ks-row)*.77);height:86%;font:italic 800 clamp(17px,3dvh,25px)/1 "Barlow Condensed",Arial,sans-serif;caret-color:#ffb62a}
#setup .player-input input::placeholder{color:#fff2d6;opacity:1}
#setup .player-input input:focus{outline:2px solid #fff3ae;outline-offset:1px;box-shadow:0 0 13px #ffc75b4a}
#setup .ks-pen{display:block;width:6%;max-width:22px;position:absolute;right:4%;color:#ffda77}
#setup .emblem{position:absolute;left:0;top:0;width:var(--ks-row);height:var(--ks-row);color:var(--glow);border:2px solid transparent;background:radial-gradient(circle at 50% 55%,var(--glow),#11112b 80%) padding-box,conic-gradient(#ffe5a1,#703800,#ffd459,#fff9ca,#b57622,#ffe5a1) border-box;box-shadow:0 2px 5px #030511,inset 0 0 0 2px #191323,inset 0 0 6px 4px #080e25;isolation:isolate}
#setup .red{--glow:#ed1813}
#setup .blue{--glow:#0063ee}
#setup .green{--glow:#00874e}
#setup .purple{--glow:#7e26d7}
#setup .emblem span{display:block;width:85%;height:85%;filter:drop-shadow(0 0 4px var(--glow))}
#setup .rules{position:relative;display:flex;justify-content:space-evenly;align-items:center;background:linear-gradient(90deg,transparent,#fed676 41%,transparent 47% 53%,#fed676 59%,transparent) top center/100% 1px no-repeat;border:0;padding:calc(var(--ks-gap)*.86) 0 0;font:italic 700 clamp(14px,2.25dvh,19px)/1.15 "Barlow Condensed",sans-serif;letter-spacing:0}
#setup .rules:after{content:"✦";position:absolute;top:0;left:50%;transform:translate(-50%,-50%);color:#ffce60;font-size:1.12em}
#setup .rules>span{display:grid;grid-template-columns:33% auto;column-gap:6%;align-items:center;justify-content:center;width:50%;text-align:left}
#setup .rules>span+span{border-left:1px solid #f6bf59}
#setup .rules>span>span{grid-row:span 2;color:#ffdb7a;height:clamp(30px,5.3dvh,50px)}
#setup .rules b{font-size:clamp(19px,min(6vw,3.5dvh),31px);color:#ffda72;text-shadow:1px 2px 1px black;white-space:nowrap}
#setup .import-section{width:100%;color:#fff1d6}
#setup summary{display:flex;align-items:center;justify-content:center;gap:4%;list-style:none;background:linear-gradient(#1c2b4c,#0b142c);border:1px solid #cca450;border-radius:36px;font:700 clamp(14px,min(4.18vw,2.3dvh),18px)/1.15 "Barlow Condensed",Arial,sans-serif;padding:6px 2%;min-height:clamp(34px,5dvh,44px)}
#setup summary::-webkit-details-marker{display:none}
#setup summary:before{content:"";width:10px;height:15px;border:2px solid #ffcc54;border-radius:2px;transform:rotate(12deg);box-shadow:-4px 2px #111f3a,-6px 2px #ffcc54}
#setup summary:after{content:"";width:8px;height:8px;border-right:3px solid #ffcc54;border-top:3px solid #ffcc54;transform:rotate(45deg)}
#setup details[open] summary:after{transform:rotate(135deg)}
#setup #setupError{color:#ffb9a5}
#setup>.btn-primary{width:98%;margin-top:clamp(4px,1.2dvh,16px);min-height:clamp(45px,8dvh,73px);font:400 clamp(23px,min(7.7vw,4.6dvh),39px)/1 Bangers,Impact,sans-serif;letter-spacing:.05em;text-transform:uppercase;border:3px solid #151025;box-shadow:inset 0 0 0 2px #ffc239,inset 0 0 12px #ffda32,0 5px 7px #090b17;background:radial-gradient(ellipse at 50% 95%,#bc2400,transparent 76%),linear-gradient(135deg,#ffcb12,#ff7205 46%,#ff9a07);text-shadow:2px 3px #6b1703}
#setup>.btn-primary:after{content:" »";color:#ffe492}
#setup>.btn-secondary{color:#fff0cb;font:400 clamp(18px,3dvh,26px)/1 Bangers,Impact,sans-serif;border:0;box-shadow:none;background:transparent;letter-spacing:.06em;text-shadow:1px 2px #040a1d;min-height:35px;padding:3px}
#setup>.btn-secondary:before{content:"";width:16%}
#setup>.btn-secondary:after{width:16%}
#setup button:active{transform:scale(.975)}
#setup[data-count="4"]{--ks-gap:clamp(6px,1.35dvh,14px);--ks-row:clamp(42px,6.95dvh,60px)}
#setup[data-count="4"] .banner{margin-top:14px}
@media(max-height:620px){
 #setup.active{gap:5px;padding-block:10px;--ks-gap:6px;--ks-row:42px}
 #setup.active .banner{margin-top:10px;padding:13px 0 9px}
 #setup .parchment{padding-block:10px}
 #setup>.btn-primary{margin-top:3px}
 #setup legend:before,#setup legend:after{width:8%}
}
@media(max-height:520px) and (min-width:430px){
 #setup.active .parchment{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
 #setup.active .parchment .player-input{grid-column:auto}
 #setup.active .player-input input{padding-right:6px}
 #setup .ks-pen{display:none}
}
@media(prefers-reduced-motion:no-preference){
 #setup.active .player-input{animation:ksRow .24s ease-out both}
 #setup.active .red svg{animation:ksFire 1.6s ease-in-out alternate infinite;transform-origin:50% 85%}
 #setup.active .blue svg{animation:ksWave 3s ease-in-out alternate infinite}
 #setup.active .green svg{animation:ksWind 2.6s ease-in-out alternate infinite}
 #setup.active .purple svg{animation:ksBolt 2s ease-in-out alternate infinite}
}
@keyframes ksRow{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes ksFire{from{transform:scale(.96,.91) rotate(-3deg)}to{transform:scale(1,1.04) rotate(3deg)}}
@keyframes ksWave{from{transform:rotate(-12deg)}to{transform:rotate(13deg)}}
@keyframes ksWind{from{transform:translateX(-4%)}to{transform:translateX(6%)}}
@keyframes ksBolt{from{filter:drop-shadow(0 0 1px #eca8ff)}to{filter:drop-shadow(0 0 5px #eca8ff)}}
#setup.active .banner{margin-bottom:clamp(14px,10dvh,110px)}
#setup.active[data-count="3"] .banner{margin-bottom:4dvh}
#setup.active[data-count="4"] .banner,#setup.active:has(details[open]) .banner{margin-bottom:0}
#setup.active:has(details[open]){justify-content:flex-start}
#setup.active .import-section[open]{padding-bottom:4px}
#setup .import-section .btn-secondary{min-height:36px}
#setup .rules>span>span{display:block}
#setup .modes button span{display:block}
#setup .player-input:focus-within .ks-pen{opacity:.3}
#setup>.btn-secondary{display:flex;justify-content:center;align-items:center;gap:4px}
#setup>.btn-secondary span{height:19px;width:20px;color:#ffda73}
#setup .emblem span{aspect-ratio:1}
#setup .parchment>.ks-corner{z-index:1}
@media(max-height:700px){
 #setup.active .banner{margin-bottom:4dvh}
 #setup.active[data-count="3"] .banner{margin-bottom:1dvh}
 #setup.active[data-count="4"] .banner{margin-bottom:0}
}
@media(max-height:620px){#setup.active .banner{margin-bottom:0}}
@media(max-width:365px){#setup legend{font-size:16px}#setup legend:before,#setup legend:after{width:7%}#setup .rules b{font-size:19px}#setup .rules{font-size:14px}#setup summary{font-size:13px}}
`;
    document.head.append(css);
    const one=s=>root.querySelector(s);
    const icon=(view,d)=>{
        const span=document.createElement("span");
        span.setAttribute("aria-hidden","true");
        span.innerHTML='<svg viewBox="'+view+'" fill="currentColor">'+d+'</svg>';
        return span;
    };
    const brush=(cls)=>{
        const shape=icon('0 0 400 70','<path d="M4 34L37 23 12 23 99 9 74 13 136 6 357 4 337 9 394 11 366 16 400 18 378 29 391 30 368 37 397 36 375 45 388 47 349 54 368 56 298 60 359 61 218 64 96 62 30 67 49 60 6 62 22 51 1 54 26 40 12 42 20 34Z"/><path fill="#ffc05d" d="M0 31L73 12 44 22ZM28 57L94 60 41 60 7 68ZM269 6L376 0 344 6ZM321 58L399 43 364 53Z"/>');
        shape.className=cls;shape.querySelector('svg').setAttribute('preserveAspectRatio','none');return shape;
    };
    one('.banner').prepend(brush('ks-brush'));
    one('.headband').replaceChildren(icon("0 0 88 28",'<path d="M53 8a9 9 0 1 0-7 15c10 0 11-13 2-13-5 0-5 6-1 6M40 22H29l9-13M52 8l7-6" fill="none" stroke="currentColor" stroke-width="2.6"/>'+[6,82].map(x=>[6,14,22].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="2"/><circle fill="white" cx="'+(x-.4)+'" cy="'+(y-.5)+'" r=".82"/>').join('')).join('')));
    function group(n,ninja=false){
        return icon('0 0 '+(n*14+5)+' 26',Array.from({length:n},(_,i)=>{
            const x=i*14+9;
            return '<g transform="translate('+x+' '+(i===1?0:2)+')"><path d="M-8 23Q-7 12 0 12Q7 12 8 23Z"/><circle cy="7" r="5.5"/>'+(ninja?'<path d="M-6 7L-8 2-4 4-3 0 0 2 3 0 4 3 8 2 6 7Z"/><path stroke="#142342" stroke-width="2" d="M-6 7H6"/><circle cy="7" r="1"/>':'')+'</g>';
        }).join(''));
    }
    root.querySelectorAll('.modes button').forEach((b,i)=>{
        b.setAttribute("aria-label",(i+2)+" joueurs");b.prepend(group(i+2));
    });
    const marks=[
        '<path fill="#ff9b0c" d="M30 2C38 20 7 20 15 39Q7 34 10 24C-3 44 14 60 29 60C50 60 66 34 46 19Q51 34 41 36C48 21 36 7 30 2"/> <path fill="#fff684" d="M33 25C39 36 22 37 26 47L20 41Q14 55 31 60Q49 57 43 38Q40 47 35 47Q41 38 33 25"/>',
        '<path fill="#26ccff" d="M59 32C57 10 35 2 18 13C-12 34 14 71 42 56Q54 50 56 40C39 63 11 38 36 26Q45 21 48 31Q52 25 56 30L54 24Z"/><path fill="#e5ffff" d="M8 39C5 11 43-6 58 26L50 21 51 25Q46 17 38 20Q15 25 23 45Q12 29 33 19Q14 21 8 39M14 48Q32 63 48 48Q34 56 14 48"/>',
        '<g fill="none" stroke-linecap="round"><path stroke="#60f8ab" stroke-width="6" d="M8 25H32C48 24 38 3 29 14M5 34H48C63 33 56 14 47 22M14 43H37C51 44 41 61 34 52"/><path stroke="#fffde1" stroke-width="2" d="M8 24H32Q43 23 36 13M6 33H47Q57 33 54 24M17 42H36"/></g>',
        '<path d="M41 3L8 36H26L17 61 56 23H36Z" fill="#c388ff"/><path fill="#fff5ca" d="M41 3L16 32H32L17 61 49 27H31Z"/><path d="M15 9L20 17 11 15 14 23M48 43L51 50 43 48 46 55" fill="none" stroke="#e8c5ff" stroke-width="2"/>'
    ];
    root.querySelectorAll('.player-input').forEach((row,i)=>{
        const crest=row.querySelector('.emblem');
        crest.replaceChildren(icon('0 0 64 64',marks[i]));
        const pen=icon('0 0 24 24','<path d="M3 21l2-6L18 2l4 4L9 19ZM15 5l4 4M5 15l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>');
        pen.className='ks-pen';row.append(pen);
    });
    one(':scope > .btn-secondary').prepend(icon('0 0 24 24','<path fill="none" stroke="currentColor" stroke-width="3" d="M22 12H3M11 4l-8 8 8 8"/>'));
    const rules=one('.rules');
    const money=icon('0 0 64 55','<g stroke="#7d390d" stroke-width="1.4">'+[0,1,2,3,4,5].map(i=>'<path fill="#f39712" d="M5 '+(39-i*5)+'v7a16 6 0 0 0 32 0v-7Z"/><ellipse cx="21" cy="'+(39-i*5)+'" rx="16" ry="6" fill="#ffdd53"/>').join("")+'<circle cx="43" cy="34" r="17" fill="#ffac10"/><circle cx="43" cy="34" r="13" fill="#ffe671"/><path fill="#a94c0a" d="M43 25L46 31 52 34 46 37 43 43 40 37 34 34 40 31Z"/></g>');
    rules.innerHTML='<span><b>'+INITIAL_BUDGET+' M</b>par joueur</span><span><b>'+TEAM_SIZE+' ninjas</b>par équipe</span>';
    rules.children[0].prepend(money);rules.children[1].prepend(group(3,true));
    const panel=one('.parchment');
    for(let i=0;i<4;i++){
        const corner=icon('0 0 32 32','<path d="M2 31V10H22V22H10V2H31" fill="none" stroke="#65320d" stroke-width="5"/><path d="M2 31V10H22V22H10V2H31" fill="none" stroke="#ffda74" stroke-width="3"/>');
        corner.className='ks-corner ks-c'+i;panel.append(corner);
    }
    one('.import-section').addEventListener('toggle',e=>{
        if(e.target.open)e.target.scrollIntoView({block:"nearest"});
    });
})();

// Duels : Ninjutsu, Taijutsu, Genjutsu, Vitesse, Intelligence.
// Les notes sont des choix d'équilibrage modifiables sur 100.
// Cinématique qui se déroule avant l'effet. Aucun nom adverse n'est transmis.
function kageMythic(title){
    if(matchMedia("(prefers-reduced-motion: reduce)").matches||typeof requestAnimationFrame!=="function")return Promise.resolve();
    return new Promise(resolve=>{
        const scene=document.createElement("button");
        scene.className="kc-myth";scene.type="button";
        scene.innerHTML='<small>◆ MYTHIQUE ◆</small><svg aria-hidden="true" viewBox="-100 -100 200 200" fill="none" stroke="currentColor"><circle r="93" stroke-dasharray="8 4"/><circle r="80" stroke-width="3"/><circle r="63"/><circle r="48"/><circle r="31"/><circle r="15" fill="currentColor"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+45*i+')" d="M0-98L9-78L0-55L-9-78Z" fill="#ffa15d"/>').join("")+'</svg><strong></strong><small>Toucher pour passer</small>';
        scene.querySelector("strong").textContent=title;
        const overlay=document.createElement("dialog");
        overlay.className="kc-intro";overlay.style.cssText="padding:0;border:0;background:transparent;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none";
        overlay.append(scene);document.body.append(overlay);
        let timer,done=false;
        const exit=()=>{if(done)return;done=true;clearTimeout(timer);overlay.close();overlay.remove();resolve()};
        scene.onclick=exit;overlay.oncancel=ev=>{ev.preventDefault();exit()};
        overlay.showModal();timer=setTimeout(exit,1400);
    });
}

const KageDuels=(()=>{
    document.head.append(Object.assign(document.createElement("style"),{textContent:"#duels .kc-stage{position:relative;isolation:isolate;cursor:pointer;overflow:hidden;touch-action:manipulation}\n#duels .kc-stage .kd-side{--from:-95%;--glow:#ff6658;animation:kcRush .58s cubic-bezier(.16,.78,.23,1) both;border-color:var(--glow);background:linear-gradient(135deg,#622535,#0e172e 72%);box-shadow:inset 0 0 14px #ff554737}\n#duels .kc-stage .kd-side:nth-child(2){--from:95%;--glow:#53bdff;background:linear-gradient(225deg,#204880,#0e172e 72%);box-shadow:inset 0 0 14px #41aeff44}\n#duels .kc-stage .kd-side strong{color:var(--glow);font-variant-numeric:tabular-nums}\n#duels .kc-fx{position:absolute;width:100%;top:41%;left:0;transform:translateY(-50%);pointer-events:none}\n#duels .kc-vs{position:absolute;top:41%;left:50%;font:400 clamp(40px,12vw,72px)/1 Bangers,Impact,sans-serif;color:#ffdb6b;-webkit-text-stroke:1px #5b251c;text-shadow:2px 4px #1d0d23,0 0 14px #ffad38;animation:kcVersus 1.4s both}\n#duels .kc-stage .kc-spell{animation:kcRune .35s 1.25s both}\n#duels .kc-spell{color:#ffde90;font-size:16px}\n#duels .kc-spell em{display:block;font:500 15px/1.12 \"Barlow Condensed\",sans-serif;color:#ebf0ff;margin-top:3px}\n#duels .kd-duo.kc-done .kd-side{animation:none;transition:filter .38s}\n#duels .kd-duo.kc-done .winner{border-color:#ffde77;box-shadow:inset 0 0 20px #ffac2738,0 0 11px #ffbf53af;background:linear-gradient(#604328,#1b1e36)}\n#duels .kc-done .kd-side:not(.winner){filter:grayscale(1) brightness(.78)}\n@media(prefers-reduced-motion:no-preference){\n #duels .kc-done .winner strong,#duels .kd-score{animation:kcPoint .55s both}\n #duels .kc-stage.kc-kind-1 .kd-duo{animation:kcHit .45s 2.32s both}\n #duels .kc-stage.kc-kind-3 .kd-duo{animation:kcDash 1.45s .9s both}\n #duels .kc-stage.kc-kind-2 .kd-duo{animation:kcShade 2.2s .8s both}\n}\n@keyframes kcRush{from{transform:translateX(var(--from));opacity:.25}to{transform:none;opacity:1}}\n@keyframes kcVersus{0%,18%{opacity:0;transform:translate(-50%,-50%) scale(2)}35%,70%{opacity:1;transform:translate(-50%,-50%) rotate(-9deg)}100%{opacity:0;transform:translate(-50%,-50%) scale(.52)}}\n@keyframes kcRune{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}\n@keyframes kcPoint{0%{transform:scale(.85)}45%{transform:scale(1.1)}100%{transform:none}}\n@keyframes kcHit{0%,100%{transform:none}25%{transform:translate(-5px,2px)}50%{transform:translate(4px,-2px)}80%{transform:translate(-2px,1px)}}\n@keyframes kcDash{0%,100%{opacity:1}20%,68%{opacity:.24}44%{opacity:.85}}\n@keyframes kcShade{50%{filter:brightness(.52) saturate(.65) hue-rotate(-25deg)}}\n.kc-myth{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;border:0;background:radial-gradient(ellipse,#422242fa,#08091bf9);color:#ffe2ac;width:100%;height:100%;cursor:pointer}\n.kc-myth strong{font:400 clamp(28px,8vw,48px)/1.1 Bangers,Impact,sans-serif;letter-spacing:1px}\n.kc-myth small{font:700 17px \"Barlow Condensed\",sans-serif;letter-spacing:2px;color:#ff9c99}\n.kc-myth svg{width:min(60vw,36dvh,240px);color:#ffbc62;filter:drop-shadow(0 0 11px #ff614e9e);animation:kcSeal 1.3s ease-out both}\n@keyframes kcSeal{from{transform:rotate(-95deg) scale(.48);opacity:.3}65%{transform:scale(1.08)}to{transform:none}}\n#kbDialog .ui-panel button.ui-member{width:100%;min-width:0;text-align:left;padding:6px 8px;font-family:inherit;gap:9px}\n#kbDialog .ui-panel button.ui-member>div{min-width:0}\n#kbDialog .ui-panel button.ui-member:after{content:\"\u2304\";color:#ffe09a;font-size:19px}\n#kbDialog .ui-panel button.ui-member[aria-expanded=true]{border-color:#ffd169;background:#263657}\n#kbDialog .ui-panel button.ui-member[aria-expanded=true]:after{transform:rotate(180deg)}\n#kbDialog .kc-stats{background:#0a132a;border:1px solid #826448;border-radius:10px;padding:10px 12px;display:grid;gap:7px}\n#kbDialog .kc-stats[hidden]{display:none!important}\n#kbDialog .kc-stat{display:grid;grid-template-columns:31% 1fr 32px;align-items:center;gap:8px;text-align:left;font-size:16px;color:#fff2d9}\n#kbDialog .kc-stat b{color:var(--h);text-align:right}\n#kbDialog .kc-stat span{height:6px;background:#253456;border-radius:8px}\n#kbDialog .kc-stat i{display:block;height:100%;border-radius:8px;background:var(--h);transform-origin:left}\n@media(prefers-reduced-motion:no-preference){#kbDialog .kc-stat i{animation:kcBar .36s ease-out both}}\n@keyframes kcBar{from{transform:scaleX(0)}to{transform:scaleX(1)}}\n"}));
    const cats=["Ninjutsu","Taijutsu","Genjutsu","Vitesse","Intelligence"];
    const hues=["#ff995a","#73e8b9","#d1a4ff","#78cdff","#ffda71"];
    const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
    const scores=new Map(),assets=new Map();
    for(const line of `A|81 98 36 97 78
Ashura|97 96 60 93 82
Asuma|76 87 55 81 81
Chiyo|87 62 73 65 94
Choji Enfant|59 76 27 48 52
Choji Shippuden|82 93 33 74 65
Deidara|93 61 68 81 85
Fu|85 76 49 90 67
Fugaku|87 82 93 84 91
Gaara Enfant|85 41 45 60 68
Gaara Shippuden|95 57 64 80 90
Gai|35 100 20 100 75
Hagoromo|100 96 97 96 99
Haku|85 74 56 94 81
Hamura|97 98 75 95 94
Han|85 94 41 89 72
Hashirama Edo Tensei|98 95 78 89 93
Hashirama Senju|100 97 81 91 94
Hidan|66 87 32 78 52
Hinata Enfant|51 73 44 68 63
Hinata Shippuden|74 91 59 85 77
Hiruzen Hokage|95 83 82 78 96
Hiruzen Jeune|97 93 84 89 96
Indra|98 91 97 96 93
Ino Enfant|58 48 63 60 71
Ino Shippuden|85 61 82 73 87
Itachi Edo Tensei|94 85 99 91 98
Itachi|92 84 100 90 98
Izuna|90 87 91 91 87
Jiraya|95 91 86 86 92
Kabuto Shippuden|96 89 94 90 97
Kabuto Enfant|78 75 69 79 90
Kaguya|100 94 99 98 77
Kakashi DMS|99 91 94 97 99
Kakashi Enfant|75 76 57 80 90
Kakashi MS|92 86 86 90 98
Kakuzu|91 86 52 80 87
Kankuro Enfant|70 49 42 61 74
Kankuro Shippuden|86 61 58 76 86
Kiba Enfant|61 78 26 82 58
Kiba Shippuden|78 86 37 91 69
Killer Bee|94 95 82 93 79
Kisame|96 92 49 85 84
Konan|92 67 60 84 94
Kurenai Yuhi|69 68 94 76 84
Jubidara|100 98 99 99 96
Madara Edo Tensei|97 97 97 94 96
Mei Terumi|94 73 62 78 87
Minato Edo Tensei|95 90 65 99 99
Minato Namikaze|93 88 62 98 99
Nagato Edo Tensei|98 80 74 79 93
Naruto KCM 1|93 89 45 96 74
Naruto KCM 2|97 94 52 98 81
Naruto Enfant|73 70 21 71 53
Naruto Mode Ermite|92 95 43 90 78
Naruto Six Paths|100 99 66 99 87
Neji Enfant|68 88 51 83 84
Neji Shippuden|79 94 64 91 89
Obito Enfant|64 63 60 65 55
Jubito|99 98 90 97 90
Obito Akatsuki|92 86 94 95 94
Obito Rinnegan|96 89 96 96 95
Onoki|98 69 61 83 95
Orochimaru|96 85 83 85 99
Pain|97 87 71 86 94
Rock Lee Shippuden|16 97 9 97 69
Rock Lee Enfant|11 90 8 93 58
Roshi|91 88 48 84 75
Sakura Shippuden|85 96 60 80 88
Sakura Enfant|49 53 54 54 83
Sasori|94 72 61 82 96
Sasuke EMS|95 91 95 94 91
Sasuke Enfant|77 80 69 85 81
Sasuke Rinnegan|100 97 99 100 96
Shikamaru Enfant|69 47 43 58 98
Shikamaru Shippuden|78 55 45 65 100
Shino Enfant|73 51 50 62 87
Shino Shippuden|89 65 61 74 94
Shisui|91 87 100 99 94
Temari Enfant|78 53 39 68 79
Temari Shippuden|90 67 56 82 90
Tenten Enfant|60 69 32 70 67
Tenten Shippuden|81 82 43 83 80
Tobirama Edo Tensei|96 90 74 96 99
Tobirama Senju|97 92 76 97 99
Tsunade|90 98 63 82 92
Utakata|89 72 57 85 81
Yagura|92 85 74 88 84
Yugito Nii|90 88 53 92 79
Zabuza|84 90 52 81 85
Zetsu|73 58 75 71 95
A Edo Tensei|84 99 35 95 82
Naruto Baryon|95 100 50 100 85`.split("\n")){
        const [name,values]=line.split("|");scores.set(norm(name),values.split(" ").map(Number));
    }
    const filename=c=>norm((c.image||"").split("/").pop().split(/[?#]/)[0].replace(/\.[^.]+$/,""));
    for(const line of `a-quatrieme-raikage|A
Ashura invoque le vent émeraude|Ashura
asuma-sarutobi|Asuma
chiyo|Chiyo
choji-enfant|Choji Enfant
choji-mode-papillon|Choji Shippuden
deidara|Deidara
fu|Fu
fugaku|Fugaku
gaara-enfant|Gaara Enfant
gaara-shippuden|Gaara Shippuden
gai-huitieme-porte|Gai
Hagoromo au lever du soleil|Hagoromo
Haku, masque de chasseur dans la neige|Haku
Hamura sur une crête lunaire|Hamura
han|Han
Hashirama, maître des racines|Hashirama Edo Tensei
hashirama-mode-ermite|Hashirama Senju
hidan-rituel|Hidan
hinata-enfant|Hinata Enfant
hinata-poings-des-lions-jumeaux|Hinata Shippuden
hiruzen-hokage|Hiruzen Hokage
hiruzen-jeune|Hiruzen Jeune
Indra, foudre bleue au-dessus du village|Indra
ino-enfant|Ino Enfant
ino-shippuden|Ino Shippuden
itachi-edo-tensei|Itachi Edo Tensei
itachi-susanoo|Itachi
izuna|Izuna
jiraya-mode-ermite|Jiraya
kabuto-mode-ermite|Kabuto Shippuden
kabuto|Kabuto Enfant
Kaguya dans la glace céleste|Kaguya
kakashi-DMS|Kakashi DMS
kakashi-enfant|Kakashi Enfant
kakashi-mangekyo-sharingan|Kakashi MS
kakuzu|Kakuzu
kankuro-enfant|Kankuro Enfant
kankuro-shippuden|Kankuro Shippuden
kiba-enfant|Kiba Enfant
kiba-shippuden|Kiba Shippuden
killer-bee|Killer Bee
kisame|Kisame
konan|Konan
kurenai-yuhi|Kurenai Yuhi
madara-double-rinnegan|Jubidara
madara-edo-tensei|Madara Edo Tensei
mei-terumi|Mei Terumi
Minato, avatar doré de Kurama|Minato Edo Tensei
minato-namikaze|Minato Namikaze
nagato-edo-tensei|Nagato Edo Tensei
Naruto en mode chakra Kyûbi|Naruto KCM 1
Naruto en mode chakra de Kurama|Naruto KCM 2
naruto-enfant|Naruto Enfant
naruto-mode-ermite|Naruto Mode Ermite
naruto-six-paths|Naruto Six Paths
neji-enfant|Neji Enfant
neji-shippuden|Neji Shippuden
obito-enfant|Obito Enfant
obito-jinchuriki|Jubito
obito-masque-orange|Obito Akatsuki
obito-rinnegan|Obito Rinnegan
onoki|Onoki
orochimaru|Orochimaru
pain|Pain
rock-lee-cinquieme-porte|Rock Lee Shippuden
rock-lee-enfant|Rock Lee Enfant
roshi|Roshi
sakura-byakugo|Sakura Shippuden
sakura-enfant|Sakura Enfant
sasori-marionnette|Sasori
sasuke-EMS|Sasuke EMS
sasuke-enfant|Sasuke Enfant
sasuke-susanoo-indra|Sasuke Rinnegan
shikamaru-enfant|Shikamaru Enfant
shikamaru-shippuden|Shikamaru Shippuden
shino-enfant|Shino Enfant
shino-shippuden|Shino Shippuden
shisui-susanoo|Shisui
temari-enfant|Temari Enfant
temari-shippuden|Temari Shippuden
tenten-enfant|Tenten Enfant
tenten-shippuden|Tenten Shippuden
tobirama-edo-tensei|Tobirama Edo Tensei
tobirama-senju|Tobirama Senju
tsunade-byakugo|Tsunade
utakata|Utakata
yagura|Yagura
yugito-nii|Yugito Nii
Zabuza, démon de la brume|Zabuza
zetsu|Zetsu
Le Troisième Raikage, doigt de foudre|A Edo Tensei`.split("\n")){
        const [path,name]=line.split("|");assets.set(norm(path),scores.get(norm(name)));
    }
    const stats=c=>Array.isArray(c.stats)&&c.stats.length===5&&c.stats.every(x=>Number.isInteger(x)&&x>=0&&x<=100)?c.stats:
        assets.get(filename(c))||scores.get(norm(c.name))||scores.get(filename(c))||[70,70,70,70,70];
    const items=[
        ["Boost de chakra",20,"+5 à ton score."],
        ["Affaiblissement",20,"−5 au score adverse."],
        ["Sharingan",40,"Consulte les notes adverses avant de choisir."],
        ["Substitution",75,"Change de ninja après la révélation."],
        ["Susanoo",75,"Bloque le parchemin adverse, sauf une observation déjà faite."],
        ["Izanagi",125,"Rejoue ce duel. Les ninjas restent disponibles."],
        ["Edo Tensei",125,"Renvoie au combat un ninja déjà utilisé."],
        ["Rinnegan",200,"Choisis la prochaine catégorie parmi celles qui restent."]
    ];
    function newCup(ps){
        const teams=ps.map(p=>({name:p.name,cards:p.team.slice(0,5),money:p.budget,bag:[],points:0,for:0,against:0}));
        const games=[];
        teams.forEach((p,i)=>teams.slice(i+1).forEach(q=>games.push([p,q])));
        if(teams.length===4)[games[1],games[5]]=[games[5],games[1]];
        return {teams,games,index:0,log:[]};
    }
    function outcome(cards,cat,spells,random=Math.random){
        const values=cards.map((c,i)=>stats(c)[cat]+(spells[i]===0?5:0)-(spells[1-i]===1?5:0));
        if(values[0]!==values[1])return {values,w:values[0]>values[1]?0:1,why:""};
        for(let k=1;k<5;k++){
            const j=(cat+k)%5,a=stats(cards[0])[j],b=stats(cards[1])[j];
            if(a!==b)return {values,w:a>b?0:1,why:"Égalité départagée en "+cats[j]+" · "+a+" – "+b};
        }
        return {values,w:random()<.5?0:1,why:"Égalité parfaite · tirage au sort"};
    }
    function standings(c){return c.teams.slice().sort((a,b)=>b.points-a.points||(b.for-b.against)-(a.for-a.against))}
    function tied(a,b){return a.points===b.points&&a.for-a.against===b.for-b.against}
    function record(c,pair,points){
        pair.forEach((p,i)=>{p.for+=points[i];p.against+=points[1-i];if(points[i]===3)p.points+=3});
        c.log.push(pair[0].name+"  "+points[0]+" – "+points[1]+"  "+pair[1].name);c.index++;
    }
    let cup,screen,entry,pair,used,points,order,cat,choices,serial=0;
    const e=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n};
    function btn(label,action,cls="kd-next"){
        const n=e("button",cls,label);n.type="button";let at=serial;
        n.onclick=()=>{if(at===serial&&!n.disabled)action()};return n;
    }
    function page(kicker,title,sub=""){
        serial++;
        screen.replaceChildren();screen.style.setProperty("--kd",hues[cat]||"#ffcd67");
        const h=e("header","kd-head");h.append(e("small","",kicker),e("h2","",title));screen.append(h);
        if(sub)screen.append(e("p","kd-sub",sub));
        const box=e("div","kd-box");screen.append(box);screen.scrollTop=0;
        showScreen("duels");screen.focus?.({preventScroll:true});return box;
    }
    function hand(p,fn){
        const box=page("Choix secret","À toi, "+p.name);
        box.append(e("div","kd-seal","忍"),e("b","","Les autres, détournez le regard !"));
        screen.append(btn("Je suis "+p.name,fn));
    }
    function shop(i=0){
        if(i===cup.teams.length)return match();
        const p=cup.teams[i];hand(p,()=>market(p,i,[]));
    }
    function market(p,i,cart){
        const money=p.money-cart.reduce((a,k)=>a+items[k][1],0);
        const box=page("Marché de combat · "+p.name,"Tes parchemins",money+" M disponibles · "+cart.length+"/2 · Pour tout le tournoi");
        items.forEach(([name,price,desc],k)=>{
            const on=cart.includes(k);
            const b=btn("",()=>market(p,i,on?cart.filter(x=>x!==k):[...cart,k]),"kd-row"+(on?" selected":""));
            b.disabled=!on&&(money<price||cart.length>=2);
            b.append(e("span","",name),e("strong","",(on?"✓ ":"")+price+" M"),e("small","",desc));box.append(b);
        });
        screen.append(btn(cart.length?"Valider mes achats":"Continuer sans achat",()=>{p.money=money;p.bag=cart;shop(i+1)}));
    }
    const score=()=>pair[0].name+"   "+points[0]+" – "+points[1]+"   "+pair[1].name;
    // Les valeurs de usedCats ne changent qu'au tirage, jamais sur un replay.
    let usedCats=[0,0,0,0,0];
    function eligible(counts,last){
        return counts.map((n,j)=>j).filter(j=>j!==last&&counts[j]<2);
    }
    function weighted(counts,last,r=Math.random()){
        const pool=eligible(counts,last),weight=j=>counts[j]?15:30;
        let roll=r*pool.reduce((sum,j)=>sum+weight(j),0);
        return pool.find(j=>(roll-=weight(j))<0)??pool.at(-1);
    }
    const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Effets déterministes, indépendants des tirages et des scores.
    function paint(ctx,t,k){
        const tau=Math.PI*2,cap=x=>Math.max(0,Math.min(1,x));
        const u=cap((t-.68)/1.72),impact=cap((t-2.4)/1.15);
        const sides=["#ff594c","#4bbcff"];
        ctx.clearRect(0,0,600,400);ctx.save();ctx.translate(300,200);
        function stroke(color,width,pts){
            ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;
            pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
        }
        function glow(x,y,r,color){
            const g=ctx.createRadialGradient(x,y,0,x,y,r);
            g.addColorStop(0,"#fffad5");g.addColorStop(.28,color);g.addColorStop(1,color+"00");
            ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
        }
        function ring(r,color,width=2){
            ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
        }
        ctx.lineJoin="round";ctx.lineCap="round";
        ctx.globalAlpha=cap(t*3)*(1-impact);
        if(t<1.05||k===3){
            for(let s of [-1,1]){
                const pts=Array.from({length:19},(_,j)=>[s*(6+j*2)+13*Math.sin(j*8+t*14),j*13-115]);
                stroke(sides[+(s>0)],6,pts);stroke("#fff5d6",1.8,pts);
            }
        }
        if(t>.68&&t<3.55){
            ctx.save();ctx.globalAlpha=cap(u*5)*(1-impact);
            if(k===0){
                for(let i=0;i<2;i++){
                    ctx.save();ctx.translate((i?1:-1)*215*(1-u*u),Math.sin(u*tau)*22*(i?-1:1));
                    glow(0,0,76,sides[i]);ctx.rotate(t*(i?-5:5));
                    for(let j=0;j<5;j++){
                        ctx.rotate(tau/5);ctx.beginPath();ctx.ellipse(0,0,46,14,.2,0,tau);ctx.strokeStyle="#fffbd6aa";ctx.lineWidth=2;ctx.stroke();
                    }ctx.restore();
                }
            }else if(k===1||k===3){
                for(let i=0;i<38;i++){
                    const y=(i*77%340)-170,s=i%2?1:-1,v=(i*41+t*(k===3?690:360))%350;
                    stroke(sides[i%2]+"b0",1+i%4,[[s*(350-v),y],[s*(440-v),y+(k===1?y*.24:3)]]);
                }
                if(k===1){
                    for(let s of [-1,1]){
                        ctx.save();ctx.translate(s*240*(1-u*u*u),0);ctx.scale(s,1);
                        for(let j=0;j<4;j++){ctx.fillStyle=j%2?"#fff2bf":sides[+(s>0)];ctx.fillRect(j*3,-32+j*17,47,14)}
                        ctx.restore();
                    }
                }else{
                    for(let i=0;i<2;i++){
                        const x=Math.sin(u*3*Math.PI)*(i?1:-1)*212;
                        glow(x,0,51,sides[i]);stroke("#fff7dd",4,[[x,0],[x-90*Math.cos(u*3*Math.PI)*(i?1:-1),6]]);
                    }
                }
            }else if(k===2){
                ctx.save();ctx.scale(1,.65+.24*Math.sin(8*t));ctx.fillStyle="#160d27";
                ctx.beginPath();ctx.moveTo(-105,0);ctx.quadraticCurveTo(0,-114,105,0);ctx.quadraticCurveTo(0,114,-105,0);ctx.fill();
                ctx.lineWidth=4;ctx.strokeStyle="#ff5470";ctx.stroke();glow(0,0,56,"#d2133e");ring(34,"#431126",4);ring(10,"#130e20",17);
                ctx.rotate(t*3);for(let j=0;j<6;j++){ctx.rotate(tau/6);stroke("#210d22",6,[[8,18],[0,31],[-8,18]])}ctx.restore();
                for(let i=0;i<12;i++){
                    const x=(i*71+t*170)%680-340,y=(i*83%300)-150,h=Math.sin(i+t*12)*14;
                    stroke("#100d20",5,[[x-18,y-h],[x-7,y-3],[x,y+4],[x+7,y-4],[x+18,y-h]]);
                }
            }else{
                ctx.fillStyle="#0b162dcf";ctx.fillRect(-128,-100,256,200);
                for(let i=0;i<=8;i++){
                    stroke("#ffe99488",1,[[i*32-128,-100],[i*32-128,100]]);
                    stroke("#ffe99488",1,[[-128,i*25-100],[128,i*25-100]]);
                }
                for(let i=0;i<2;i++){
                    const s=i?1:-1;
                    const pts=[[s*112,s*87],[s*112,s*37],[s*48,s*37],[s*48,0],[0,0]];
                    stroke(sides[i],4,pts.slice(0,1+Math.floor(4*u)));const [x,y]=pts[Math.floor(4*u)];glow(x,y,23,sides[i]);
                }
                ctx.rotate(Math.PI/4+t*.4);ctx.strokeStyle="#ffd168";ctx.lineWidth=3;ctx.strokeRect(-25,-25,50,50);
            }
            ctx.restore();
        }
        if(impact>0&&impact<1){
            ctx.globalAlpha=(1-impact)*.94;const r=Math.sqrt(impact);
            glow(0,0,95,"#ffa632");ring(172*r,"#ffdc85",4);ring(160*r,"#fff2b8");
            for(let i=0;i<44;i++){
                ctx.save();ctx.rotate(i*2.4);const x=(100+i%8*29)*r;
                if(k===1&&i%4===0)stroke("#ffeda8",2,[[0,0],[x*.3,14],[x*.65,-12],[x*.8,8],[x,0]]);
                else stroke(i%3?"#ffe798":sides[i%2],2+i%3,[[x,0],[x+8+i%6*5,0]]);
                ctx.restore();
            }
        }
        ctx.restore();
    }
    function showdown(box,duo,values,finish){
        if(reduced()||typeof requestAnimationFrame!=="function")return finish();
        const at=serial,stage=e("div","kc-stage kc-kind-"+cat),canvas=e("canvas","kc-fx");
        canvas.width=600;canvas.height=400;
        const ctx=canvas.getContext?.("2d");
        if(!ctx)return finish();
        const nums=Array.from(duo.children,c=>c.querySelector("strong"));
        nums.forEach(n=>n.textContent="0");
        const vs=e("b","kc-vs","VS");
        stage.append(duo,canvas,vs);box.append(stage);
        const skip=btn("Passer l’animation",end,"kd-alt");
        screen.append(skip);
        let done=false,frame,start;
        function end(){
            if(done||at!==serial)return;
            done=true;cancelAnimationFrame(frame);screen.onclick=null;
            stage.replaceWith(duo);skip.remove();
            nums.forEach((n,i)=>n.textContent=String(values[i]));
            finish();
        }
        function step(now){
            if(done||at!==serial)return;
            if(start===undefined)start=now;
            const t=(now-start)/1000;
            if(t>=4.35)return end();
            paint(ctx,t,cat);
            const f=Math.min(1,Math.max(0,(t-1.5)/2.45));
            nums.forEach((n,i)=>n.textContent=String(Math.round(values[i]*(1-(1-f)**3))));
            frame=requestAnimationFrame(step);
        }
        // L'événement du bouton Révéler ne doit pas passer sa propre animation.
        frame=requestAnimationFrame(now=>{
            if(done||at!==serial)return;
            screen.onclick=end;step(now);
        });
    }

    function match(){
        cat=null;pair=cup.games[cup.index];points=[0,0];used=[new Set(),new Set()];usedCats=[0,0,0,0,0];order=eligible(usedCats,null);
        const box=page("Confrontation "+(cup.index+1)+" / "+cup.games.length,"Arène ninja","Le premier à 3 victoires gagne.");
        box.append(e("div","kd-rival",pair[0].name),e("b","kd-vs","VS"),e("div","kd-rival",pair[1].name));
        screen.append(btn("Tirer la catégorie",draw));
    }
    function draw(forced){
        cat=order.includes(forced)?forced:weighted(usedCats,cat);
        usedCats[cat]++;order=eligible(usedCats,cat);choices=[];
        const box=page("Duel "+(points[0]+points[1]+1)+" / 5",score());
        const wheel=e("div","kd-wheel");
        const strip=e("div","kd-strip");
        for(let i=0;i<=10;i++)strip.append(e("div","",cats[(i+cat)%5]));
        wheel.append(strip);box.append(wheel,e("p","","Une catégorie peut sortir deux fois, jamais deux duels de suite."));
        screen.append(btn("Choisir les ninjas",()=>nextPick(0)));
    }
    function nextPick(i){
        if(i===2)return reveal();
        hand(pair[i],()=>pick(i));
    }
    function fighter(c,i,action,chosen=false,info=false){
        const b=btn("",action,"kd-row kd-ninja"+(chosen?" selected":""));
        b.append(createCharacterImage(c),e("span","",c.name),e("strong","",stats(c)[cat]));
        if(info)b.append(e("small","",stats(c).map((v,j)=>cats[j].slice(0,3)+" "+v).join(" · ")));
        return b;
    }
    function pick(i,slot=-1,spell=-1,scouted=false){
        const p=pair[i],other=pair[1-i];
        const box=page(p.name+" · Choix secret",cats[cat],"Sélectionne un ninja et, si tu veux, un parchemin.");
        if(scouted){
            box.append(e("b","","Sharingan · "+other.name));
            other.cards.forEach((c,j)=>{if(!used[1-i].has(j))box.append(e("p","",c.name+" · "+stats(c)[cat]))});
            box.append(e("b","","Ton équipe"));
        }
        p.cards.forEach((c,j)=>{
            if(!used[i].has(j))box.append(fighter(c,j,()=>pick(i,j,spell,scouted),slot===j,true));
        });
        if(!scouted)for(const k of p.bag){
            const b=btn(items[k][0]+(spell===k?" ✓":""),()=>{
                if(k===2)return pick(i,slot,k,true);
                pick(i,slot,spell===k?-1:k);
            },"kd-row kd-spell"+(spell===k?" selected":""));
            b.append(e("small","",items[k][2]+(k===2?" Activé dès le toucher.":"")));
            b.disabled=(k===3&&used[i].size===4)||(k===6&&!used[i].size)||(k===7&&(order.length<2||points[0]+points[1]>=4));
            box.append(b);
        }
        const ok=btn("Verrouiller mon choix",()=>{
            if(spell!==-1)p.bag.splice(p.bag.indexOf(spell),1);
            choices[i]={slot,spell};nextPick(i+1)
        });ok.disabled=slot<0;screen.append(ok);
    }
    function reveal(){
        const box=page("Choix verrouillés",cats[cat],score());
        box.append(e("div","kd-seal","戦"),e("b","","Tout le monde peut regarder."));
        screen.append(btn("Révéler le duel",()=>face(false)));
    }
    function face(final){
        const cards=choices.map((x,i)=>pair[i].cards[x.slot]);
        const spells=choices.map(x=>x.spell);
        const live=spells.map((k,i)=>spells[1-i]===4&&k!==2?-1:k);
        const replay=live.includes(5);
        if(!final&&!replay&&!live.some(x=>x===3||x===6))final=true;
        const result=final&&!replay?outcome(cards,cat,live):null;
        const box=page(cats[cat]+" · Duel "+(points[0]+points[1]+1),replay?"Izanagi":"Face à face",score());
        const head=screen.children[0].children[1],duo=e("div","kd-duo");
        cards.forEach((c,i)=>{
            const col=e("div","kd-side");
            col.append(e("small","",pair[i].name),createCharacterImage(c),e("b","",c.name),e("strong","",result?result.values[i]:stats(c)[cat]));
            if(spells[i]>=0){
                const k=spells[i],tag=e("small","kc-spell",items[k][0]);
                tag.append(e("em","",live[i]<0?"Bloqué par Susanoo":items[k][2]));col.append(tag);
            }
            duo.append(col);
        });
        if(replay){
            box.append(duo,e("p","","Duel annulé. Même catégorie, ninjas disponibles et parchemins dépensés."));
            screen.append(btn("Rejouer le duel",()=>{choices=[];nextPick(0)}));return;
        }
        if(!final){
            box.append(duo);screen.append(btn("Appliquer les techniques",()=>exchange(0,live)));return;
        }
        const at=serial;
        let finished=false;
        const finish=()=>{
            if(finished||at!==serial)return;
            finished=true;
            if(!duo.parentNode)box.append(duo);
            head.textContent=pair[result.w].name+" gagne !";
            duo.classList.add("kc-done");duo.children[result.w].classList.add("winner");
            used.forEach((pool,i)=>pool.add(choices[i].slot));points[result.w]++;
            const updated=screen.children[1];updated.textContent=score();updated.classList.add("kd-score");
            if(result.why)box.append(e("p","",result.why));
            if(points[result.w]===3){
                record(cup,pair,points);screen.append(btn("Voir le classement",ranking));
            }else{
                const users=live.map((k,i)=>k===7?i:-1).filter(i=>i>=0);
                if(users.length===1){
                    const pickNext=btn("Choisir la catégorie",async()=>{
                        pickNext.disabled=true;if(!reduced())await kageMythic("Rinnegan");
                        if(at===serial)chooseCategory(users[0]);
                    });
                    screen.append(pickNext);
                }else{
                    if(users.length===2)box.append(e("p","","Les deux Rinnegan se neutralisent."));
                    screen.append(btn("Duel suivant",draw));
                }
            }
        };
        showdown(box,duo,result.values,finish);
    }
    function exchange(i,live){
        if(i===2)return face(true);
        if(![3,6].includes(live[i]))return exchange(i+1,live);
        const p=pair[i],revive=live[i]===6;
        hand(p,()=>{
            const box=page(p.name+" · "+cats[cat],items[live[i]][0],revive?"Reprends un ninja déjà utilisé.":"Choisis un remplaçant.");
            p.cards.forEach((c,j)=>{
                if(used[i].has(j)===revive&&choices[i].slot!==j)box.append(fighter(c,j,()=>{choices[i].slot=j;exchange(i+1,live)}));
            });
            screen.append(btn("Garder mon choix",()=>exchange(i+1,live)));
        });
    }
    function chooseCategory(i){
        const box=page(pair[i].name+" · Rinnegan","Prochain duel");
        for(const j of order)box.append(btn(cats[j],()=>draw(j),"kd-alt"));
    }
    function ranking(){
        cat=null;
        const done=cup.index===cup.games.length,sorted=standings(cup);
        const best=sorted.filter(x=>tied(x,sorted[0]));
        const box=page(done?"Classement final":"Classement provisoire",done?best.map(x=>x.name).join(" & ")+(best.length>1?" · ex æquo":" remporte le tournoi !"):"Championnat","3 points par victoire · Départage à la différence de duels");
        sorted.forEach(p=>{
            const row=e("div","kd-row");
            row.append(e("span","",(1+sorted.findIndex(x=>tied(x,p)))+". "+p.name),e("strong","",p.points+" pts"),e("small","",p.for+" duels gagnés · "+p.against+" perdus"));box.append(row);
        });
        cup.log.forEach(line=>box.append(e("p","",line)));
        if(!done)screen.append(btn("Confrontation suivante",match));
        else screen.append(btn("Retour aux équipes",()=>{serial++;entry.textContent="Voir le classement";setRosters(true);showScreen("results")}));
    }
    function intro(){
        const box=page("Après les enchères","Tournoi ninja",cup.games.length+" confrontation"+(cup.games.length>1?"s":"")+" · 5 ninjas par équipe");
        box.append(e("b","","Premier à trois victoires"),e("p","","Chaque joueur rencontre tous les autres. Tes cinq ninjas reviennent au début de chaque confrontation."),e("b","","Choix secret"),e("p","","Chaque catégorie peut revenir une fois, sans répétition immédiate. La meilleure note gagne. En cas d’égalité, on compare la catégorie suivante, puis on tire au sort si toutes les notes sont identiques."),e("b","","Marché de combat"),e("p","","Avec ton solde des enchères, achète jusqu’à deux parchemins pour tout le tournoi. Un seul par duel. Les parchemins d’enchère restent de côté."));
        screen.append(btn("Accéder au marché",()=>shop()),btn("Retour au menu des duels",()=>{serial++;showScreen("results")},"kd-alt"));
    }
    function mount(){
        cup=newCup(players);cat=null;
        if(!screen){
            screen=e("section","screen");screen.id="duels";screen.tabIndex=-1;
            $("results").before(screen);
            entry=e("button","btn-primary","Lancer les duels");entry.id="kd-start";entry.type="button";
            $("finalTeams").before(entry);
            const style=e("style","","#kd-start{grid-column:1/-1;min-height:50px;width:100%;margin:8px auto}\n#duels.active{display:flex;flex-direction:column;justify-content:center;gap:clamp(8px,1.7dvh,16px);height:100vh;height:100dvh;min-height:0;padding:max(12px,env(safe-area-inset-top)) 4% max(12px,env(safe-area-inset-bottom));background:linear-gradient(#080d24aa,#111b35cf 55%,#050b1bed);color:#fff2d2;outline:0;overflow:auto;animation:none;--kd:#ffd674}\n#duels *{box-sizing:border-box;overflow-wrap:anywhere}\n#duels :is(header,button,.kd-sub){flex:none}\n#duels .kd-head{position:relative;width:100%;padding:9px 6px;line-height:1.05;border-block:1px solid var(--kd);background:linear-gradient(110deg,#081327c4,#17294a,#081327c4)}\n#duels small{font:700 clamp(14px,2.25dvh,19px)/1.15 \"Barlow Condensed\",sans-serif;color:var(--kd)}\n#duels h2{font:400 clamp(24px,min(7.6vw,4.7dvh),36px)/1.05 Bangers,Impact,sans-serif;letter-spacing:.04em;margin:4px 0 0}\n#duels p{font:500 clamp(16px,2.5dvh,20px)/1.2 \"Barlow Condensed\",sans-serif;color:#eef3ff}\n#duels .kd-sub{text-shadow:0 2px 4px black;font-weight:700}\n#duels .kd-box{display:flex;flex-direction:column;width:100%;min-height:0;overflow:auto;gap:clamp(6px,1.25dvh,12px);padding:clamp(9px,2.6vw,15px);border:1px solid #edba66;border-radius:15px;background:radial-gradient(ellipse at 0 0,#27395e,#0b142bea 73%);box-shadow:inset 0 0 0 3px #050e25,0 10px 25px #0006;scrollbar-width:thin;scrollbar-color:#dda754 transparent;overscroll-behavior:contain}\n#duels .kd-box>*{flex:none}\n#duels .kd-box>b{font:400 clamp(20px,3.4dvh,29px)/1.1 Bangers,Impact,sans-serif;color:var(--kd);letter-spacing:.04em}\n#duels button{display:block;min-height:44px;width:100%;padding:9px 12px;cursor:pointer;touch-action:manipulation;color:#fff4d4;border-radius:10px;border:1px solid #bc985e;background:linear-gradient(140deg,#233558,#10192f);font:700 19px/1.1 \"Barlow Condensed\",sans-serif}\n#duels .kd-next{color:#261724;background:linear-gradient(118deg,#ffdf77,#ff851c);box-shadow:inset 0 1px #fff8c2,0 3px #884720;font:400 clamp(21px,3.5dvh,27px)/1 Bangers,Impact,sans-serif;letter-spacing:.045em}\n#duels button:not(:disabled):active{transform:scale(.98)}\n#duels button:disabled{opacity:.52;cursor:default}\n#duels .kd-row{display:grid;text-align:left;align-items:center;grid-template-columns:minmax(0,1fr) auto;gap:4px 9px;padding:8px 10px;font-weight:700;border-radius:9px;border:1px solid #66799780;background:#0d1834}\n#duels .kd-row span{font-size:clamp(17px,2.7dvh,21px)}\n#duels .kd-row strong{color:#ffda82;font-size:20px}\n#duels .kd-row small{grid-column:1/-1;color:#cfdbef;font:500 15px/1.13 \"Barlow Condensed\",sans-serif}\n#duels .kd-row.kd-ninja{grid-template-columns:auto minmax(0,1fr) auto;padding:5px 9px 5px 5px}\n#duels .kd-ninja :is(img,.character-fallback){grid-row:1/3;display:grid;place-items:center;object-fit:cover;width:clamp(42px,7.3dvh,62px);height:clamp(42px,7.3dvh,62px);border-radius:7px}\n#duels .kd-ninja small{grid-column:2/-1;font-size:13px}\n#duels .kd-ninja strong{color:var(--kd)}\n#duels .kd-spell{display:block;color:#ffdd96}\n#duels .kd-spell small{display:block;margin-top:2px}\n#duels .kd-row.selected{border-color:var(--kd);box-shadow:inset 3px 0 var(--kd);background:linear-gradient(105deg,#39476b,#1f3359)}\n#duels .kd-seal{width:min(34vw,20dvh);aspect-ratio:1;display:grid;place-items:center;border-radius:50%;margin:12px auto;border:4px double currentColor;outline:1px dashed currentColor;outline-offset:6px;font:800 min(17vw,9dvh) serif;background:#101831;color:var(--kd);box-shadow:0 0 30px #e5b45125}\n#duels .kd-rival{font:400 clamp(32px,6dvh,58px) Bangers,Impact,sans-serif;text-shadow:3px 3px 0 #080c1d}\n#duels .kd-vs{align-self:center;transform:rotate(-7deg);font-size:40px!important}\n#duels .kd-wheel{font:400 clamp(28px,5.7dvh,50px)/1.7 Bangers,Impact,sans-serif;height:1.7em;overflow:hidden;color:var(--kd);border-radius:10px;background:#060d24;box-shadow:inset 0 0 15px #030513}\n#duels .kd-strip{transform:translateY(-17em)}\n#duels .kd-strip div{height:1.7em}\n#duels .kd-duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#duels .kd-side{display:flex;flex-direction:column;align-items:center;padding:6px;gap:5px;background:#0a1127;border:1px solid #8393b155;border-radius:11px;font-size:18px;line-height:1.05}\n#duels .kd-side.winner{border-color:var(--kd);background:linear-gradient(155deg,#36405b,#171f36);box-shadow:0 0 9px #ffce5438}\n#duels .kd-side :is(img,.character-fallback){display:grid;place-items:center;width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:7px}\n#duels .kd-side strong{margin-top:auto;color:var(--kd);font:400 38px/1 Bangers,Impact,sans-serif}\n@media(prefers-reduced-motion:no-preference){\n #duels .kd-strip{animation:kdRoll 1.25s cubic-bezier(.14,.7,.13,1) both}\n #duels .kd-side{animation:kdDuel .36s ease-out both}\n #duels .kd-side:nth-child(2){--kd-offset:24px}\n #duels .kd-head{animation:kdRise .2s ease-out both}\n}\n@keyframes kdRise{from{opacity:.25;transform:translateY(6px)}}\n@keyframes kdDuel{from{opacity:0;transform:translateX(var(--kd-offset,-24px)) rotate(-3deg)}}\n@keyframes kdRoll{from{transform:translateY(0)}to{transform:translateY(-17em)}}\n@media(max-height:500px){#duels.active{gap:5px;padding-block:5px;justify-content:flex-start}#duels .kd-box{flex:1;min-height:115px}#duels .kd-head{padding:4px}#duels .kd-side img{max-height:25dvh;width:auto;max-width:100%}}\n");document.head.append(style);
        }
        entry.textContent="Lancer les duels";entry.disabled=false;
        entry.onclick=()=>{if(cup.index===cup.games.length)return ranking();setRosters(false);intro()};
    }
    return {mount,stats,cats,hues};
})();

// KageBid • Extension stratégique. Charger après le script principal.
;(() => {
    "use strict";
    if (document.getElementById("kbDialog")) return;
    const $ = id => document.getElementById(id);
    const labels=["Commun","Rare","Épique","Légendaire","Mythique"];
    const colors=["#e4e8f6","#73caff","#d299ff","#ffbc54","#ff7586"];
    const weights=[35,30,22,10,3];
// Identifiant stable | rareté | nom | effet. Le numéro 22 est retiré.
    const catalogue=[];
    for(const line of `1|0|Mission de rang D|Gagne 25 M.
2|0|Mission de rang B|Gagne 50 M.
3|0|Mission échouée|Fais perdre 25 M à un adversaire.
4|0|Embuscade|Fais perdre 50 M à un adversaire.
5|0|Épuisement du chakra|Limite la prochaine mise de la cible à 50 M.
6|0|Technique sensorielle|Découvre le village du ninja.
7|0|Pisteur de Kiba|Découvre son clan.
8|0|Infiltration|Consulte une équipe adverse.
9|0|Économie de chakra|Économise 20 M sur le prochain achat.
10|1|Espionnage de Jiraya|Découvre le nom et l’effet de deux parchemins adverses au hasard, ou du seul disponible.
11|1|Mission de rang A|Gagne 100 M.
12|1|Pillage|Vole jusqu’à 50 M.
13|1|Volonté du feu|Récupère la moitié de ton dernier achat, une seule fois.
14|1|Sharingan|Révèle le vrai ninja pour ce tour.
15|2|Susanoo|Quand un adversaire t’attaque, utilise ce parchemin pour bloquer son attaque.
16|1|Hiraishin|Commence la prochaine manche.
17|1|Ninjutsu médical|Récupère ta dernière perte non remboursée.
18|1|Destruction du village|Fais perdre 100 M.
19|1|Amaterasu|Retire 10 M à la cible à chaque fin de manche, trois fois.
20|1|Marque maudite|Augmente de 25 % le prochain prix payé par la cible.
21|1|Genjutsu|Cache le ninja lors de la prochaine ouverture de la cible.
23|1|Corruption|Transfère jusqu’à 50 M entre deux adversaires.
24|2|Mission de rang S|Gagne 150 M.
25|2|Invocation|Recrute un ninja au hasard gratuitement.
26|2|Blocage|Force la cible à passer à son prochain tour de surenchère.
27|2|Byakugan|Regarde les deux prochains ninjas.
28|2|Kamui|Remplace le ninja avant la première mise.
29|2|Chakra de Kurama|Double le prochain gain direct, hors transferts et remboursements.
30|2|Izanagi|Annule ton dernier achat et récupère la part non remboursée.
31|2|Guerre ninja|Fais perdre 150 M.
32|3|Mort au combat|Élimine un ninja adverse au hasard.
33|2|Tsukuyomi|Empêche la cible de surenchérir pendant la prochaine manche.
34|2|Chidori|Détruis un parchemin adverse au hasard.
35|2|Pari de Tsunade|Risque de 10 à 100 M. Une chance sur deux de gagner la somme.
36|2|Clonage de l’ombre|Ajoute 20 M à ta prochaine offre de cette manche sans les payer.
37|1|Substitution|Sacrifie un autre parchemin pour bloquer une attaque.
38|4|Désertion|Vole un ninja adverse au hasard.
39|3|Pouvoir du Hokage|Divise par deux ton prochain prix d’achat.
40|4|Amenotejikara|Échange un de tes ninjas contre un ninja adverse au choix.
41|3|Trahison|Transfère un ninja aléatoire entre deux adversaires.
42|3|Shinra Tensei|Élimine le ninja adverse le plus cher.
43|3|Genjutsu d’Itachi|Montre une fausse carte à la cible pour cette manche.
44|3|Edo Tensei|Ressuscite un ninja que tu as perdu au combat.
45|3|Sceau des huit trigrammes|Bloque les parchemins de la cible pendant les deux prochaines manches.
46|3|Miroir de Yata|Renvoie une attaque individuelle. Un seul renvoi.
47|3|Pacte d’Orochimaru|Sacrifie un ninja puis choisis son remplaçant parmi trois.
48|3|Izanami|Relance la même enchère à zéro, sans renouveler les utilisations.
49|3|Kotoamatsukami|Force un adversaire encore en lice à miser 30 M de plus.
50|4|Double fortune|Double ton budget restant.
51|4|Rinnegan|Choisis un ninja gratuit parmi cinq.
52|4|Sage des Six Chemins|Gagne 100 M et un bouclier automatique.
53|4|Faillite|Retire la moitié du budget adverse, hors réserve.
54|4|Tsukuyomi infini|Aveugle tous les adversaires pendant les deux prochaines manches.
55|3|Rinne Sharingan|Réorganise les cinq prochains ninjas.
56|4|Réincarnation d’Indra|Fais évoluer un ninja vers une forme supérieure disponible dans la pioche.
57|4|Réincarnation d’Ashura|Reçois deux parchemins légendaires.
58|4|Bouclier des Six Chemins|Immunité pendant cette manche et les deux suivantes.
59|4|Technique interdite|Copie la dernière technique adverse hors copie. Une défense se copie en réaction.`.split("\n")){
        const [id,tier,name,desc]=line.split("|");
        catalogue[Number(id)]={id:Number(id),name,desc,tier:Number(tier)};
    }
    const attacks=[3,4,5,12,18,19,20,21,23,26,31,32,33,34,38,40,41,42,43,45,49,53,54];
    const reactions=[15,37,46];
// Même dessin et même couleur pour toutes les offensives cachées.
    const secretAttacks=new Set([5,20,21,26,33,43]);
    const unknownSeal='<svg viewBox="-52 -52 104 104" aria-hidden="true" fill="none" stroke="currentColor"><circle r="47" stroke-dasharray="14 4"/><circle r="41" stroke-width="2"/><path d="M0-39L39 0 0 39-39 0Z" opacity=".45"/><path d="M-12-11C-12-28 13-28 13-11C13-1 0-3 0 8" stroke-width="6" stroke-linecap="round"/><circle cy="20" r="3.5" fill="currentColor"/></svg>';
    function secretThreat(opts,blocked){
        const wrap=node("div",undefined,"guard-view");
        const threat=node("div",undefined,"threat");
        threat.style.setProperty("--strike","#ffdc91");
        threat.innerHTML=unknownSeal;
        const text=node("div");
        text.append(node("b","Une technique inconnue te cible…"),node("span",blocked?"Ta réserve est scellée.":!opts.some(o=>!o.disabled)?"Aucune défense utilisable.":"Souhaites-tu utiliser une défense ?"));
        threat.append(text);wrap.append(threat);return wrap;
    }
    function guardAction(id){return secretAttacks.has(id)?"Accepter le risque":"Subir l’effet"}

    const targeted=[...attacks.filter(id=>id!==54),8,10];
    const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
    const button=(text,fn,cls)=>{const n=node("button",text,cls);n.type="button";n.onclick=fn;return n};
    const pick=a=>a[Math.floor(Math.random()*a.length)];
    const spaces=p=>TEAM_SIZE-p.team.length;
    const active=()=>players.filter(p=>spaces(p)>0);
    const idx=p=>players.indexOf(p);
    const lead=()=>players[highestBidder];
    const clean=c=>{const {price,random,paidBack,volonte,owner,...rest}=c;return rest};
    const key=c=>c?.image;
    const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
    const villageMap={
        "Suna":"chiyo gaara kankuro temari sasori",
        "Kumo":"a killer yugito",
        "Kiri":"mei yagura zabuza haku utakata kisame",
        "Iwa":"onoki roshi han deidara",
        "Ame":"konan nagato pain",
        "Taki":"fu kakuzu",
        "Yugakure":"hidan",
        "Konoha":"asuma choji fugaku gai hashirama hinata hiruzen ino itachi izuna jiraya jiraiya kabuto kakashi kiba kurenai madara jubidara minato naruto neji obito jubito orochimaru rock sakura sasuke shikamaru shino shisui tenten tobirama tsunade",
        "Aucun village caché":"ashura hamura hagoromo indra kaguya zetsu"
    };

    const clanMap={Uchiha:"fugaku itachi izuna madara jubidara obito jubito sasuke shisui",Uzumaki:"naruto nagato pain",Senju:"hashirama tobirama tsunade",Hyûga:"neji hinata",Sarutobi:"asuma hiruzen",Ôtsutsuki:"ashura hamura hagoromo indra kaguya",Akimichi:"choji",Inuzuka:"kiba",Nara:"shikamaru",Yamanaka:"ino",Aburame:"shino",Hatake:"kakashi",Yuki:"haku",Hoshigaki:"kisame",Yakushi:"kabuto",Namikaze:"minato",Haruno:"sakura",Terumî:"mei",Yûhi:"kurenai"};
    function clue(c,kind){
        const name=norm(c.name).split(" ")[0];
        return c[kind]||Object.entries(kind==="clan"?clanMap:villageMap).find(([,v])=>v.split(" ").includes(name))?.[0]||"";
    }
// Ordre des variantes du paquet, personnalisable avec evolutionGroup et evolutionRank.
    const families=[
        "naruto enfant|naruto shippuden|naruto mode ermite|naruto kcm 1|naruto kcm 2|naruto six paths|naruto baryon",
        "sasuke enfant|sasuke hebi|sasuke ems|sasuke rinnegan","kakashi enfant|kakashi ms|kakashi dms",
        "obito enfant|obito akatsuki|obito rinnegan|jubito","madara|madara edo tensei|jubidara","minato namikaze|minato edo tensei",
        "itachi|itachi edo tensei","jiraya|jiraya mode ermite","kaguya|kaguya transformation finale","indra|indra susanoo parfait","ashura|ashura mode chakra",
        ...["choji","gaara","hinata","ino","kabuto","kankuro","kiba","neji","rock lee","sakura","shikamaru","shino","temari","tenten"].map(s=>s+" enfant|"+s+" shippuden")
    ].map(s=>s.split("|"));
    function upgrades(c){
        if(c.evolutionGroup)return deck.filter(d=>d.evolutionGroup===c.evolutionGroup&&d.evolutionRank>c.evolutionRank);
        const name=norm(c.name),f=families.find(a=>a.includes(name));
        return f?deck.filter(d=>f.indexOf(norm(d.name))>f.indexOf(name)):[];
    }
    const css=node("style",`
#auction .team-actions{gap:clamp(3px,1vw,7px)}
#auction .team-actions > button{padding:3px;gap:3px;font-size:clamp(14px,4vw,19px);line-height:1.05;white-space:normal}
#auction .team-actions #marketButton{order:1;flex:1;background:linear-gradient(145deg,#49263c,#1c142b);color:#ffe29e;border:2px solid #e3aa54;box-shadow:0 3px 0 #361c19}
#auction .team-actions #teamButton{order:2}
#auction .team-actions #marketButton:disabled{opacity:1;color:#d4c9b6;border-color:#988573;background:#252338}
#auction .team-actions #inventoryCount{padding:2px 4px;font-size:13px}
#kbDialog .market-list{gap:clamp(4px,1.1dvh,9px)}
#kbDialog .market-row{display:flex;align-items:center;gap:8px;text-align:left;min-height:44px;border:1px solid var(--tone);border-left:4px solid var(--tone);color:var(--tone);background:linear-gradient(105deg,#293454,#101329);padding:8px 10px}
#kbDialog .market-row span{width:22px;font-size:21px;text-align:center}
#kbDialog .market-row strong{margin-left:auto;color:#fff0c8;font-variant-numeric:tabular-nums}
#kbDialog .market-row s{color:#c5b8b3;font-size:13px;margin-right:5px}
#kbDialog .market-row:disabled{opacity:.53}
#kbDialog .market-foot{color:#ffe4a2;font-size:15px}
@media(max-height:620px){
 #kbDialog .kb-body:has(.market-list){gap:7px;padding:10px}
 #kbDialog .market-row{padding:5px;font-size:16px}
}

#auction #cardContainer .card.portrait-enchere {
  width:min(100cqw,100cqh); height:min(100cqw,100cqh);
  max-width:100%; max-height:100%; box-sizing:border-box;
  padding:0; margin:0; overflow:hidden; flex:none; aspect-ratio:1;
}
#auction #cardContainer .portrait-enchere img {
  display:block; width:100%; height:100%; max-height:none;
  object-fit:cover; object-position:center; flex:none; padding:0; margin:0;
}

#auction #cardContainer button.card.portrait-enchere{
 appearance:none;display:block;position:relative;isolation:isolate;cursor:pointer;touch-action:manipulation;
 border:0;background:transparent;box-shadow:none;overflow:visible;perspective:1050px;
 width:min(100cqw,100cqh);height:min(100cqw,100cqh);border-radius:14px;
 text-align:left;container-type:inline-size;outline-offset:3px;
 -webkit-tap-highlight-color:transparent;user-select:none
}
#auction #cardContainer button.portrait-enchere:focus-visible{outline:3px solid #fff7c4}
#auction #cardContainer button.portrait-enchere>:is(img,.character-fallback,.kf-back){
 position:absolute;inset:0;box-sizing:border-box;width:100%;height:100%;margin:0;
 border:3px ridge #ffce6c;border-radius:inherit;overflow:hidden;
 box-shadow:0 6px 16px #05091d99,0 0 14px #ffb74555;background-color:#14213e;
 -webkit-backface-visibility:hidden;backface-visibility:hidden;
 transform:rotateY(0deg);transition:transform .52s cubic-bezier(.35,.03,.2,1);
 pointer-events:none
}
#auction #cardContainer button.portrait-enchere[aria-pressed=true]>:is(img,.character-fallback){transform:rotateY(-180deg)}
#auction #cardContainer button.portrait-enchere>.kf-back{
 display:flex;flex-direction:column;justify-content:space-evenly;gap:1.3cqw;padding:4% 6%;
 background:radial-gradient(ellipse at top left,#30426b,transparent 70%),linear-gradient(130deg,#14203e,#080e22);
 color:#fff2d0;transform:rotateY(180deg);font:700 5.2cqw/1.05 "Barlow Condensed","Arial Narrow",sans-serif
}
#auction #cardContainer button.portrait-enchere[aria-pressed=true]>.kf-back{transform:rotateY(0deg)}
#auction .kf-back:before{content:"";position:absolute;inset:1.5%;border:1px solid #ffc56545;border-radius:9px;pointer-events:none}
#auction .kf-title{display:flex;justify-content:space-between;align-items:center;gap:4px;font:400 8cqw/1 Bangers,Impact,sans-serif;color:#ffda84;text-shadow:1px 2px #080e21;letter-spacing:.04em}
#auction .kf-title small{font:700 4cqw/1 "Barlow Condensed",sans-serif;color:#f7e5bb;letter-spacing:0}
#auction .kf-row{display:grid;grid-template-columns:1fr auto;align-items:center;row-gap:1.2cqw}
#auction .kf-row b{color:var(--tone);font-size:6cqw;font-variant-numeric:tabular-nums}
#auction .kf-bar{grid-column:1/-1;background:#060e21;border-radius:12px;height:1.85cqw;box-shadow:inset 0 0 0 1px #ffffff1f;overflow:hidden}
#auction .kf-bar i{display:block;background:var(--tone);border-radius:inherit;height:100%;transform-origin:left;transform:scaleX(0);transition:transform .2s}
#auction [aria-pressed=true] .kf-bar i{transform:scaleX(1);transition:transform .42s ease-out .25s}
#auction .kf-return{font-size:4.4cqw;text-align:center;color:#e7d8b9}
#auction #cardContainer button.portrait-enchere:after{
 content:"↻  Stats";position:absolute;right:4%;bottom:4%;padding:1.45cqw 3cqw;
 border:1px solid #e7bf72;border-radius:40px;color:#fff1c8;background:#09132de8;
 box-shadow:0 2px 6px #07081366;font:700 clamp(12px,4.4cqw,18px)/1.15 "Barlow Condensed",sans-serif;
 transition:opacity .13s .37s;pointer-events:none
}
#auction #cardContainer button.portrait-enchere[aria-pressed=true]:after{opacity:0;transition-delay:0s}
@media(prefers-reduced-motion:reduce){
 #auction #cardContainer button.card.portrait-enchere,#auction #cardContainer button.card.portrait-enchere *,
 #auction #cardContainer button.card.portrait-enchere:after{animation:none!important;transition:none!important}
}
#kbDialog .kb-body:has(.world-panel){gap:clamp(8px,1.7dvh,16px);padding:clamp(10px,2.2dvh,18px)}
#kbDialog .kb-list:has(.world-panel){display:block;overflow-y:auto;overflow-x:hidden}
#kbDialog .world-panel{
 --diam:min(43vw,26dvh,198px);
 position:relative;isolation:isolate;overflow:hidden;border:1px solid var(--tone);
 border-radius:14px;text-align:center;display:flex;align-items:center;flex-direction:column;
 padding:clamp(10px,2.2dvh,20px) 14px;gap:clamp(6px,1.4dvh,13px);
 background:radial-gradient(ellipse at 50% 17%,#2a3855,#101932 56%,#090f20);
 color:var(--tone)
}
#kbDialog .world-panel::before,#kbDialog .world-panel::after{content:"";position:absolute;pointer-events:none;z-index:-1}
#kbDialog .world-panel::before{width:170%;height:160%;top:-51%;background:repeating-conic-gradient(from 8deg,currentColor 0deg,transparent 3deg,transparent 13deg);opacity:.065;mask-image:radial-gradient(ellipse,#000,transparent 66%)}
#kbDialog .world-panel::after{inset:6px;border:1px solid currentColor;opacity:.23;border-radius:10px}
#kbDialog .world-seal{position:relative;display:grid;place-items:center;width:var(--diam);height:var(--diam);font-size:calc(var(--diam) / 10);background:radial-gradient(circle,currentColor -220%,transparent 68%)}
#kbDialog .world-seal svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 4px currentColor)}
#kbDialog .seal-wave{opacity:0}
#kbDialog .world-seal i{position:absolute;top:50%;left:50%;opacity:0;pointer-events:none;width:.13em;height:.57em;border-radius:100% 0;background:currentColor}
#kbDialog .world-panel b{display:flex;align-items:center;gap:10px;letter-spacing:2.5px;text-transform:uppercase;font:800 clamp(13px,2.5dvh,17px)/1.2 "Barlow Condensed",sans-serif}
#kbDialog .world-panel b:before,#kbDialog .world-panel b:after{content:"";width:28px;height:1px;background:currentColor;opacity:.68}
#kbDialog .world-panel h3{margin:0;font:400 clamp(23px,4.6dvh,36px)/1.05 Bangers,Impact,sans-serif;letter-spacing:.8px;color:#fff2d3;text-shadow:2px 3px #050919;overflow-wrap:anywhere}
#kbDialog .world-panel p{max-width:35ch;border-top:1px solid #ffffff30;padding:clamp(6px,1.6dvh,14px) 0 0;margin:0;color:#e9eeff;font-size:clamp(16px,2.9dvh,20px);line-height:1.18}
#kbDialog .world-panel strong{font-size:clamp(14px,2.4dvh,18px);letter-spacing:.4px}
@media(max-height:560px){#kbDialog .world-panel{--diam:min(22dvh,104px)}}
@media(prefers-reduced-motion:no-preference){
 #kbDialog .world-closed .seal-rim{animation:sealOrbit 24s linear infinite}
 #kbDialog .world-closed .seal-axis{animation:sealOrbit 16s linear infinite reverse}
 #kbDialog .world-closed .seal-core{animation:sealBreath 2.6s ease-in-out infinite alternate}
 #kbDialog .world-open .seal-rim{animation:sealRelease 1.12s cubic-bezier(.16,.72,.16,1) both}
 #kbDialog .world-open .seal-axis{animation:sealUnlock 1.08s cubic-bezier(.22,.72,.12,1) both}
 #kbDialog .world-open .seal-wave{animation:sealWave .84s .23s ease-out both}
 #kbDialog .world-open .seal-core{animation:sealBloom .55s .18s cubic-bezier(.17,.94,.38,1.32) both}
 #kbDialog .world-open i{animation:sealRay .85s var(--delay) ease-out both}
 #kbDialog .world-open b{animation:sealText .32s .27s ease-out both}
 #kbDialog .world-open h3{animation:sealText .38s .41s ease-out both}
 #kbDialog .world-open p,#kbDialog .world-open strong{animation:sealText .4s .58s ease-out both}
}
@keyframes sealOrbit{to{transform:rotate(360deg)}}
@keyframes sealBreath{from{transform:scale(.88);opacity:.72}to{transform:scale(1.04);opacity:1}}
@keyframes sealRelease{from{transform:rotate(-145deg) scale(.72)}to{transform:rotate(0) scale(1)}}
@keyframes sealUnlock{from{transform:rotate(195deg) scale(.82)}to{transform:rotate(0) scale(1)}}
@keyframes sealWave{from{transform:scale(.48);stroke-width:5;opacity:.6}to{transform:scale(2.3);stroke-width:.5;opacity:0}}
@keyframes sealBloom{from{opacity:0;transform:scale(.28) rotate(-25deg)}to{transform:scale(1);opacity:1}}
@keyframes sealRay{0%{opacity:0;transform:rotate(var(--angle)) translateY(-2em)}25%{opacity:.9}100%{opacity:0;transform:rotate(var(--angle)) translateY(calc(-1 * var(--travel))) scale(.34)}}
@keyframes sealText{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
#eventReveal.active{justify-content:space-evenly;gap:clamp(5px,1.4dvh,18px)}
#eventReveal #eventCard{width:min(100%,360px);margin-inline:auto;gap:clamp(6px,1.4dvh,15px);padding:clamp(10px,2dvh,20px) 12px;text-align:center;overflow-wrap:anywhere}
#eventReveal :is(#eventStatus,#eventCharacter):empty{display:none}
#eventReveal #eventResult{color:#43da89}
#eventReveal #eventIcon{line-height:1;font-size:clamp(35px,9dvh,75px)}
#eventReveal #eventStats{overflow-wrap:anywhere}
#mysteryEvent .event-animation{height:min(29dvh,250px)}
#mysteryEvent .mystery-scroll{max-height:100%}
@media(max-height:680px){
 #eventReveal.active,#mysteryEvent.active{gap:7px;padding-block:12px}
 #eventReveal #eventCard{gap:5px;padding-block:9px}
 #eventReveal #eventName{font-size:22px}
 #eventReveal #eventDescription,#eventReveal #eventStats{font-size:16px;line-height:1.15}
 #eventReveal #eventResult,#eventReveal #eventRarity{font-size:18px}
 #eventReveal #eventIcon{font-size:36px}
 #eventReveal #eventCard .separator{margin:3px 0}
}
#auction.kb-strategie #activeEffects:not(:empty){color:#fff4d7;background:#111c39ef;padding:4px;font-size:14px}
#kbDialog{margin:auto;width:min(94vw,460px);max-height:94dvh;padding:0;color:#fff2d4;background:linear-gradient(140deg,#293960,#10172e 68%);border:2px solid #edb559;border-radius:18px;box-shadow:0 16px 70px #000b;font-family:"Barlow Condensed",Arial,sans-serif}
#kbDialog::backdrop{background:#080e20ef;backdrop-filter:blur(12px)}
#kbDialog .kb-body{display:flex;flex-direction:column;gap:12px;padding:16px;max-height:91dvh;text-align:center}
#kbDialog h2{font-size:clamp(24px,4.5dvh,34px);line-height:1.1;color:#ffdc89}
#kbDialog p{font-size:17px;font-weight:500;white-space:pre-line;line-height:1.24}
#kbDialog .kb-list{display:grid;gap:8px;overflow:auto;min-height:0;overscroll-behavior:contain}
#kbDialog button,#kbDialog .kb-item{background:#fff0cf;color:#251c2e;font-weight:700;font-size:18px;line-height:1.15;border:2px solid #dda557;border-radius:9px;padding:10px;min-height:44px;overflow-wrap:anywhere}
#kbDialog button:active{transform:scale(.98)}
#kbDialog .kb-main{background:linear-gradient(125deg,#ffcd50,#ff8028);font:21px Bangers,Impact,sans-serif;flex:none}
#kbDialog .kb-scroll{display:block;text-align:left;background:#0c142b99;color:white;border:1px solid var(--ink);border-left-width:5px}
#kbDialog .kb-scroll b{display:block;color:var(--ink);font-size:19px}
#kbDialog .kb-scroll small{display:block;font-size:16px;font-weight:500;margin-top:4px}
#kbDialog .kb-spy{display:grid;gap:10px;min-width:0}
#kbDialog .kb-spy small{line-height:1.3}
#kbDialog .kb-scroll:disabled{opacity:.8}
#kbDialog .kb-why{color:#ffd29f}
#kbDialog .kb-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
#kbDialog .kb-card{padding:5px;font-size:16px}
#kbDialog .kb-card img,#kbDialog .character-fallback{display:block;width:100%;height:min(14dvh,120px);object-fit:contain;margin-bottom:4px;border-radius:6px}
#kbDialog input{width:100%;background:#fff4dc;color:#201c30;padding:8px;border-radius:7px;font-size:22px;text-align:center}
#kbDialog .kb-cover{padding:34px 4px;font-size:22px}
#kbDialog .kb-folio{display:flex;gap:6px}
#kbDialog .kb-folio button{flex:1;font-size:16px}
#auction.kb-strategie #inventoryButton{white-space:normal;min-width:0}
/* Barre de l'enchère */
.ui-icon{display:inline-flex;flex:none;align-items:center;justify-content:center}
.ui-icon svg{width:100%;height:100%;display:block}
#auction .team-actions{display:grid;grid-template-columns:1.15fr 1fr 1fr;gap:5px;width:100%;margin:0 0 3px}
#auction .team-actions :is(#inventoryButton,#marketButton,#teamButton){
 position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;
 width:100%;min-width:0;height:clamp(46px,7.6dvh,56px);min-height:44px;
 gap:3px;margin:0;padding:3px 1px;border:1.5px solid #f4c467;border-radius:9px;
 color:#ffedbf;background:linear-gradient(145deg,#334c79,#111d39 80%);
 box-shadow:0 3px 0 #1d1625,0 5px 8px #0004,inset 0 1px #ffffff40;
 font:400 clamp(13px,3.85vw,18px)/1 Bangers,Impact,"Barlow Condensed",sans-serif;
 letter-spacing:.35px;text-shadow:0 1px 2px #10132066;
 transition:transform .14s ease,filter .14s ease;touch-action:manipulation;
}
#auction .team-actions .ui-label{white-space:nowrap}
#auction .team-actions .ui-icon{height:clamp(17px,3dvh,21px);width:23px}
#auction .team-actions #marketButton{background:linear-gradient(140deg,#572e48,#24162b 85%);color:#ffe4bb}
#auction .team-actions #teamButton{background:linear-gradient(135deg,#ffe092,#ff9d19);color:#2b1a28;text-shadow:none}
#auction .team-actions #marketButton:disabled{opacity:1;color:#eee3cf;background:#343042;border-color:#c8b594}
#auction .team-actions button:not(:disabled):active{transform:translateY(2px) scale(.98);filter:brightness(1.18)}
#auction .team-actions #inventoryCount{position:absolute;right:5px;top:4px;min-width:18px;height:18px;padding:0 4px;border-radius:10px;background:#ffae31;color:#261933;font:800 14px/18px "Barlow Condensed",sans-serif;box-shadow:0 1px 3px #0006;text-shadow:none}
#auction #inventoryCount.new-scroll:after{content:"";position:absolute;right:-2px;top:-2px;width:6px;height:6px;border:1px solid #24314e;border-radius:50%;background:#80ffd2}
/* Fenêtres */
#kbDialog{width:min(94vw,468px);max-height:94dvh;border:1.5px solid #e4b55e;border-radius:18px;background:radial-gradient(ellipse at 7% 0%,#334569,transparent 58%),linear-gradient(145deg,#182342,#0b1024);color:#fff4dc;box-shadow:0 20px 54px #020410aa,inset 0 1px #fff3}
#kbDialog::backdrop{background:rgba(4,9,24,.73);backdrop-filter:blur(5px)}
#kbDialog .ui-panel{padding:clamp(11px,3.5vw,18px);gap:clamp(8px,1.7dvh,14px);max-height:91dvh}
#kbDialog .ui-heading{display:flex;align-items:center;gap:12px;text-align:left;flex:none}
#kbDialog .ui-heading .ui-icon{width:46px;height:46px;padding:9px;color:var(--accent);border:1px solid currentColor;border-radius:13px;background:#0c14357d;transform:rotate(-5deg)}
#kbDialog .ui-heading>div{min-width:0}
#kbDialog .ui-owner{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-transform:uppercase;font:700 14px/1.1 "Barlow Condensed",sans-serif;letter-spacing:1.6px;color:var(--accent)}
#kbDialog .ui-heading h2{font:400 clamp(26px,4.6dvh,35px)/1.08 Bangers,Impact,sans-serif;color:#fff0cb;letter-spacing:1px;text-shadow:1px 3px #090e20;margin:3px 0 0}
#kbDialog .ui-summary{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 9px;border-block:1px solid #ffdc872e;color:#fce6ba;background:#070e224f;font-size:clamp(14px,4vw,17px);line-height:1.1}
#kbDialog .ui-summary b:last-child{color:var(--accent)}
#kbDialog .ui-panel .kb-list{display:flex;flex-direction:column;gap:7px;scrollbar-width:thin}
#kbDialog .ui-panel .kb-list>*{flex:none}
#kbDialog .ui-panel .kb-scroll{padding:9px 11px;border:1px solid #ffffff21;border-left:4px solid var(--ink);border-radius:10px;background:linear-gradient(110deg,#ffffff09,transparent),#0b142be6}
#kbDialog .ui-top{display:flex;align-items:center;justify-content:space-between;gap:5px}
#kbDialog .ui-top .ui-icon{width:clamp(19px,5.5vw,24px);height:22px;color:var(--ink);transform:rotate(-9deg);margin-right:2px}
#kbDialog .ui-top b{line-height:1.04;min-width:0;flex:1;text-align:left}
#kbDialog .ui-top em{flex-shrink:0}
#kbDialog .ui-top em{color:var(--ink);font:700 12px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.6px;border:1px solid currentColor;padding:4px 6px;border-radius:6px;flex:none}
#kbDialog .ui-panel .kb-scroll small{line-height:1.15;color:#e7ecfa}
#kbDialog .ui-panel .kb-scroll .kb-why{color:#ffd28e;font-size:14px}
#kbDialog .ui-panel .kb-scroll:disabled{opacity:1;background:#131a2e;border-left-style:dashed}
#kbDialog .ui-panel .market-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#kbDialog .ui-panel .market-row{display:grid;grid-template-columns:auto 1fr;align-content:center;gap:5px 8px;padding:clamp(7px,1.5dvh,13px) 8px;border:1px solid var(--tone);border-radius:11px;background:radial-gradient(circle at 8% 15%,#ffffff13,transparent 85%),#0c1329;line-height:1.05;font-size:clamp(16px,4.7vw,20px)}
#kbDialog .market-row .ui-icon{grid-row:span 2;width:clamp(22px,7vw,32px);height:32px;transform:rotate(-9deg)}
#kbDialog .ui-panel .market-row strong{margin:0;font-size:16px}
#kbDialog .ui-panel .market-foot{font-size:14px;line-height:1.13}
#kbDialog .ui-slots{display:flex;gap:5px;padding:1px 0 4px}
#kbDialog .ui-slots i{flex:1;height:5px;border-radius:3px;background:#45516f}
#kbDialog .ui-slots i.filled{background:linear-gradient(90deg,#ff9929,#ffe399)}
#kbDialog .ui-member{display:flex;gap:11px;align-items:center;padding:5px 9px 5px 5px;text-align:left;color:#fff1cb;border:1px solid #dfb86c66;background:linear-gradient(100deg,#313955,#131b34);border-radius:11px}
#kbDialog .ui-member :is(img,.character-fallback){width:clamp(44px,8dvh,68px);height:clamp(44px,8dvh,68px);object-fit:cover;margin:0;border:1px solid #e6b96e;flex:none;border-radius:7px}
#kbDialog .ui-member small{font-size:11px;letter-spacing:1.2px;color:#bac8ea}
#kbDialog .ui-member b{display:block;font:400 clamp(17px,4.5vw,22px)/1.1 Bangers,Impact,sans-serif;overflow-wrap:anywhere}
#kbDialog .ui-member strong{margin-left:auto;white-space:nowrap;color:#ffc364;font-size:17px}
#kbDialog .ui-empty{display:grid;justify-items:center;gap:8px;padding:24px 8px}
#kbDialog .ui-empty .ui-icon{color:var(--accent);width:44px;height:44px}
#kbDialog .ui-empty b{font-size:21px}
#kbDialog .ui-empty p{color:#c7d1e8}
#kbDialog .ui-panel .kb-main{border:1px solid #ffcd60;background:linear-gradient(115deg,#ffcb56,#ff8029);box-shadow:inset 0 1px #ffecac,0 3px #70361c;color:#23182b;letter-spacing:.6px}
@media(prefers-reduced-motion:no-preference){
 #kbDialog[open]{animation:kbEnter .24s cubic-bezier(.16,1,.3,1) both}
 #kbDialog[open]::backdrop{animation:kbShade .2s ease-out both}
 #kbDialog[open].ui-out{animation:kbExit .15s ease-in both;pointer-events:none}
 #kbDialog[open].ui-out::backdrop{animation:kbShade .15s ease-in reverse both}
 #kbDialog .ui-panel .kb-list>*{animation:kbRow .22s ease-out backwards}
 #kbDialog .ui-panel .kb-list>:nth-child(2){animation-delay:30ms}
 #kbDialog .ui-panel .kb-list>:nth-child(n+3){animation-delay:60ms}
 #kbDialog .ui-panel button{transition:filter .12s ease,transform .12s ease}
 #kbDialog .ui-panel button:not(:disabled):active{transform:scale(.975);filter:brightness(1.22)}
}
@keyframes kbEnter{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}
@keyframes kbExit{to{opacity:0;transform:translateY(10px) scale(.97)}}
@keyframes kbShade{from{opacity:0}to{opacity:1}}
@keyframes kbRow{from{transform:translateY(5px);opacity:0}to{transform:none;opacity:1}}

#kbDialog .kb-body:has(.kb-results){gap:clamp(9px,2dvh,18px);padding:clamp(11px,3.6vw,20px)}
#kbDialog .kb-body:has(.kb-results) h2{font:400 clamp(25px,4.5dvh,35px)/1.05 Bangers,Impact,sans-serif;letter-spacing:.8px;color:#ffe1a0;text-shadow:1px 3px #0a1126}
#kbDialog .kb-body:has(.kb-results) h2:after{content:"";display:block;background:linear-gradient(90deg,transparent,#f1c771,transparent);height:1px;width:74%;margin:10px auto 0}
#kbDialog .kb-list:has(.kb-results){display:block;overflow-x:hidden;scrollbar-width:thin}
#kbDialog .kb-results{display:grid;gap:clamp(6px,1.3dvh,12px);grid-template-columns:minmax(0,1fr);padding:1px}
#kbDialog .result-row{display:flex;align-items:center;gap:11px;min-width:0;padding:9px 12px;border:1px solid #ffffff2d;border-left:3px solid var(--tone);border-radius:12px;text-align:left;background:linear-gradient(120deg,#253457,#10172e 86%);position:relative;overflow:hidden}
#kbDialog .result-row:has(.result-art){padding:5px 10px 5px 5px}
#kbDialog .result-art{flex:none;width:clamp(52px,11dvh,88px);aspect-ratio:1;overflow:hidden;border-radius:8px;position:relative;background:radial-gradient(ellipse at top,#41537d,#14213f)}
#kbDialog .result-art :is(img,.character-fallback){display:grid;place-items:center;width:100%;height:100%;margin:0;object-fit:cover;object-position:center;border:0;border-radius:0;font-size:32px}
#kbDialog .result-info{display:grid;gap:3px;min-width:0;overflow-wrap:anywhere}
#kbDialog .result-info small{font:700 14px/1.12 "Barlow Condensed",sans-serif;color:var(--tone);letter-spacing:.4px}
#kbDialog .result-info b{color:#fff4d8;font:700 20px/1.05 "Barlow Condensed",sans-serif}
#kbDialog .result-art + .result-info b{font:400 clamp(18px,4.6vw,24px)/1.05 Bangers,Impact,sans-serif;letter-spacing:.55px}
#kbDialog .result-info span{color:#c8d6ec;font-size:15px;line-height:1.1}
#kbDialog .result-row strong{margin-left:auto;font-size:clamp(19px,5.5vw,26px);color:#ffdf94;white-space:nowrap}
#kbDialog .result-row strong.up{color:#7dedb7}
#kbDialog .result-row strong.down{color:#ff97a1}
#kbDialog .result-symbol{display:grid;place-items:center;border-radius:50%;border:2px solid currentColor;box-shadow:inset 0 0 0 3px #0c162b;flex:none;color:var(--tone);width:36px;height:36px;background:#0d1730;font:21px Bangers,Impact,sans-serif}
#kbDialog .result-symbol .ui-icon{width:23px;height:23px}
#kbDialog .kb-results.portrait-pair{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#kbDialog .portrait-pair .result-row{display:flex;flex-direction:column;align-items:stretch;text-align:center;padding:0;gap:0;border:1px solid var(--tone);border-radius:13px;background:linear-gradient(140deg,#263556,#0b1226)}
#kbDialog .portrait-pair .result-row:only-child{grid-column:1/-1;justify-self:center;width:min(100%,32dvh,245px)}
#kbDialog .portrait-pair .result-art{width:100%;border-radius:0;aspect-ratio:1;max-height:34dvh}
#kbDialog .portrait-pair .result-art:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 78%,#1019319c)}
#kbDialog .portrait-pair .result-info{padding:10px 5px 12px;align-content:center;gap:5px;flex:1}
#kbDialog .portrait-pair .result-info small{font-size:clamp(15px,4.5vw,19px);font-weight:800}
#kbDialog .portrait-pair .result-row strong{margin:0 0 10px}
#kbDialog .kb-body:has(.kb-results) .kb-main{box-shadow:inset 0 1px #ffefaa,0 3px #7f411e;margin-bottom:3px}
#kbDialog .kb-grid .kb-card img{object-fit:cover;border-radius:6px;aspect-ratio:1;height:auto;width:min(100%,16dvh);margin:0 auto 5px}
#kbDialog .kb-grid .kb-card{background:#101a33;color:#fff2ce;border:1px solid #f2c66d}
@media(prefers-reduced-motion:no-preference){
 #kbDialog .result-row{animation:rowIn .32s var(--delay) cubic-bezier(.16,.78,.23,1) backwards}
 #kbDialog .result-art img{animation:portraitIn .44s var(--delay) ease-out backwards}
 #kbDialog .result-row strong{animation:kbRow .24s calc(var(--delay) + 90ms) backwards}
 #kbDialog .kb-body:has(.kb-results) h2{animation:kbRow .23s ease-out both}
 #kbDialog .kb-grid .kb-card{animation:kbRow .23s ease-out both}
}
@keyframes rowIn{from{opacity:0;transform:translate(var(--side),8px)}to{opacity:1;transform:none}}
@keyframes portraitIn{from{transform:scale(1.06)}to{transform:none}}
`);
    document.head.append(css);
    for(const id of ["bonus","malus"]) $(id)?.closest(".setting")?.remove();
    $("auction").classList.add("kb-strategie");
    let locked=false,history=[],topClone=0,turnBlind=false,turnTrue=false;
    const modal=node("dialog");modal.id="kbDialog";modal.setAttribute("aria-labelledby","kbTitle");document.body.append(modal);
    modal.oncancel=e=>e.preventDefault();
    document.head.append(node("style",`#kbDialog{--gold:#ffdb91;--dusk:linear-gradient(96deg,#192949 0%,#192949ed 37%,#18294a00 73%),url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20420%2096%22%20preserveAspectRatio%3D%22none%22%3E%0A%3Cdefs%3E%0A%3ClinearGradient%20id%3D%22sky%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23172443%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2367628b%22%2F%3E%3C%2FlinearGradient%3E%0A%3CradialGradient%20id%3D%22glow%22%3E%3Cstop%20stop-color%3D%22%23ffcd8c%22%20stop-opacity%3D%22.55%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23ffcc86%22%20stop-opacity%3D%220%22%2F%3E%3C%2FradialGradient%3E%0A%3Cg%20id%3D%22pine%22%20fill%3D%22%230d172d%22%3E%3Cpath%20d%3D%22M0%200l-4%2010%202-1-6%209%204-1-8%2010%2010-2v7h4v-7l10%202-8-10%204%201-6-9%202%201Z%22%2F%3E%3C%2Fg%3E%0A%3C%2Fdefs%3E%0A%3Cpath%20fill%3D%22url%28%23sky%29%22%20d%3D%22M0%200H420V96H0Z%22%2F%3E%0A%3Ccircle%20cx%3D%22336%22%20cy%3D%2242%22%20r%3D%2273%22%20fill%3D%22url%28%23glow%29%22%2F%3E%3Ccircle%20cx%3D%22336%22%20cy%3D%2242%22%20r%3D%2225%22%20fill%3D%22%23ffe2a4%22%2F%3E%0A%3Cpath%20fill%3D%22%23ffedcc%22%20opacity%3D%22.42%22%20d%3D%22M243%2038l55-4%2018%203%2018%201zm98-9%2039-4%2040%204zm-44%2023%2037-5%2056%204z%22%2F%3E%0A%3Cpath%20fill%3D%22%23464968%22%20d%3D%22M120%2086l76-37%2031%2012%2054-28%2023%2020%2017-8%2018%2012%2043-22%2038%2021v40H0Z%22%2F%3E%0A%3Cpath%20fill%3D%22%23777592%22%20d%3D%22M247%2051l34-18%2016%2014-16-8-7%207%202-6z%22%2F%3E%0A%3Cpath%20fill%3D%22%23222d4c%22%20d%3D%22M130%2096l104-26%2030%203%2039-16%2039%2011%2078-25v53z%22%2F%3E%0A%3Cpath%20fill%3D%22%230d172d%22%20d%3D%22M220%2096l73-16%2028-4%2024%201%2034-12%2041-9v40zM301%2031q35%208%2070%200l-5%206q-31%206-60%200zM309%2039h54v3h-54zm-4%2010h62v4h-62zm11-9h5l-1%2042h-7zm35%200h5l4%2042h-7zm-18%200h6v11h-6z%22%2F%3E%0A%3Cuse%20href%3D%22%23pine%22%20x%3D%22392%22%20y%3D%2234%22%2F%3E%3Cuse%20href%3D%22%23pine%22%20x%3D%22410%22%20y%3D%2227%22%2F%3E%3Cuse%20href%3D%22%23pine%22%20x%3D%22381%22%20y%3D%2246%22%2F%3E%3Cuse%20href%3D%22%23pine%22%20x%3D%22295%22%20y%3D%2254%22%2F%3E%0A%3Cpath%20fill%3D%22%23172243%22%20d%3D%22M256%2023q5-2%209%201%202-4%209-4-6%201-9%207zm30-9q5-2%207%200%203-4%208-3-4%200-8%206z%22%2F%3E%0A%3C%2Fsvg%3E%0A") center/100% 100%;width:min(94vw,476px);max-width:96vw;max-height:94vh;max-height:94dvh;overflow:auto;overscroll-behavior:contain;border:1px solid #eab965;border-radius:17px;background:radial-gradient(ellipse at 0 0,#233555,transparent 74%),#0c1429;box-shadow:0 18px 65px #030617aa,0 0 0 3px #0c1429ab,inset 0 0 0 3px #efc77814;color:#fff2d9}
#kbDialog::backdrop{background:radial-gradient(ellipse,#060e2466,#030715d9);backdrop-filter:blur(7px) saturate(.72)}
#kbDialog:has(.veil,.guard-view,.clash)::backdrop{background:#070f21}
#kbDialog .kb-body.kb-body{--pad:clamp(11px,3.7vw,18px);padding:0 var(--pad) var(--pad);gap:clamp(8px,1.7dvh,15px);max-height:92dvh;overflow:auto;scrollbar-width:thin;scrollbar-color:#d0a258 #101933}
#kbDialog .kb-body>h2#kbTitle,#kbDialog .kb-body>.ui-heading{position:relative;isolation:isolate;margin:0 calc(-1 * var(--pad));padding:clamp(14px,2.7dvh,22px) 28% clamp(14px,2.7dvh,22px) var(--pad);background:var(--dusk);text-align:left;border-bottom:1px solid #f6cd7e88;box-shadow:0 5px 16px #040b1e55;flex:none;color:#fff2cf;line-height:1.06;letter-spacing:.045em;text-shadow:1px 2px 0 #10152a,0 2px 8px #09101c;font:400 clamp(24px,4.4dvh,34px)/1.06 Bangers,Impact,sans-serif;overflow-wrap:anywhere}
#kbDialog .kb-body>h2#kbTitle:after{display:none}
#kbDialog .kb-body>h2#kbTitle:before{display:block;content:attr(data-kind);font:700 12px/1.25 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.16em;color:var(--gold);margin-bottom:4px}
#kbDialog .ui-heading .ui-icon{transform:rotate(-6deg);flex:none;border-radius:12px;box-shadow:inset 0 0 12px #ffffff12;background:#0a142c99}
#kbDialog .ui-heading h2{font-size:clamp(23px,6.7vw,32px);overflow-wrap:anywhere}
#kbDialog .ui-summary{border:0;border-radius:7px;padding:8px 10px;background:#070e225e;color:#ffe3ac;box-shadow:inset 0 0 0 1px #ffffff12}
#kbDialog .kb-list{scrollbar-color:#bf955c #101933;scrollbar-width:thin;scroll-padding:4px;overflow-x:hidden;grid-auto-rows:max-content}
#kbDialog .kb-list:empty{display:none}
#kbDialog .kb-body>p{font-size:clamp(16px,2.7dvh,19px);line-height:1.3;color:#e5eafa;overflow-wrap:anywhere;text-wrap:pretty}
#kbDialog .kb-body>p.market-foot{font-size:15px;color:#e8d2a6}
#kbDialog .kb-body button{cursor:pointer;touch-action:manipulation}
#kbDialog .kb-body button:disabled{cursor:default}
#kbDialog .kb-body button:focus-visible{outline:2px solid white;outline-offset:-4px}
#kbDialog .kb-body button.kb-main,#kbDialog .kb-list button.is-primary{font:400 21px/1.05 Bangers,Impact,sans-serif;letter-spacing:.045em;border:1px solid #ffda76;border-radius:9px;box-shadow:inset 0 2px #fff3b68f,0 3px #86421c;margin-bottom:3px;background:linear-gradient(108deg,#ffda64,#ff9626 68%,#ff771c);color:#21192b}
#kbDialog .kb-body button.is-muted.kb-main{border:1px solid #9eabc260;background:#14213a;box-shadow:none;color:#e1e9ff;font:700 18px "Barlow Condensed",sans-serif;margin:0}
#kbDialog .kb-list>button:not([class]),#kbDialog .kb-list>button[class=""]{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;border:1px solid #d1ab7366;color:#fff3d4;background:linear-gradient(110deg,#2b3c5f,#18243d);padding:13px}
#kbDialog .kb-list>button[class=""]:after{content:"›";color:#ffc661;font-size:23px}
#kbDialog .kb-list>input{width:100%;min-width:0;padding:10px;border:1px solid #efbb65;border-radius:10px;color:#291e23;background:#fff0cc;text-align:center;font-size:22px}
#kbDialog .kb-list .kb-card{color:#ffefcf;background:#1c2a47;border:1px solid #b89158;overflow:hidden;padding:0 0 9px}
#kbDialog .kb-card img{object-fit:cover;height:min(19dvh,170px);margin-bottom:8px;border-radius:0}
#kbDialog .ui-panel .market-row{position:relative;overflow:hidden;text-align:left;background:linear-gradient(112deg,#ffffff08,#0000),#0c142a;border-color:var(--tone);color:var(--tone)}
#kbDialog .ui-panel .market-row:after{content:"";position:absolute;height:120%;aspect-ratio:1;right:-20%;top:-12%;border-radius:50%;background:repeating-radial-gradient(circle,currentColor 0 1px,transparent 1px 5px);opacity:.08;pointer-events:none}
#kbDialog .ui-panel .market-row strong{color:#ffedca}
#kbDialog .ui-panel .market-row:disabled{opacity:.55}
#kbDialog .ui-member{border-color:#d4ac6955;background:linear-gradient(95deg,#2e405a,#17223b);box-shadow:inset 0 1px #ffffff12}
#kbDialog .ui-member strong{color:#ffdb88}
#kbDialog .ui-panel .kb-scroll,#kbDialog .kb-body .kb-scroll{background:linear-gradient(108deg,#202e49,#101a32);background:linear-gradient(110deg,color-mix(in srgb,var(--ink) 14%,#0f1a32),#0f192f 85%);border:1px solid #ffffff20;border-left:3px solid var(--ink);color:#f6f5ff}
#kbDialog .kb-scroll small{font-size:16px;line-height:1.19}
#kbDialog .mk-row button.mk-replay{font-size:23px;border-color:#ffffff21;background:#1b2944}
#kbDialog .veil>p{color:#ffedbb;font-size:20px}
#kbDialog .veil .handoff{display:block;font:400 clamp(33px,8vw,47px)/1.1 Bangers,Impact,sans-serif;color:#ffcf69;margin:8px 0;letter-spacing:.04em}
#kbDialog .threat{display:grid;grid-template-columns:24% 1fr;align-items:center;gap:10px;text-align:left;border:1px solid #ff937578;background:radial-gradient(ellipse at left,#632d4090,transparent),#211c32;border-radius:11px;padding:12px}
#kbDialog .threat svg{width:100%;color:var(--strike)}
#kbDialog .threat b{color:var(--strike);font-size:21px;line-height:1.15;display:block;margin:3px 0}
#kbDialog .threat small{font-size:13px;color:#ffb49c;letter-spacing:.1em;text-transform:uppercase}
#kbDialog .threat span{font-size:17px;line-height:1.2;color:#fff3e6}
#kbDialog .guard-label{font-weight:700;font-size:16px;color:#d0e4ff;text-align:left;padding-top:3px}
#kbDialog .guard .kb-list>button.kb-scroll{padding:10px 12px}
#kbDialog .guard button:disabled small.kb-why{color:#ffbe95}
#kbDialog .guard .kb-list{min-height:min(25dvh,145px)}
#kbDialog .clash{display:flex;align-items:center;justify-content:center;overflow:hidden;gap:6px;padding:10px 0}
#kbDialog .clash svg{width:40%;color:#ff957d}
#kbDialog .clash svg:last-child{color:#91d8ff}
#kbDialog .clash b{font:30px Bangers,Impact,sans-serif;color:#ffda73}
@media(hover:hover){#kbDialog button:not(:disabled):hover{filter:brightness(1.16)}}
@media(prefers-reduced-motion:no-preference){
 #kbDialog .kb-body>h2,#kbDialog .ui-heading{animation:kbRow .21s ease-out both}
 #kbDialog .kb-body:not(.ui-panel) .kb-list>button,#kbDialog .threat{animation:kbRow .24s ease-out backwards}
 #kbDialog .kb-body button{transition:transform .14s,filter .14s}
 #kbDialog .clash svg{animation:parry .66s cubic-bezier(.22,.75,.2,1) both}
 #kbDialog .clash svg:last-child{--from:65%;--tilt:15deg}
 #kbDialog .clash b{animation:kbRow .2s .23s both}
}
@keyframes parry{0%{opacity:0;transform:translateX(var(--from,-65%)) rotate(var(--tilt,-15deg))}47%{opacity:1;transform:translateX(0) scale(1.14)}100%{transform:none}}
@media(max-height:560px),(max-width:350px){
 #kbDialog .kb-body.kb-body{gap:7px;--pad:10px}
 #kbDialog .kb-body>h2#kbTitle,#kbDialog .kb-body>.ui-heading{padding-block:9px;font-size:22px}
 #kbDialog .kb-body>h2#kbTitle:before{display:none}
 #kbDialog .ui-heading .ui-icon{width:34px;height:34px;padding:6px}
 #kbDialog .kb-body .kb-list:not(:empty){min-height:92px}
 #kbDialog .ui-top{flex-wrap:wrap}
 #kbDialog .ui-top em{font-size:10px;padding:3px}
}
#kbDialog .guard-view{flex:none;overflow-wrap:anywhere}
#kbDialog .guard-label{margin-top:7px}
#kbDialog .kb-list>button:not([class]):after{content:"›";color:#ffc661;font-size:23px}
#kbDialog .kb-body .kb-list .is-primary{justify-content:center;text-align:center}
#kbDialog .kb-body .kb-list .kb-scroll:disabled{opacity:.8}
#kbDialog .kb-body>.ui-heading>div{flex:1}
#kbDialog .kb-body>p,#kbDialog .ui-summary,#kbDialog .kb-body>button{flex-shrink:0}
#kbDialog .kb-list:not(:empty){flex-shrink:1}
#kbDialog .kb-body .kb-list .kb-card .character-fallback{margin:0 0 8px;display:grid;place-items:center}
@media(max-height:420px){#kbDialog .kb-body .kb-list:not(:empty){min-height:115px}#kbDialog .kb-body .kb-main{position:sticky;bottom:0;z-index:2}}
#kbDialog .kb-list button.kb-player{display:flex;align-items:center;text-align:left;gap:12px;color:#fff3da;background:linear-gradient(110deg,#253859,#121d35);border:1px solid #b5c4e32e;padding:10px 12px}
#kbDialog .kb-player .crest{display:grid;place-items:center;border-radius:50%;border:1px solid var(--player);box-shadow:inset 0 0 0 3px #0f1831;background:#13213a;color:var(--player);font:400 24px Bangers,Impact,sans-serif;width:40px;height:40px;flex:none}
#kbDialog .kb-player b{display:block;color:var(--player);font-size:20px}
#kbDialog .kb-player small{font-size:16px;font-weight:500}
#kbDialog .kb-player:after{content:"›";font-size:26px;margin-left:auto;color:var(--gold)}
#kbDialog .kb-list>button.kb-scroll small{white-space:normal}
#kbDialog .kb-body .kb-list .kb-scroll:disabled{cursor:default}
#kbDialog .kb-body.guard .kb-list{max-height:50dvh}
`));
    function page(title,message=""){
        modal.onclick=null;modal.oncancel=e=>e.preventDefault();
        const body=node("div",undefined,"kb-body"),h=node("h2",title);h.id="kbTitle";
        const list=node("div",undefined,"kb-list");
        body.append(h);
        const privateTurn=title==="Passe le téléphone";
        if(privateTurn){
            body.classList.add("veil");
            const lines=message.split("\n"),detail=node("p");
            detail.append(node("span",lines[0].replace(/ uniquement$/,""),"handoff"),node("span",lines.slice(1).join(" ")));
            body.append(detail);
        }else if(message)body.append(node("p",message));
        body.append(list);
        h.setAttribute("data-kind",privateTurn?"Écran privé":title==="Événement mondial"?"Manche "+round:"KageBid");
        modal.replaceChildren(body);if(!modal.open)modal.showModal();
        return {body,h,list};
    }
    function ask(title,message,options,back="Annuler",grid=false,extra=null){
        return new Promise(resolve=>{
            const initial=modal.open&&modal.getBoundingClientRect?modal.getBoundingClientRect().height:0;
            const {body,h,list}=page(title,message);
            const guard=extra?.className==="guard-view";
            const confirm=options.length===1&&options[0].value===true;
            if(guard&&options.length)body.classList.add("guard");
            if(title!=="Passe le téléphone"&&title!=="Événement mondial"){
                h.setAttribute("data-kind",guard?"Attaque ennemie":confirm?"Confirmation":extra?.className?.includes("kb-results")?"Bilan":grid?"Sélection":options.some(o=>o.scroll)?"Réserve":options.some(o=>o.player)?"Choisis un joueur":options.length?"Choix":"Résultat");
            }
            if(grid)list.classList.add("kb-grid");
            if(guard)list.before(extra);else if(extra)list.append(extra);
            options.forEach(({label,value,card,disabled,scroll,why,player})=>{
                const b=button(label,()=>resolve(value),card?"kb-card":"");
                if(player){
                    b.classList.add("kb-player");
                    b.style.setProperty("--player",["#ff998d","#87d3ff","#8ce5bf","#dfa7ff"][idx(player)]||"#ffda83");
                    const initial=node("span",Array.from(player.name)[0]?.toUpperCase()||"?", "crest");
                    initial.setAttribute("aria-hidden","true");
                    const stats=node("span");
                    stats.append(node("b",player.name),node("small",(live(23)?"???":player.budget)+" M · "+player.team.length+" / "+TEAM_SIZE+" ninjas"));
                    b.replaceChildren(initial,stats);
                }
                if(confirm)b.classList.add("is-primary");
                if(card)b.prepend(createCharacterImage(card));
                if(scroll){
                    b.className="kb-scroll";b.style.setProperty("--ink",colors[scroll.tier]);
                    b.replaceChildren(node("b",scroll.name+" · "+labels[scroll.tier]),node("small",scroll.desc));
                    if(why)b.append(node("small",why,"kb-why"));
                }
                b.disabled=!!disabled;list.append(b);
            });
            const recap=extra?.className?.split(" ").includes("kb-results");
            if(back){
                const foot=button(back,recap?exitWith(resolve):()=>resolve(null),"kb-main");
                if(options.length||guard)foot.classList.add("is-muted");
                body.append(foot);
            }
            if(initial&&modal.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
                const target=modal.getBoundingClientRect().height;
                const shift=(initial-target)/2;
                if(recap&&Math.abs(shift)>2){
                    modal.animate([{height:initial+"px",overflow:"hidden"},{height:target+"px",overflow:"hidden"}],{duration:240,easing:"cubic-bezier(.2,.75,.25,1)"});
                }
                if(!recap&&Math.abs(shift)>2)body.animate([{transform:"translateY("+Math.max(-15,Math.min(15,shift))+"px)",opacity:.68},{transform:"none",opacity:1}],{duration:210,easing:"ease-out"});
            }
            body.querySelector("button:not(:disabled)")?.focus({preventScroll:true});
        });
    }
    const note=(title,message,ok="Continuer",extra)=>ask(title,message,[],ok,false,extra);
    const hand=p=>note("Passe le téléphone",p.name+" uniquement\n"+privacy(p),"Je suis "+p.name);
    const choose=(title,items,back="Annuler",msg="")=>ask(title,msg,items.map(c=>({label:c.name,value:c,card:c})),back,true);
    const people=(title,items)=>ask(title,"",items.map(p=>({player:p,label:p.name+" · "+(live(23)?"???":p.budget)+" M · "+p.team.length+"/5",value:p})));
    const yes=(title,msg)=>ask(title,msg,[{label:"Confirmer",value:true}]);
    const close=()=>{modal.onclick=null;modal.oncancel=e=>e.preventDefault();modal.close();modal.replaceChildren()};
// Trois vues privées de l'enchère, dans la même boîte de dialogue.
    const glyphs={
        scroll:'<path d="M5 4h14a2 2 0 0 1 0 4h-2M5 4a2 2 0 0 1 2 2v12a2 2 0 0 1-4 0v-2h11v2a2 2 0 0 0 4 0V6M5 20h11M10 8h5m-5 4h4"/>',
        shop:'<path d="M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM9 10l1-6m5 6-1-6M5 13v7h14v-7M10 20v-4h4v4"/>',
        team:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1a7 6 0 0 1 14 0v1H5ZM5 6a3 3 0 0 0 0 6m14-6a3 3 0 0 1 0 6M2 18q0-3 3-4m17 4q0-3-3-4"/>',
        check:'<path d="m4 12 5 5L20 6"/>',
        die:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 7h.2M17 7h.2M12 12h.2M7 17h.2M17 17h.2" stroke-width="3"/>'
    };
    function glyph(kind){
        const icon=node("span",undefined,"ui-icon");
        icon.setAttribute("aria-hidden","true");
        icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+glyphs[kind]+'</svg>';
        return icon;
    }
    const techniques=$("inventoryButton"),count=$("inventoryCount");
    techniques.replaceChildren(glyph("scroll"),node("span","Mes techniques","ui-label"),count);
    const teamButton=button("",()=>openMyTeam(),"btn-secondary");
    teamButton.id="teamButton";
    teamButton.replaceChildren(glyph("team"),node("span","Mon équipe","ui-label"));
    const actions=node("div",undefined,"team-actions");
    techniques.before(actions);
    actions.append(techniques,teamButton);
    function drawCount(p){
        count.textContent=String(p.inventory.length);
        count.classList.toggle("new-scroll",!!p.fresh);
        techniques.setAttribute("aria-label","Mes techniques · "+p.inventory.length+" sur 5"+(p.fresh?" · Nouveauté":""));
    }
    function menuTitle(body,h,kind,p,left,right){
        body.classList.add("ui-panel");
        body.style.setProperty("--accent",kind==="shop"?"#ffb48b":kind==="scroll"?"#98dfff":"#ffda83");
        const header=node("div",undefined,"ui-heading");
        const text=node("div");
        text.append(node("span",p.name,"ui-owner"),h);
        header.append(glyph(kind),text);
        const summary=node("div",undefined,"ui-summary");
        summary.append(node("b",left),node("b",right));
        body.prepend(header,summary);
    }
    function exitWith(fn){
        let done=false;
        return value=>{
            if(done)return;
            done=true;
            modal.onclick=null;
            modal.oncancel=e=>e.preventDefault();
            const end=()=>{modal.classList.remove("ui-out");fn(value)};
            if(matchMedia("(prefers-reduced-motion: reduce)").matches)return end();
            modal.classList.add("ui-out");
            setTimeout(end,155);
        };
    }
    function dismissWith(fn){
        const leave=exitWith(fn);
        modal.onclick=e=>{if(e.target===modal)leave(null)};
        modal.oncancel=e=>{e.preventDefault();leave(null)};
        return ()=>leave(null);
    }
    function returnButton(body,resolve){
        const back=button("Retour à l’enchère",dismissWith(resolve),"kb-main");
        body.append(back);
        back.focus({preventScroll:true});
    }
    function squad(){
        return new Promise(resolve=>{
            const p=getPlayer(),{body,h,list}=page("Mon équipe");
            menuTitle(body,h,"team",p,p.team.length+" / "+TEAM_SIZE+" ninjas",p.budget+" M restants");
            const slots=node("div",undefined,"ui-slots");
            for(let i=0;i<TEAM_SIZE;i++)slots.append(node("i",undefined,i<p.team.length?"filled":""));
            list.append(slots);
            if(!p.team.length){
                const empty=node("div",undefined,"ui-empty");
                empty.append(glyph("team"),node("b","Aucun ninja recruté"),node("p","Remporte une enchère pour former ton équipe."));
                list.append(empty);
            }
            let expanded=null;
            p.team.forEach((c,i)=>{
                const row=node("button",undefined,"ui-member");
                row.type="button";
                const portrait=createCharacterImage(c),info=node("div");
                info.append(node("small","NINJA 0"+(i+1)+" · STATS / 100"),node("b",c.name));
                row.append(portrait,info,node("strong",c.price?c.price+" M":"Gratuit"));
                const detail=node("div",undefined,"kc-stats");
                detail.id="kc-stats-"+i;detail.hidden=true;
                row.setAttribute("aria-expanded","false");row.setAttribute("aria-controls",detail.id);
                const values=KageDuels.stats(c);
                KageDuels.cats.forEach((key,j)=>{
                    const line=node("div",undefined,"kc-stat"),bar=node("span"),fill=node("i");
                    line.style.setProperty("--h",KageDuels.hues[j]);
                    fill.style.width=values[j]+"%";bar.append(fill);
                    line.append(node("label",key),bar,node("b",String(values[j])));detail.append(line);
                });
                row.onclick=()=>{
                    const reveal=detail.hidden;
                    if(expanded){expanded.row.setAttribute("aria-expanded","false");expanded.detail.hidden=true;expanded=null}
                    if(reveal){
                        row.setAttribute("aria-expanded","true");detail.hidden=false;expanded={row,detail};
                        detail.scrollIntoView?.({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
                    }
                };
                list.append(row,detail);
            });
            returnButton(body,resolve);
        });
    }
    openMyTeam=function(){if(activeScreen("auction"))return run(squad)};
    function techniquePanel(p,opts){
        return new Promise(resolve=>{
            const {body,h,list}=page("Mes techniques");
            menuTitle(body,h,"scroll",p,p.inventory.length+" / 5 en réserve",p.used+" / 2 utilisées");
            if(!opts.length){
                const empty=node("div",undefined,"ui-empty");
                empty.append(glyph("scroll"),node("b","Réserve vide"),node("p","Gagne une enchère ou visite le marché noir."));
                list.append(empty);
            }
            for(const {value,scroll,disabled,why} of opts){
                const item=button("",()=>resolve(value),"kb-scroll");
                item.disabled=disabled;
                item.style.setProperty("--ink",colors[scroll.tier]);
                const top=node("div",undefined,"ui-top");
                top.append(glyph("scroll"),node("b",scroll.name),node("em",labels[scroll.tier]));
                item.append(top,node("small",scroll.desc));
                if(why)item.append(node("small",why,"kb-why"));
                const row=node("div",undefined,"mk-row");
                const replay=button("↻",()=>openMaki(scroll,p.name,"Aperçu · Aucun parchemin consommé","Retour aux techniques"),"mk-replay");
                replay.setAttribute("aria-label","Revoir l’ouverture de "+scroll.name);
                row.append(item,replay);list.append(row);
            }
            returnButton(body,resolve);
        });
    }

    function randomScroll(tier){
        if(tier===undefined){
            let r=Math.random()*100;tier=weights.findIndex(w=>(r-=w)<0);
        }
        return pick(catalogue.slice(1).filter(c=>c.tier===tier && (players.length>2||![23,41].includes(c.id)))).id;
    }
    async function award(p,id,secret=false,auction=false){
        const full=p.inventory.length>=5;
        close();
        if(!full){p.inventory.push(id);p.fresh=true}
        await openMaki(catalogue[id],p.name,full?"Réserve pleine · 5/5":"Parchemin stocké · "+p.inventory.length+"/5",full?"Gérer ma réserve":"Continuer",secret?"":privacy(p));
        if(!full)return true;
        const i=await ask(catalogue[id].name,catalogue[id].desc+"\nInventaire plein. Quel parchemin remplacer ?",p.inventory.map((x,i)=>({scroll:catalogue[x],value:i})),"Refuser le nouveau");
        if(i!==null){p.inventory[i]=id;p.fresh=true}
        if(!secret&&!auction)await note("Choix enregistré","Cache ton écran avant de rendre le téléphone.","Masquer");
        return i!==null;
    }

    const log=s=>eventHistory.push("M"+round+" · "+s);
// Événements mondiaux. Le tirage choisit une catégorie puis un événement admissible.
    const categories=[
        ["Faveur",30,"#6af5aa"],["Menace",25,"#ff8992"],["Stratégie",35,"#d6a1ff"],["Exceptionnel",10,"#ffd268"]
    ];
    const events=`1|Festival de Konoha|+50 M pour chaque joueur.
2|Réunion des cinq Kage|+100 M pour chaque joueur.
3|Pluie de parchemins|Chacun reçoit un parchemin supplémentaire.
4|Bénédiction de Hagoromo|Un parchemin légendaire pour chacun.
5|Trésor du pays du Feu|Le plus petit budget reçoit 100 M.
6|Reconstruction du village|Récupérez 25 % de votre dernier achat encore en équipe, dans la limite du montant non remboursé.
7|Entraînement intensif|Deux parchemins supplémentaires par joueur.
8|Protection des Anbu|Les attaques par parchemin sont bloquées.|1
9|Marché noir|Ninjas et parchemins coûtent 25 % de moins.|2
10|Volonté du feu|Recevez 25 M par ninja dans votre équipe.
11|Grande guerre ninja|Chaque joueur perd jusqu’à 30 M.
12|Attaque de l’Akatsuki|Chacun perd un parchemin au hasard.
13|Destruction de Konoha|Chaque budget baisse de 20 %.
14|Famine au pays du Vent|Perdez 10 M par ninja dans votre équipe.
16|Sceau d’Orochimaru|Les parchemins sont verrouillés.|1
17|Taxe des Kage|Le plus gros budget perd jusqu’à 100 M.
18|Crise économique|Ninjas et parchemins coûtent 25 % de plus.|2
19|Amaterasu éternel|Perdez jusqu’à 15 M à chaque fin de manche.|3
20|Pillage des bandits|Chacun perd jusqu’à deux parchemins au hasard.
21|Tsukuyomi infini|Le ninja reste caché pour tout le monde, même à la première mise.|2
22|Œil de la vérité|Chaque joueur voit le vrai ninja à son tour.|1
23|Brouillard de Kiri|Les budgets adverses sont masqués.|2
24|Échange des destins|Les joueurs ayant un ninja en passent un au hasard au suivant.
26|Redistribution des richesses|Les budgets sont mis en commun puis répartis équitablement.
27|Confusion mentale|Chaque détenteur passe un parchemin au hasard au suivant.
28|Silence des enchères|Une offre secrète par joueur. La plus haute gagne. En cas d’égalité, tirage au sort. Les parchemins restent en réserve.|1
29|Retour dans le temps|Le dernier achat est remboursé et le ninja retourne dans la pioche.
30|Destin inversé|Le plus petit budget ouvre chaque enchère.|3
31|Enchères éclair|10 secondes pour miser. À zéro, mise de départ à 1 M ou passage automatique. Le chrono s’arrête dans les menus.|1
32|Barrière de chakra|Aucune offre ne peut dépasser 100 M.|2
33|Enchère publique|Regardez ensemble le ninja et les offres. Gardez vos techniques privées.|1
34|Double récompense|Le gagnant reçoit un second ninja gratuit s’il reste une place.|1
35|Chaos dimensionnel|La pioche restante est mélangée.
36|Apparition de Kaguya|Chacun choisit gratuitement un ninja parmi trois, à tour de rôle.
37|Pouvoir des Six Chemins|Chacun reçoit un parchemin mythique.
38|Résurrection générale|Récupérez au hasard un ninja perdu au combat, si possible.
40|Jackpot de Tsunade|Chaque budget est doublé.
42|Jugement divin|Choisissez entre 150 M et un parchemin légendaire.
43|Loterie ninja|Chacun gagne entre 10 et 250 M.
45|Guerre des clans|Recevez un parchemin par paire distincte du même clan. Un ninja ne compte qu’une fois.`.split("\n").map(line=>{
        const [code,name,desc,duration]=line.split("|"),id=Number(code);
        return {id,name,desc,duration:Number(duration)||0,group:id<11?0:id<21?1:id<36?2:3};
    });
    const seen=new Set();
    let world=null,until=0,offers=[],clock=null;
    const live=id=>world?.id===id&&round<=until;
    const publicCard=()=>live(22)||live(33);
    const market=()=>live(9) ? 0.75:live(18)?1.25:1;
    const extreme=(ps,rich=false)=>{
        const n=(rich?Math.max:Math.min)(...ps.map(p=>p.budget));
        return pick(ps.filter(p=>p.budget===n));
    };
    function pairs(p){
        const counts=new Map();
        for(const c of p.team){
            const k=clue(c,"clan");
            if(k)counts.set(k,(counts.get(k)||0)+1);
        }
        return [...counts.values()].reduce((n,x)=>n+Math.floor(x/2),0);
    }
    function possible(id,ps){
        const withTeam=ps.filter(p=>p.team.length);
        switch(id){
            case 6:return ps.some(p=>last(p)&&last(p).price>(last(p).paidBack||0));
            case 10:case 14:return withTeam.length>0;
            case 12:case 20:return ps.some(p=>p.inventory.length);
            case 24:return withTeam.length>=2;
            case 26:return new Set(ps.map(p=>p.budget)).size>1;
            case 27:return ps.filter(p=>p.inventory.length).length>=2;
            case 29:return ps.includes(winner)&&last(winner)?.purchase===round;
            case 34:return deck.length>=2&&ps.some(p=>spaces(p)>=2);
            case 35:return deck.length>=2;
            case 36:return deck.length>=ps.length+2;
            case 38:return ps.some(p=>resurrectable(p).length);
            case 45:return ps.some(p=>pairs(p)>0);
            default:return true;
        }
    }
    function drawWorld(ps){
        const groups=categories.map(([,weight],i)=>({weight,items:events.filter(e=>e.group===i&&!seen.has(e.id)&&possible(e.id,ps))})).filter(g=>g.items.length);
        if(!groups.length)return null;
        let roll=Math.random()*groups.reduce((s,g)=>s+g.weight,0);
        return pick((groups.find(g=>(roll-=g.weight)<0)||groups.at(-1)).items);
    }
    function shareMoney(ps){
        let sum=ps.reduce((n,p)=>n+p.budget,0),open=shuffle(ps);
        while(open.length){
            const avg=Math.floor(sum/open.length);
            const pinned=open.find(p=>spaces(p)>avg);
            if(!pinned){open.forEach((p,i)=>p.budget=avg+Number(i<sum%open.length));break}
            pinned.budget=spaces(pinned);sum-=pinned.budget;open=open.filter(p=>p!==pinned);
        }
    }
// Les cartes de résultat utilisent les objets de la partie, jamais une recherche par nom.
    function resultView(rows,tone="#ffcb73"){
        const box=node("div",undefined,"kb-results");
        box.style.setProperty("--tone",tone);
        const portraits=rows.every(r=>r.card);
        if(portraits&&rows.length<=2)box.classList.add("portrait-pair");
        for(const [i,r] of rows.entries()){
            const item=node("article",undefined,"result-row");
            item.style.setProperty("--delay",Math.min(i,3)*62+"ms");
            item.style.setProperty("--side",i%2?"9px":"-9px");
            if(r.card){
                const art=node("div",undefined,"result-art");
                const image=createCharacterImage(r.card);
                image.decoding="async";
                art.append(image);
                item.append(art);
            }else{
                const badge=node("div",undefined,"result-symbol");
                badge.append(r.scroll?glyph("scroll"):node("b","M"));
                item.append(badge);
            }
            const info=node("div",undefined,"result-info");
            if(r.tag)info.append(node("small",r.tag));
            info.append(node("b",r.card?r.card.name:r.name));
            if(r.detail)info.append(node("span",r.detail));
            item.append(info);
            if(r.value){
                const value=node("strong",r.value);
                if(r.value.startsWith("+"))value.classList.add("up");
                if(r.value.startsWith("−"))value.classList.add("down");
                item.append(value);
            }
            box.append(item);
        }
        return box;
    }
    const moveRow=(card,to,from)=>({card,tag:to.name+" reçoit",detail:"De "+from.name});
    function totals(p,n,scroll=false){
        const sign=n>0?"+":n<0?"−":"";
        return {name:p.name,value:sign+Math.abs(n)+(scroll?"":" M"),scroll,
            detail:scroll?p.inventory.length+" / 5 en réserve":p.budget+" M restants"};
    }

    async function worldEffect(e,ps,rows=[]){
        const id=e.id,lines=[];
        const add=(p,n)=>{p.budget+=n;rows.push(totals(p,n));lines.push(p.name+" +"+n+" M")};
        const take=(p,n)=>{const loss=lose(p,n);rows.push(totals(p,-loss));lines.push(p.name+" −"+loss+" M")};
        const gift=async(p,n,tier)=>{
            let accepted=0;
            for(let i=0;i<n;i++)if(await award(p,randomScroll(tier)))accepted++;
            if(n)rows.push(totals(p,accepted,true));
        };
        if(id===5)add(extreme(ps),100);
        else if(id===17)take(extreme(ps,true),100);
        else if(id===26){shareMoney(ps);for(const p of ps){rows.push({name:p.name,value:p.budget+" M",detail:"Nouveau budget"});lines.push(p.name+" · "+p.budget+" M")}}
        else if(id===29){
            const c=last(winner);remove(winner,c);recycle(c);
            const refund=receipt(winner,c);
            rows.push({card:c,tag:winner.name,detail:"Retour dans la pioche",value:"+"+refund+" M"});
            lines.push(winner.name+" +"+refund+" M · "+c.name);
        }else if(id===35)deck=shuffle(deck);
        else if(id===24||id===27){
            const field=id===24?"team":"inventory",ring=ps.filter(p=>p[field].length);
            const gifts=ring.map(p=>p[field].splice(Math.floor(Math.random()*p[field].length),1)[0]);
            ring.forEach((p,i)=>{
                const q=ring[(i+1)%ring.length];
                if(id===24){recruit(q,gifts[i]);rows.push(moveRow(gifts[i],q,p));lines.push(q.name+" reçoit "+gifts[i].name)}
                else{q.inventory.push(gifts[i]);q.fresh=true;rows.push({scroll:true,name:q.name,detail:"Reçoit un parchemin de "+p.name})}
            });
        }else for(const p of ps){
            switch(id){
                case 1:case 2:add(p,id===1?50:100);break;
                case 3:case 4:case 7:case 37:case 45:await gift(p,id===45?pairs(p):id===7?2:1,id===4?3:id===37?4:undefined);break;
                case 6:{
                    const c=last(p);
                    if(c){const n=Math.min(Math.ceil(c.price/4),c.price-(c.paidBack||0));if(n){c.paidBack=(c.paidBack||0)+n;add(p,n)}}
                    break;
                }
                case 10:add(p,25*p.team.length);break;
                case 11:case 13:case 14:take(p,id===11?30:id===13?Math.ceil(p.budget/5):10*p.team.length);break;
                case 12:case 20:{
                    const n=Math.min(p.inventory.length,id===12?1:2);
                    for(let i=0;i<n;i++)p.inventory.splice(Math.floor(Math.random()*p.inventory.length),1);
                    rows.push(totals(p,-n,true));lines.push(p.name+" −"+n+" 📜");break;
                }
                case 36:{
                    await hand(p);
                    const c=await choose("Choisis ton ninja",shuffle(deck).slice(0,3),null);
                    deck.splice(deck.indexOf(c),1);recruit(p,c);rows.push({card:c,tag:p.name+" recrute"});lines.push(p.name+" · "+c.name);break;
                }
                case 38:{
                    const choices=resurrectable(p);if(!choices.length)break;
                    const c=pick(choices);p.grave.splice(p.grave.indexOf(c),1);
                    deck=deck.filter(x=>key(x)!==key(c));recruit(p,c);rows.push({card:c,tag:p.name+" retrouve"});lines.push(p.name+" · "+c.name);break;
                }
                case 40:add(p,p.budget);break;
                case 42:{
                    await hand(p);
                    const cash=await ask("Jugement divin","Ta récompense",[{label:"+150 M",value:true},{label:"Parchemin légendaire",value:false}],null);
                    if(cash)p.budget+=150;else await award(p,randomScroll(3),true);
                    await note("Choix enregistré","Cache ton écran avant de rendre le téléphone.","Masquer");break;
                }
                case 43:add(p,10+Math.floor(Math.random()*241));break;
            }
        }
        return lines.join("\n");
    }
// Sceau vectoriel. Aucun tirage aléatoire ici pour préserver le tirage du jeu.
    function worldPanel(e,number){
        const hidden=!e;
        const [label,,tint]=hidden?["Manche "+number,0,"#ffca75"]:categories[e.group];
        const panel=node("div",undefined,"world-panel"+(hidden?" world-closed":" world-open"));
        panel.style.setProperty("--tone",tint);
        const symbols=[
            '<path d="M0 0C-24-2-23-20 0-34C23-20 24-2 0 0Z" transform="rotate(0)"/>'+[72,144,216,288].map(n=>'<path transform="rotate('+n+')" d="M0 0C-24-2-23-20 0-34C23-20 24-2 0 0Z"/>').join('')+'<circle r="7" fill="#162339"/>',
            '<path d="M-5-36Q16-24 12-4Q21-10 20-20C45 15 16 33 1 33C-21 34-39 12-21-14Q-22 0-15 2Q-2-9-5-36Z"/><path d="M1 32Q-17 24 0-3Q20 19 1 32" fill="#17162c"/>',
            '<path d="M-36 0Q0-38 36 0Q0 38-36 0Z"/><circle r="15" fill="#151733"/><path d="M0-12L4-3L10 0L4 3L0 12L-4 3L-10 0L-4-3Z"/>',
            '<path d="M0-39L7-11L26-26L12-7L39 0L12 7L26 26L7 11L0 39L-7 11L-26 26L-12 7L-39 0L-12-7L-26-26L-7-11Z"/><path d="M0-12L8 0L0 12L-8 0Z" fill="#412516"/>',
            '<path d="M0-34L34 0L0 34L-34 0Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M0-21L6-6L21 0L6 6L0 21L-6 6L-21 0L-6-6Z"/>'
        ];
        const seal=node("div",undefined,"world-seal");seal.setAttribute("aria-hidden","true");
        const repeat=(n,shape)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+')">'+shape+'</g>').join("");
        seal.innerHTML='<svg viewBox="-110 -110 220 220" fill="none" stroke="currentColor">'+
            '<circle class="seal-wave" r="68"/><g class="seal-rim"><circle r="96" opacity=".36"/><circle r="91" stroke-width="3" stroke-dasharray="58 13.47"/>'+
            repeat(8,'<path d="M0-104l4 8-4 8-4-8Z" fill="currentColor"/><path d="M9-84l4 5 1-6m4 2 3 6 2-5m4 1 1 6 4-4m3 1 1 5 5-3m2 2 1 5 5-2" stroke-width="2"/>')+
            '</g><g class="seal-axis"><circle r="73" stroke-width="1.4"/><circle r="69" stroke-dasharray="1.4 4.62" stroke-width="4"/>'+
            repeat(4,'<path d="M0-67L51-14L0 4L-51-14Z" opacity=".47"/><path d="M0-66L5-55L0-49L-5-55Z" fill="currentColor"/>')+
            '</g><circle r="46" fill="#0e162a" stroke-width="2"/><circle r="42" opacity=".44"/><g class="seal-core" fill="currentColor" stroke="none">'+symbols[hidden?4:e.group]+'</g></svg>';
        if(!hidden){
            for(let i=0;i<20;i++){
                const ray=node("i");ray.style.setProperty("--angle",i*137.51+"deg");
                ray.style.setProperty("--delay",(230+(i%6)*48)+"ms");
                ray.style.setProperty("--travel",(5.8+(i%5)*.57)+"em");
                seal.append(ray);
            }
        }
        panel.append(seal,node("b",label),node("h3",hidden?"Le sceau est prêt":e.name),
            node("p",hidden?"Réunissez les joueurs autour de l’écran.":e.desc));
        if(!hidden)panel.append(node("strong",e.duration?e.duration===1?"Prochaine manche":"Prochaines "+e.duration+" manches":"Effet immédiat"));
        return panel;
    }
    async function revealWorld(e,number){
        await note("Événement mondial","","Révéler",worldPanel(null,number));
        await note("Événement mondial","","Continuer",worldPanel(e,number));
    }

    async function globalEvent(){
        const ps=active(),e=drawWorld(ps);
        if(!e)return;
        seen.add(e.id);
        await revealWorld(e,round);
        world=e.duration?e:null;until=round+e.duration;
        const rows=[],outcome=await worldEffect(e,ps,rows);
        log("Événement mondial · "+e.name+(outcome?" — "+outcome.replaceAll("\n"," / "):""));
        if(rows.length)await note(e.name,"","Continuer",resultView(rows,categories[e.group][2]));
        else if(outcome)await note(e.name,outcome,"Continuer");
        close();
    }
    function stopClock(){clearInterval(clock);clock=null}
    function startClock(){
        if(!live(31))return;
        stopClock();
        let left=10000,lastTick=Date.now();
        const tick=()=>{
            const now=Date.now();
            if(!activeScreen("auction")){stopClock();return}
            if(!locked&&!modal.open)left-=now-lastTick;
            lastTick=now;
            write("activeEffects","⏱ "+Math.max(0,Math.ceil(left/1000))+" s · "+badges(getPlayer()));
            if(left<=0&&!locked){
                stopClock();
                if(currentBid)passBid();else{$("bidAmount").value=1;bid()}
            }
        };
        tick();clock=setInterval(tick,150);
    }
    function secretOffer(p,amount){
        offers.push({p,amount});p.cap=false;
        const next=nextIndex(currentPlayer,i=>!offers.some(o=>o.p===players[i]));
        if(next!==null){currentPlayer=next;transfer();return}
        const best=Math.max(...offers.map(o=>o.amount));
        highestBidder=idx(pick(offers.filter(o=>o.amount===best)).p);
        currentBid=best;topClone=0;settle();
    }

    function charge(p,n,clone=0){
        if(n-clone<=1)return 1;
        return Math.max(1,Math.ceil((n-clone)*market()*(p.half ? 0.5 : 1)*(p.mark?1.25:1))-(p.save?20:0));
    }
    function free(p){
        const held=p===lead()?charge(p,currentBid,topClone)-1:0;
        return Math.max(0,p.budget-spaces(p)-held);
    }
    function lose(p,n){
        const taken=Math.min(free(p),n);
        if(taken){p.budget-=taken;p.loss=taken}
        return taken;
    }
    function gain(p,n){
        const earned=n*(p.double?2:1);p.double=false;p.budget+=earned;return earned;
    }
    function max(p){
        let n=Math.floor((p.budget-spaces(p)+1+(p.save?20:0))/(market()*(p.half ? 0.5 : 1)*(p.mark?1.25:1)));
        return Math.min(live(32)?100-boosted(p):Infinity,p.cap?50:Infinity,Math.max(1,n));
    }
    const boosted=p=>p.clone?20:0;
    const minimum=p=>Math.max(1,currentBid+1-boosted(p));
    const frozen=p=>p.freezeAt===round;
    const sealed=p=>live(16)||live(28)||p.sealFrom<=round&&round<=p.sealUntil;
    const immune=p=>live(8)||p.guard>=round;

    const last=p=>p.team.filter(c=>c.owner===idx(p)&&c.price>0).sort((a,b)=>b.purchase-a.purchase)[0];
    const more=p=>spaces(p)>(p===lead()?1:0);
    const canLose=p=>p.team.length>0&&free(p)>=1;
    const others=p=>players.filter(q=>q!==p);
    const playable=p=>spaces(p)>0&&!passed.has(idx(p));
    const lastCopy=p=>history.slice().reverse().find(h=>h.p!==p&&h.id!==59);
    const copied=p=>lastCopy(p)?.id;
    const hiddenCopy=(p,raw)=>raw===59&&lastCopy(p)?.round===round&&secretAttacks.has(copied(p));
    const effect=(p,id)=>id===59?copied(p):id;
    const upcoming=n=>deck.slice(-n).reverse();
    function receipt(p,c){
        const m=Math.max(0,c.price-(c.paidBack||0));p.budget+=m;return m;
    }
    function remove(p,c){p.team.splice(p.team.indexOf(c),1)}
    function recruit(p,c){
        p.team.push({...clean(c),price:0});
    }
    function recycle(c){deck.unshift(clean(c))}
    function kill(q,c){
        remove(q,c);q.grave.push(clean(c));
        // Si le paquet minimal est épuisé, la carte revient en toute fin de pioche.
        if(deck.length+1<players.reduce((s,p)=>s+spaces(p),0))recycle(c);
    }
    function resurrectable(p){return p.grave.filter(c=>key(c)!==key(currentCharacter)&&!players.some(q=>q.team.some(x=>key(x)===key(c))))}
    function targetOK(id,p,q){
        if(!q||p===q)return false;
        if(id===43&&(publicCard()||live(21)))return false;
        if(id===49&&live(32)&&currentBid+30>100)return false;
        if(id===8)return !!q.team.length;
        if(id===10)return !!q.inventory.length;
        if(immune(q))return false;
        switch(id){
            case 3:case 4:case 12:case 18:case 23:case 31:case 53:return free(q)>0;
            case 5:return spaces(q)&&!q.cap;
            case 19:return spaces(q)&&!q.fire;
            case 20:return spaces(q)&&q!==lead()&&!q.mark;
            case 21:return spaces(q)&&!q.fog;
            case 26:return playable(q)&&!q.skip;
            case 32:case 42:return canLose(q);
            case 33:return spaces(q)&&q.freezeAt!==round+1;
            case 34:return !!q.inventory.length;
            case 38:return more(p)&&canLose(q);
            case 40:return p.team.length&&q.team.length;
            case 41:return canLose(q)&&players.some(r=>r!==p&&r!==q&&more(r));
            case 43:return playable(q)&&!q.fake&&deck.length;
            case 45:return spaces(q)&&!sealed(q)&&q.sealFrom!==round+1;
            case 49:return playable(q)&&q!==lead()&&!q.skip&&!(currentBid&&frozen(q))&&max(q)>=currentBid+30;
            default:return true;
        }
    }
    function reason(p,raw){
        const id=effect(p,raw);
        if(!id)return "Aucune technique adverse à copier";
        if(live(21)&&id===14)return "Tsukuyomi infini actif";
        if(live(30)&&id===16)return "Destin inversé actif";
        if(reactions.includes(id))return "En réaction à une attaque";
        if(sealed(p))return "Inventaire scellé";
        if(p.used>=2)return "Deux techniques déjà utilisées";
        if(targeted.includes(id)&&!others(p).some(q=>targetOK(id,p,q)))return "Aucune cible disponible";
        switch(id){
            case 6:case 7:if(!clue(currentCharacter,id===6?"village":"clan"))return "Information absente de cette carte";break;
            case 9:if(p.save)return "Réduction déjà active";break;
            case 13:if(!last(p)||last(p).volonte||last(p).paidBack>=last(p).price)return "Aucun achat à rembourser";break;
            case 14:if((!isHidden(p)&&!p.fake&&p.secretCheck!==round)||turnTrue)return "Carte déjà visible";break;
            case 16:if(forcedStarter!==null)return "Premier joueur déjà choisi";break;
            case 17:if(!p.loss)return "Aucune perte à récupérer";break;
            case 25:case 51:if(!more(p)||deck.length<(id===51?5:1))return "Pas assez de cartes ou de places";break;
            case 27:case 55:if(deck.length<(id===27?2:5))return "Pioche insuffisante";break;
            case 28:if(currentBid||!deck.length)return "Avant la première mise uniquement";break;
            case 29:if(p.double)return "Gain doublé déjà actif";break;
            case 30:if(!last(p)||!free(p)&&last(p).price<=(last(p).paidBack||0))return "Aucun achat annulable";break;
            case 35:if(free(p)<10)return "Il faut 10 M disponibles";break;
            case 36:if(p.clone||max(p)+20<=currentBid||currentBid&&frozen(p))return "Clonage indisponible";break;
            case 39:if(p.half)return "Réduction déjà active";break;
            case 44:if(!more(p)||!resurrectable(p).length)return "Aucun ninja à ressusciter ou équipe pleine";break;
            case 47:if(!p.team.length||deck.length<3)return "Il faut un ninja et trois cartes en pioche";break;
            case 48:if(!currentBid)return "Aucune enchère à relancer";break;
            case 52:if(p.shield)return "Protection déjà active";break;
            case 54:if(!others(p).some(q=>!immune(q)&&spaces(q)))return "Aucune cible disponible";break;
            case 56:if(!p.team.some(c=>upgrades(c).length))return "Aucune évolution disponible dans la pioche";break;
            case 58:if(immune(p))return "Immunité déjà active";break;
        }
        return "";
    }
    function isHidden(p){if(live(21))return true;if(publicCard())return false;return !turnTrue&&(turnBlind||p!==players[starter]||p.blindUntil>=round&&p.blindFrom<=round)}
    function badges(p){
        return [world&&round<=until&&("✦ "+world.name+" · "+(until-round+1)+" m."),p.save&&"−20 M",p.half&&"−50 %",p.mark&&"+25 %",p.cap&&"Plafond 50 M",p.clone&&"Bluff +20 M",p.double&&"Gain ×2",p.shield&&"Protection",immune(p)&&"Immunité",p.fire&&"Feu ×"+p.fire,sealed(p)&&"Sceau",frozen(p)&&"Surenchère bloquée",p.blindUntil>=round&&p.blindFrom<=round&&"Aveuglé"].filter(Boolean).join(" • ");
    }
    function uiPrice(){
        const p=getPlayer(),n=Number($("bidAmount").value),total=n+boosted(p),cost=charge(p,n);
        write("bidButton",live(28)?"Sceller ma mise":currentBid||p.clone?"Enchérir à "+total+" M":"Valider ma mise");
        write("modifiedPrice",!$("bidButton").hidden&&cost!==total?"Prix réel si tu gagnes • "+cost+" M":"");
    }
    function render(keep=false){
        const p=getPlayer(),input=$("bidAmount"),low=minimum(p),high=max(p);
        const blocked=high<low||currentBid>0&&frozen(p);
        const old=Number(input.value);
        input.min=low;input.max=high;
        input.value=Math.min(high,Math.max(low,keep&&old?old:currentBid?currentBid+10-boosted(p):50));
        write("activePlayer",p.name+" • "+p.budget+" M");updateScoreboard();
        [...$("scoreboard").children].forEach((s,i)=>s.querySelector("strong").append(" · "+players[i].inventory.length+" 📜"));
        if(live(23))[...$("scoreboard").children].forEach((el,i)=>{if(i!==currentPlayer)el.querySelector("b").textContent="??? M"});
        if(p.fake&&!turnTrue&&!publicCard()&&!live(21)){
            const real=currentCharacter;
            try{currentCharacter=p.fake;displayCard("cardContainer",false)}finally{currentCharacter=real}
        }else displayCard("cardContainer",isHidden(p));
        refreshMarket(p);
        $("inventoryButton").hidden=false;
        drawCount(p);
        write("offerText",live(28)?"Ta mise secrète":currentBid?lead().name+" propose "+currentBid+" M":"Mise de départ");
        $("priceControl").hidden=$("bidButton").hidden=blocked;
        $("passButton").hidden=!currentBid;
        write("budgetInfo",blocked?"Tu dois passer ou utiliser une technique.":"Mise maximale : "+high+" M");
        write("activeEffects",badges(p));write("bidError","");uiPrice();
        showScreen("auction");
    }
    function transfer(){
        stopClock();
        turnTrue=false;turnBlind=false;revealed=false;
        $("inventoryButton").hidden=true;
        write("activeEffects","");write("offerText","");write("modifiedPrice","");
        showTransition();
        if(live(33))write("transitionMessage","Enchère publique · Tous peuvent regarder !");
        if(live(28))write("continueButton","Faire ma mise secrète");
    }
    function prepare(){
        offers=[];
        if(world&&round>until)world=null;
        passed.clear();currentCharacter=deck.pop();currentPlayer=starter;
        highestBidder=null;currentBid=0;topClone=0;
        players.forEach(p=>{p.used=0;p.fake=null;p.clone=false});
        transfer();
    }
    function settle(){
        stopClock();
        winner=lead();
        const cost=charge(winner,currentBid,topClone);
        winner.budget-=cost;
        winner.team.push({...clean(currentCharacter),price:cost,owner:idx(winner),purchase:round});
        winner.save=winner.mark=winner.half=false;
        let messages=[];
        if(live(34)&&spaces(winner)&&deck.length){
            const bonusNinja=deck.pop();recruit(winner,bonusNinja);
            messages.push("Ninja bonus · "+bonusNinja.name);log(winner.name+" reçoit "+bonusNinja.name);
        }
        if(live(28))messages.push(offers.map(o=>o.p.name+" "+o.amount+" M").join(" · "));
        for(const p of players){
            if(live(19)&&spaces(p)){
                const burn=Math.min(15,p.budget-spaces(p));
                if(burn){p.budget-=burn;messages.push(p.name+" −"+burn+" M")}
            }
            if(p.fire){const m=Math.min(10,Math.max(0,p.budget-spaces(p)));if(m){p.budget-=m;p.loss=m;messages.push(p.name+" −"+m+" M")}p.fire--}
        }
        write("winnerName",winner.name+" remporte le ninja !");displayCard("revealedCard");
        write("purchasePrice","Prix payé : "+cost+" M");
        write("remainingBudget",live(23)?"Budget masqué":"Budget restant : "+winner.budget+" M");
        write("remainingSlots",winner.team.length+" / "+TEAM_SIZE+" ninjas");
        write("eventMessage",messages.join(" • "));write("nextButton","Continuer");
        log(winner.name+" recrute "+currentCharacter.name+" pour "+cost+" M");
        showScreen("reveal");
    }
    function progress(){
        // Pas de blocage si une technique complète une équipe ou si tout le monde passe.
        let next;
        for(let i=0;i<players.length+1;i++){
            next=nextIndex(currentPlayer,j=>!passed.has(j)&&j!==highestBidder);
            if(next===null)break;
            if(!players[next].skip||!currentBid){currentPlayer=next;return transfer()}
            players[next].skip=false;passed.add(next);log(players[next].name+" passe (Blocage)");
        }
        if(highestBidder!==null)return settle();
        const eligible=active();
        if(eligible.length<=1){stopClock();deck.push(currentCharacter);return finishGame()}
        currentPlayer=starter=idx(eligible[0]);passed.clear();transfer();
    }
    function waitForClick(button){
        return new Promise(resolve=>button.onclick=()=>{
            button.onclick=null;
            button.disabled=true;
            resolve();
        });
    }
// Emblèmes en encre vectorielle. Les identifiants correspondent au catalogue.
    function inkArt(id){
        const path=(d,fill="currentColor")=>'<path fill="'+fill+'" d="'+d+'"/>';
        const circle=(r,x=0,y=0,fill="none",stroke="currentColor",w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
        const turn=(deg,art)=>'<g transform="rotate('+deg+')">'+art+'</g>';
        const repeat=(n,art)=>Array.from({length:n},(_,i)=>turn(i*360/n,art)).join("");
        const shift=(x,y,s,art)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+art+'</g>';
        const light="#fff1c7",dark="#231632";
        const eye=path("M-52-19Q-38-18-24-14Q0-27 24-14L52-19Q44-14 38-5Q4 40-38-5Z")+
            path("M-36-6Q0-29 36-6Q0 28-36-6Z",light)+circle(15,0,-2,"currentColor")+circle(6,0,-2,dark)+circle(3,-5,-8,light,light);
        const rings=Array.from({length:5},(_,i)=>circle(6+i*7)).join("");
        const bolt=path("M9-46L-31 7L-5 3L-14 44L33-15L5-9L24-46Z");
        const spark=path("M0-42L9-9L37 0L9 9L0 42L-9 9L-37 0L-9-9Z");
        const flame=path("M-4-48Q30-19 16 2Q28-3 27-20C62 36 6 45 0 45C-28 43-51 17-22-21Q-23-8-15-5Q0-24-4-48Z")+path("M3-11C8 15 29 14 1 39Q-17 35-16 10Q-9 22 3-11",light);
        const swirl=repeat(3,path("M0 0C44-18 30-34 9-43C51-34 53 4 0 0"));
        const coin=circle(32,0,0,"currentColor")+circle(26,0,0,"none",light)+path("M-10-10H10V10H-10Z",light);
        const arrow=path("M-41-17H11V-29L40-12L11 4V-8H-41Z");
        const blade=path("M0-46L10-11L3 8H14V13H4V30H-4V13H-14V8H-3L-10-11Z")+circle(5,0,35);
        const sword=turn(43,blade)+turn(-43,blade);
        const shield=path("M0-43Q13-31 36-30Q38 23 0 45Q-38 23-36-30Q-13-31 0-43")+path("M0-34L0 33Q26 14 28-23Q13-25 0-34",light);
        const flower=repeat(6,path("M0 0Q-19-17 0-43Q19-17 0 0"))+circle(8,0,0,light);
        const scroll=path("M-25-29H24V29H-25ZM-32-39H32V-31H-32ZM-32 31H32V39H-32Z")+path("M-17-19H16V-16H-17ZM-17-9H11V-6H-17ZM-17 1H17V4H-17ZM-17 11H3V14H-17Z",light);
        const skull=path("M-27-16C-24-45 25-45 27-16L23 6L12 13L10 25H-10L-12 13L-23 6Z")+path("M-20-12L-4-6L-12 1L-19-1ZM20-12L4-6L12 1L19-1ZM0 0L4 9H-4Z",light);
        const star=repeat(4,path("M0-43Q-3-15 16-9L0 5L-12-3Z"))+circle(6,0,0,light);
        const lock=path("M-28-6H28V33H-28Z")+circle(20,0,-9,"none","currentColor",7)+circle(6,0,9,light,light)+path("M0 9L5 26H-5Z",light);
        const helmet=path("M-38 17L-30-14Q0-49 30-14L38 17L42 33L27 27L16 19L12 35L0 43L-12 35L-16 19L-27 27L-42 33Z",dark)+
            path("M-52-40Q-33-16 0-17Q33-16 52-40Q43-12 21-6L0 1L-21-6ZM-37 9L-27-5L-17 1L-23 16ZM37 9L27-5L17 1L23 16ZM-18 13L0 22L18 13L9 31L0 36L-9 31Z")+
            path("M-18 1L-4 6L-8 10L-16 8ZM18 1L4 6L8 10L16 8ZM-9 23H9L0 29Z",light)+shift(0,-19,.41,spark);
        const gate=path("M-49-34Q0-22 49-34L44-22H24V-11H39V-5H24L30 38H15V-5H-15V38H-30L-24-5H-39V-11H-24V-22H-44ZM-15-22V-11H15V-22Z");
        const mission=l=>repeat(8,shift(0,-37,.19,spark))+circle(30,0,0,"currentColor")+circle(26,0,0,"none",light)+'<text y="16" text-anchor="middle" font-family="serif" font-size="47" font-weight="900" font-style="italic" fill="'+light+'">'+l+'</text>';
        const moon=circle(36,0,0,"currentColor")+circle(30,13,-10,light,light);
        const art={
            1:mission("D"),2:mission("B"),3:scroll+turn(45,path("M-4-45H4V45H-4",dark)),4:sword,5:lock+shift(0,13,.28,bolt),
            6:rings+circle(5,18,-12,"currentColor")+path("M0 0L-7-38L24-34Z"),7:repeat(3,shift(0,-30,.28,blade))+circle(14,0,0,"currentColor")+repeat(4,circle(7,0,-26,"currentColor")),
            8:gate+shift(0,10,.58,eye),9:coin+shift(20,18,.48,shield),10:turn(-20,scroll)+shift(8,8,.69,eye),
            11:mission("A"),12:shift(-8,5,.9,coin)+turn(-30,arrow),13:flame+shift(0,17,.38,flower),14:eye+repeat(3,circle(3,0,-12,dark,dark)),
            15:helmet,16:turn(30,blade)+shift(13,3,.73,bolt),17:flower+path("M-5-22H5V-5H22V5H5V22H-5V5H-22V-5H-5Z",dark),
            18:gate+shift(0,0,.85,flame),19:flame+shift(0,15,.47,eye),20:repeat(3,shift(0,-20,.45,swirl))+circle(11),
            21:eye+turn(-28,path("M-55 8L60-2L34 7L-38 14Z",dark)),23:repeat(2,turn(15,arrow))+shift(0,0,.42,coin),24:mission("S"),
            25:circle(36)+repeat(5,shift(0,-31,.28,star))+shift(0,0,.65,scroll),26:circle(35,0,0,"none","currentColor",7)+turn(45,path("M-4-36H4V36H-4Z")),
            27:repeat(12,shift(0,-35,.23,spark))+eye+circle(12,0,-2,light),28:swirl+circle(8,0,0,dark),
            29:repeat(9,path("M0-47Q-19-29 0 1Q-3-12 0-47Z"))+shift(0,0,.59,flame),
            30:circle(34)+eye+turn(35,path("M-3-45H3V45H-3Z",dark)),31:sword+shift(0,3,.58,helmet),32:sword+skull,
            33:moon+shift(0,8,.76,eye),34:repeat(6,shift(0,-30,.38,bolt))+shift(0,0,.66,bolt),
            35:turn(-14,path("M-30-30H30V30H-30Z")+[-17,17].map(x=>[-17,17].map(y=>circle(5,x,y,light,light)).join("")).join("")+circle(5,0,0,light,light)),
            36:shift(-23,-4,.56,helmet)+shift(23,-4,.56,helmet)+shift(0,12,.67,helmet),
            37:turn(39,path("M-17-32H17V30H-17Z")+circle(17,0,29,light)+circle(10,0,29)+circle(4,0,29)),
            38:turn(145,blade)+shift(10,-9,.84,arrow),39:gate+shift(0,5,.64,helmet),40:repeat(2,arrow)+circle(39),
            41:turn(20,blade)+shift(-12,10,.77,skull),42:repeat(12,shift(0,-32,.25,spark))+circle(24)+circle(14,0,0,"currentColor"),
            43:repeat(3,shift(0,-19,.57,star))+shift(0,0,.54,eye),44:gate+shift(0,7,.83,skull),
            45:repeat(8,path("M-11-45H11V-41H-11ZM-10-38H-2V-34H-10ZM2-38H10V-34H2ZM-9-31H9V-27H-9Z"))+shift(0,0,.5,swirl),
            46:circle(38)+circle(32)+shift(0,0,.65,spark),47:path("M-28 36Q-55 16-15 5Q21-5 12-17L-7-18L-23-29L3-42Q64-6 5 12Q-21 16 5 19L43 11Q37 38-28 36Z")+circle(3,0,-32,light,light),
            48:turn(35,path("M0 0C-51-72-65 54 0 0C51-72 65 54 0 0", "none").replace('fill="none"','stroke="currentColor" stroke-width="8" fill="none"')),
            49:repeat(4,turn(22,path("M0-44L19-7L0 0L7-11Z")))+circle(8,0,0,dark),
            50:shift(-13,-9,.87,coin)+shift(14,9,.87,coin),51:rings+circle(6,0,0,dark),
            52:repeat(6,circle(6,0,-33,"currentColor"))+shift(0,0,.57,helmet),53:coin+path("M-5-36L4-4L-8-1L6 37L1 6L15 1Z",dark),
            54:circle(39,0,0,"currentColor")+shift(0,0,.86,eye)+circle(31,0,0,"none",light),
            55:rings+repeat(9,circle(3,0,-27,dark,dark)),56:repeat(3,shift(0,-25,.53,bolt))+circle(13,0,0,dark),
            57:flower+shift(0,0,.5,swirl),58:shield+repeat(6,circle(4,0,-21,dark,dark)),59:scroll+shift(0,9,.59,skull)
        };
        return '<svg aria-hidden="true" viewBox="-84 -56 168 112"><g fill="currentColor" opacity=".16"><path d="M-82-9L45-47L21-33L82-39L61-24L78-22L29-4L77-11L-35 44L-19 29L-76 39L-48 16L-80 13L-46-2Z"/></g><g opacity=".34">'+circle(45)+circle(49,0,0,"none","currentColor",1)+repeat(12,shift(0,-49,.1,spark))+'</g>'+art[id]+'</svg>';
    }

    document.head.append(node("style",`#mkDialog{margin:auto;padding:0;border:none;background:transparent;overflow:visible;width:min(100%,560px);height:min(98vh,930px);height:min(98dvh,930px);max-width:none;max-height:none;color:#fff1ca;font:600 18px/1.15 "Barlow Condensed",sans-serif;text-align:center}
#mkDialog[open]{display:flex;flex-direction:column;align-items:center;gap:1.6vh;gap:1.6dvh;padding:3vh 0;box-sizing:border-box}
#mkDialog::backdrop{background:radial-gradient(ellipse,#12162990,#05091bee);backdrop-filter:blur(6px)}
#mkDialog *{box-sizing:border-box}
#mkDialog .mk-head,#mkDialog button{font:normal clamp(20px,4vh,34px)/1 Bangers,Impact,sans-serif;letter-spacing:.04em;padding:.36em .55em;border-radius:9px;width:84%;border:2px solid #f8bb60;transform:rotate(-1deg);box-shadow:0 4px #231223,0 7px 13px #03071966}
#mkDialog .mk-head{background:linear-gradient(105deg,#10162e,#2d3c66,#10162e);text-shadow:2px 3px #080a1e}
#mkDialog .mk-head small{display:block;color:#ffda82;font:700 .62em/1.35 "Barlow Condensed",sans-serif;overflow-wrap:anywhere}
#mkDialog button{background:linear-gradient(115deg,#ffc83e,#ff6905);color:#241326;cursor:pointer;min-height:44px;text-transform:uppercase;transition:opacity .22s}
#mkDialog button:disabled{opacity:0;pointer-events:none}
#mkDialog button:focus-visible{outline:3px solid white;outline-offset:4px}
#mkDialog .mk-msg{min-height:1.2em;max-width:94%;font-size:clamp(15px,2.8vh,22px);text-shadow:0 2px 3px black;text-wrap:balance}
.mk-stage{width:100%;flex:1;min-height:0;container-type:size;position:relative;display:grid;place-items:center;isolation:isolate;overflow:clip}
.mk-box{position:relative;width:94%;height:94%;width:min(96cqw,105cqh,490px);height:min(98cqh,122cqw,555px);container-type:size;--ease:cubic-bezier(.21,.8,.23,1);--a:#ffcb60}
.mk-box.mk-go{--a:var(--aura)}
.mk-halo{position:absolute;width:98%;top:50%;left:1%;aspect-ratio:1;transform:translateY(-50%);border-radius:50%;background:radial-gradient(closest-side,var(--a),transparent);opacity:.42;filter:drop-shadow(0 0 8px var(--a))}
.mk-halo svg{width:100%;height:100%;color:var(--a);animation:mk-spin 30s linear infinite}
@keyframes mk-spin{to{transform:rotate(360deg)}}
.mk-sheet{position:absolute;inset:5% 7%;border:2px solid #9f521f;background:repeating-linear-gradient(3deg,#91511108 0 1px,transparent 1px 4px),radial-gradient(ellipse at 50% 47%,#fffae2 24%,#f8e0ab 71%,#dc9950);box-shadow:inset 0 0 22px #773a1970;clip-path:inset(50% 0);transition:clip-path .72s .32s var(--ease)}
.mk-go .mk-sheet{clip-path:inset(0)}
.mk-sheet:before,.mk-sheet:after{content:"";position:absolute;inset:6% 3%;border:1px solid #b58239;pointer-events:none}
.mk-sheet:after{inset:7% 4.2%;border-color:#ad692d77;background:radial-gradient(circle at 0 0,#aa6a2a 2%,transparent 2.3%),radial-gradient(circle at 100% 0,#aa6a2a 2%,transparent 2.3%),radial-gradient(circle at 0 100%,#aa6a2a 2%,transparent 2.3%),radial-gradient(circle at 100% 100%,#aa6a2a 2%,transparent 2.3%)}
.mk-ink{position:absolute;inset:10% 7%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4cqh;color:#2a1920;opacity:0;transform:translateY(6px);transition:opacity .35s .63s,transform .35s .63s;text-wrap:balance}
.mk-go .mk-ink{opacity:1;transform:none}
.mk-ink strong,.mk-ink b{font:normal min(9cqw,8cqh)/1 Bangers,Impact,sans-serif;letter-spacing:.025em;text-transform:uppercase}
.mk-ink b{color:var(--inkcolor);font-size:min(6.5cqw,6cqh);letter-spacing:.075em}
.mk-ink svg{width:100%;height:34cqh;min-height:0;flex:1 1 auto;color:var(--inkcolor);filter:drop-shadow(1px 2px 0 #fff5cd)}
.mk-ink span{border-top:1px solid #ad692d85;padding-top:1.8cqh;font-size:clamp(14px,min(5.3cqw,4.5cqh),21px);line-height:1.12}
.mk-roll{position:absolute;top:50%;left:1%;width:98%;height:min(10cqw,9cqh);border-radius:5px;transform:translateY(-98%);background:linear-gradient(#020616ab,#ffffff26 27%,transparent 50%,#03051ae6),repeating-radial-gradient(ellipse at 50% 100%,transparent 0 3px,#caa26066 3px 4px,transparent 4px 6px) 0 0/26px 18px,#1a2750;border:1px solid #170f1b;box-shadow:0 3px 6px #19091180,inset 0 1px #f6cf83,inset 0 -1px #905723;transition:top .72s .32s var(--ease),transform .72s .32s var(--ease)}
.mk-roll.mk-low{transform:translateY(-2%)}
.mk-roll:before,.mk-roll:after{content:"";position:absolute;left:-1%;top:-9%;height:118%;width:12%;border-radius:12%;background:linear-gradient(#40191699,#ffedac70 29%,transparent 52%,#32110ad9),linear-gradient(90deg,#ab5c20,#ffd67a 12%,#794724 14%,#151426 16% 36%,#ffc663 37%,#66311a 46%,#eaa03d 47%,#ffda68 76%,#683616 78%,#201327 80% 91%,#ffcf69 93%);box-shadow:0 1px 2px #270f1c}
.mk-roll:after{left:auto;right:-1%;transform:scaleX(-1)}
.mk-go .mk-roll{top:6%;transform:translateY(-50%);box-shadow:0 2px 5px #25131380,0 0 12px var(--a)}
.mk-go .mk-low{top:94%}
.mk-tie{position:absolute;left:6%;top:50%;width:88%;transform:translateY(-50%);filter:drop-shadow(0 3px 2px #12061699);transition:opacity .25s .13s,transform .4s ease-in}
.mk-go .mk-tie{opacity:0;transform:translateY(-25%) rotate(-13deg) scale(1.24)}
.mk-mote{position:absolute;left:50%;top:50%;width:5px;height:5px;background:#fff7ce;box-shadow:0 0 7px 2px var(--a);opacity:0}
.mk-go .mk-mote{animation:mk-dust 1.1s var(--delay) ease-out both}
@keyframes mk-dust{0%{opacity:0;transform:rotate(var(--angle)) translateY(10cqw)}25%{opacity:.85}100%{opacity:0;transform:rotate(var(--angle)) translateY(58cqw) scale(.3)}}
@container (max-height:305px){.mk-ink{gap:1cqh}.mk-box{width:min(96cqw,460px)}.mk-ink svg{position:absolute;left:0;width:26%;height:100%}.mk-ink{padding-left:26%}.mk-ink span{font-size:13px}.mk-ink strong,.mk-ink b{font-size:17px}}
@media(max-height:490px){#mkDialog[open]{padding:0;gap:3px}#mkDialog .mk-head small{display:inline;margin-left:1em}#mkDialog .mk-head,#mkDialog button{padding:4px;font-size:18px;min-height:0}}
@media(prefers-reduced-motion:reduce){#mkDialog *,#mkDialog *:before,#mkDialog *:after{animation:none!important;transition:none!important}}
#kbDialog .mk-row{display:grid;grid-template-columns:minmax(0,1fr) 40px;gap:4px}
#kbDialog button.mk-replay{padding:0;display:grid;place-items:center;color:#ffdc96;font:24px sans-serif;background:#192344;border:1px solid #aa8957;border-radius:10px;cursor:pointer}
.mk-tie use{transform-origin:50% 50%;transition:transform .24s ease-out}
.mk-go .mk-tie use{transform:scale(1.24,.46) translateY(9px)}
.mk-go .mk-tie g{transform-origin:50% 50%;transform:rotate(30deg);transition:transform .24s}
#mkDialog .mk-ink svg{display:block;max-width:100%;max-height:40cqh}
#mkDialog .mk-ink span,#mkDialog .mk-ink strong{max-width:100%;overflow-wrap:anywhere}
#mkDialog .mk-ink strong{font-weight:700}
@supports (font-size:1cqw){#mkDialog .mk-ink strong{font-weight:400}}
`));
    async function openMaki(scroll,owner,info,action="Continuer",warning=""){
        const d=node("dialog"),head=node("div","Parchemin","mk-head"),stage=node("div",undefined,"mk-stage"),box=node("div",undefined,"mk-box"),msg=node("div",warning||"Brise le sceau pour découvrir ta technique.","mk-msg"),go=button("Ouvrir le parchemin",null);
        d.id="mkDialog";d.setAttribute("aria-label","Parchemin de "+owner);d.oncancel=e=>e.preventDefault();
        head.append(node("small",owner));msg.setAttribute("aria-live","polite");
        const circle=Array.from({length:16},(_,i)=>'<path transform="rotate('+i*22.5+')" d="M0-99L4-91L0-83L-4-91Z M-9-81L0-72L9-81"/>').join("");
        box.innerHTML='<div class="mk-halo"><svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor"><circle r="91"/><circle r="86" stroke-dasharray="3 2"/><circle r="70"/>'+circle+'</svg></div><div class="mk-sheet"></div><div class="mk-roll"></div><div class="mk-roll mk-low"></div>'+
            '<svg class="mk-tie" viewBox="0 0 400 180" aria-hidden="true"><defs><linearGradient id="mkGold" x2="0" y2="1"><stop stop-color="#fff8b1"/><stop offset=".45" stop-color="#edaa38"/><stop offset="1" stop-color="#8a4013"/></linearGradient><path id="mkCord" d="M1 86Q190 103 238 72C280 46 272 106 200 90C136 73 134 58 149 59Q166 58 200 90Q228 103 399 86M201 90Q158 120 150 136M202 89Q232 103 249 136"/></defs>'+
            ['#430917','#bb1223','#ff7650'].map((c,i)=>'<use href="#mkCord" fill="none" stroke="'+c+'" stroke-width="'+[10,7,2][i]+'" '+(i===2?'stroke-dasharray="3 2"':'')+'/>').join("")+
            '<path fill="#c21c28" d="M150 129L124 159L147 169L155 132ZM250 129L245 168L272 158Z"/><g fill="url(#mkGold)" stroke="#602b12" stroke-width="2"><circle cx="151" cy="133" r="7"/><circle cx="250" cy="133" r="7"/><circle cx="200" cy="90" r="28"/></g><circle cx="200" cy="90" r="22" fill="#821526" stroke="#ffe384" stroke-width="2"/><path fill="#ffda76" d="M200 70L206 84L220 90L206 96L200 110L194 96L180 90L194 84Z"/></svg>';
        for(let i=0;i<24;i++){
            const spark=node("i",undefined,"mk-mote");
            spark.style.setProperty("--angle",i*137.5+"deg");spark.style.setProperty("--delay",(.25+(i%6)*.08)+"s");box.append(spark);
        }
        stage.append(box);d.append(head,stage,msg,go);document.body.append(d);
        try{
            d.showModal();await waitForClick(go);
            const ink=node("div",undefined,"mk-ink");
            ink.innerHTML=inkArt(scroll.id);
            ink.prepend(node("b","◆ "+labels[scroll.tier]+" ◆"));
            ink.append(node("strong",scroll.name),node("span",scroll.desc));
            box.querySelector("div.mk-sheet")?.append(ink);
            box.style.setProperty("--inkcolor",["#484356","#16578c","#732bb4","#9b4b0c","#ad1535"][scroll.tier]);
            box.style.setProperty("--aura",colors[scroll.tier]);msg.textContent=info;
            void box.offsetWidth;box.classList.add("mk-go");
            if(!matchMedia("(prefers-reduced-motion: reduce)").matches)await new Promise(r=>setTimeout(r,990));
            go.textContent=action;go.disabled=false;go.focus();await waitForClick(go);
        }finally{d.close();d.remove()}
    }

    async function acquisitionReward(p){
        close();
        await award(p,randomScroll(),false,true);
        close();
    }
    async function after(){
        await acquisitionReward(winner);
        highestBidder=null;topClone=0;currentBid=0;
        if(active().length<=1||!deck.length)return finishGame();
        if(round%3===0){
            showScreen("reveal");
            await globalEvent();
            if(active().length<=1||!deck.length)return finishGame();
        }
        starter=forcedStarter!==null&&spaces(players[forcedStarter])?forcedStarter:nextIndex(starter,()=>true);
        forcedStarter=null;round++;
        if(live(30))starter=idx(extreme(active()));
        prepare();
    }
    function bid(){
        const p=getPlayer(),amount=Number($("bidAmount").value);
        if($("bidButton").hidden||!Number.isInteger(amount)||amount<minimum(p)||amount>max(p)){
            write("bidError","Choisis un montant entier de "+minimum(p)+" à "+max(p)+" M.");return;
        }
        if(live(28))return secretOffer(p,amount);
        topClone=boosted(p);p.cap=false;p.clone=false;
        currentBid=amount+topClone;highestBidder=currentPlayer;progress();
    }
    function consume(p,i){
        const raw=p.inventory.splice(i,1)[0];
        if(!reactions.includes(effect(p,raw)))p.used++;
        if(raw!==59)history.push({p,id:raw,round});
        log(p.name+" · "+catalogue[raw].name);
    }
    function guardView(p,q,id,opts,blocked){
        if(secretAttacks.has(id))return secretThreat(opts,blocked);
        const hit=catalogue[id],wrap=node("div",undefined,"guard-view");
        const threat=node("div",undefined,"threat");
        threat.style.setProperty("--strike",colors[hit.tier]);
        threat.innerHTML=inkArt(id);
        const copy=node("div");
        const penalty=({3:25,4:50,12:50,18:100,23:50,31:150,53:Math.ceil(q.budget/2)})[id];
        const impact=penalty?"Tu risques de perdre "+Math.min(free(q),penalty)+" M"+(id===12?" au profit de "+p.name:"")+".":({
            5:"Ta prochaine mise sera limitée à 50 M.",
            19:"Tu perdras jusqu’à 10 M à la fin de chacune des trois prochaines manches.",
            20:"Ton prochain achat coûtera 25 % de plus.",
            21:"Le ninja sera masqué à ta prochaine ouverture.",
            26:"Tu devras passer à ta prochaine surenchère.",
            32:"Un ninja de ton équipe sera éliminé au hasard.",
            33:"Tu ne pourras pas surenchérir à la prochaine manche.",
            34:"Tu perdras un parchemin au hasard.",
            38:p.name+" prendra un ninja de ton équipe au hasard.",
            40:p.name+" choisira un de tes ninjas et te donnera un des siens en échange.",
            41:"Un de tes ninjas, tiré au hasard, rejoindra une autre équipe.",
            42:"Tu perdras le ninja le plus cher de ton équipe.",
            43:"Tu verras une fausse carte pendant cette manche.",
            45:"Tes parchemins seront bloqués pendant les deux prochaines manches.",
            49:"Tu devras miser "+(currentBid+30)+" M, soit 30 M de plus.",
            54:"Tu ne verras pas les ninjas pendant les deux prochaines manches."
        })[id]||hit.desc;
        copy.append(node("small",p.name+" attaque · "+labels[hit.tier]),node("b",hit.name),node("span",impact));
        threat.append(copy);
        const text=blocked?"Ta réserve est scellée.":!opts.length?"Aucune défense en réserve.":opts.every(o=>o.disabled)?"Aucune défense utilisable.":"Choisis une défense";
        wrap.append(threat,node("div",text,"guard-label"));
        return wrap;
    }
    async function clash(id,hit,reflected){
        if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
        const {list}=page(reflected?"Attaque renvoyée !":"Attaque bloquée !",catalogue[hit].name+" contre "+(secretAttacks.has(id)?"une technique inconnue":catalogue[id].name));
        const fx=node("div",undefined,"clash");
        fx.innerHTML=(secretAttacks.has(id)?unknownSeal:inkArt(id))+"<b>VS</b>"+inkArt(hit);
        list.append(fx);
        await new Promise(resolve=>setTimeout(resolve,910));
    }

    async function defend(p,q,id){
        if(immune(q))return null;
        if(q.shield){q.shield=false;log(q.name+" est protégé");return null}
        // Même écran de passage, que la cible ait ou non un contre.
        await hand(q);
        const opts=[];
        if(!sealed(q))q.inventory.forEach((raw,i)=>{
            const hit=effect(q,raw);
            if(!reactions.includes(hit))return;
            const why=hit===37&&q.inventory.length<2?"Il faut un second parchemin":hit===46&&(id===54||!targetOK(id,q,p))?"Renvoi impossible pour cette cible":"";
            opts.push({value:i,scroll:catalogue[hit],disabled:!!why,why});
        });
        const which=await ask(q.name+" · Défense","",opts,guardAction(id),false,guardView(p,q,id,opts,sealed(q)));
        let result=q;
        if(which!==null){
            const hit=effect(q,q.inventory[which]);
            if(hit===37){
                const sacrifice=await ask("Substitution","Choisis le parchemin à sacrifier.",q.inventory.map((x,i)=>({value:i,scroll:catalogue[x]})).filter(o=>o.value!==which),null);
                consume(q,which);q.inventory.splice(sacrifice>which?sacrifice-1:sacrifice,1);
            }else consume(q,which);
            result=hit===46?p:null;
            await clash(id,hit,hit===46);
            if(result===p&&p.shield){p.shield=false;result=null}
        }
        await hand(p);
        return result;
    }
    function combat(id,src,dst,third,rows){
        if(secretAttacks.has(id))dst.secretCheck=round;
        let amount,c;
        switch(id){
            case 3:case 4:case 18:case 31:case 53:
                amount=lose(dst,({3:25,4:50,18:100,31:150})[id]??Math.ceil(dst.budget/2));
                return dst.name+" perd "+amount+" M.";
            case 5:dst.cap=true;break;
            case 12:case 23:{
                const to=id===12?src:third;amount=lose(dst,50);to.budget+=amount;
                return dst.name+" verse "+amount+" M à "+to.name+".";
            }
            case 19:dst.fire=3;break;
            case 20:dst.mark=true;break;
            case 21:dst.fog=true;break;
            case 26:dst.skip=true;break;
            case 32:case 42:
                c=id===32?pick(dst.team):dst.team.reduce((a,b)=>a.price>=b.price?a:b);
                kill(dst,c);rows.push({card:c,tag:dst.name+" perd",detail:"Ninja éliminé"});return dst.name+" perd "+c.name+".";
            case 33:dst.freezeAt=round+1;break;
            case 34:if(dst.inventory.length)dst.inventory.splice(Math.floor(Math.random()*dst.inventory.length),1);break;
            case 38:case 41:{
                c=pick(dst.team);remove(dst,c);
                const to=id===38?src:third;recruit(to,c);rows.push(moveRow(c,to,dst));
                return c.name+" rejoint "+to.name+".";
            }
            case 43:dst.fake=pick(deck);break;
            case 45:dst.sealFrom=round+1;dst.sealUntil=round+2;break;
            case 49:currentBid+=30;highestBidder=idx(dst);topClone=0;dst.cap=false;break;
            case 54:dst.blindFrom=round+1;dst.blindUntil=round+2;break;
        }
        return (secretAttacks.has(id)?"Technique appliquée":catalogue[id].name)+" · "+dst.name;
    }
    async function apply(p,i){
        const raw=p.inventory[i],id=effect(p,raw);
        if(reason(p,raw))return;
        const blindCopy=hiddenCopy(p,raw);
        const title=blindCopy?"Copie secrète":catalogue[id].name;
        let q,r,a,b,stake,order;
        const card=(t,arr)=>choose(t,arr);
        if(targeted.includes(id)){
            q=await people(title,others(p).filter(x=>targetOK(id,p,x)));
            if(!q)return;
        }
        if([23,41].includes(id)){
            r=await people("Bénéficiaire",players.filter(x=>x!==p&&x!==q&&(id===23||more(x))));
            if(!r)return;
        }
        if(id===35){
            const upper=Math.min(100,free(p)),input=node("input");
            input.type="number";input.min=10;input.max=upper;input.value=upper;input.inputMode="numeric";
            do{
                if(!await ask(title,"Parie un montant entier entre 10 et "+upper+" M.",[{value:true,label:"Parier"}],"Annuler",false,input))return;
                stake=Number(input.value);
            }while(!Number.isInteger(stake)||stake<10||stake>upper);
        }
        if([47,44,56].includes(id)){
            a=await card(title,id===44?resurrectable(p):id===56?p.team.filter(c=>upgrades(c).length):p.team);
            if(!a)return;
            if(id===56){b=await card("Forme supérieure",upgrades(a));if(!b)return}
        }
        if(!await yes(title,(blindCopy?"Copier la technique inconnue sans connaître son effet ?":catalogue[id].desc)+(q?"\nCible · "+q.name:"")+(r?"\nBénéficiaire · "+r.name:"")+(a?"\n"+a.name:"")+"\nLe parchemin sera consommé."))return;
        if(catalogue[raw].tier===4)await kageMythic(catalogue[raw].name);
        consume(p,i);
        if(attacks.includes(id)){
            const results=[],rows=[];
            for(const target of id===54?others(p).filter(x=>spaces(x)):[q]){
                const dst=await defend(p,target,id);
                if(!dst){results.push(target.name+" · attaque bloquée");continue}
                const src=dst===p?target:p;
                if(id===41&&dst===p&&!more(r)){results.push("Transfert bloqué");continue}
                if(id===40){
                    if(src!==p)await hand(src);
                    const left=await choose("Donne un ninja",src.team,null);
                    const right=await choose("Choisis chez "+dst.name,dst.team,null);
                    remove(src,left);remove(dst,right);recruit(src,right);recruit(dst,left);
                    if(src!==p)await hand(p);
                    rows.push(moveRow(right,src,dst),moveRow(left,dst,src));
                    results.push(left.name+" ↔ "+right.name);
                }else results.push(combat(id,src,dst,r,rows));
                if(dst===p)results.push("Attaque renvoyée !");
            }
            if(rows.length)await note(title,results.slice(1).join("\n"),"Continuer",resultView(rows,colors[catalogue[id].tier]));
            else await note(secretAttacks.has(id)?"Technique secrète":title,results.join("\n"));
            close();
            if(id===49&&lead()===p)return progress();
            if(!spaces(p))return progress();
            return render(true);
        }
        let result="Technique activée.",extra,portraits=[];
        switch(id){
            case 1:case 2:case 11:case 24:case 52:
                if(id===52)p.shield=true;
                result="+"+gain(p,({1:25,2:50,11:100,24:150,52:100})[id])+" M"+(id===52?" · protection activée":"");break;
            case 6:case 7:result=clue(currentCharacter,id===6?"village":"clan");break;
            case 8:await choose("Équipe de "+q.name,q.team,"Fermer");result=null;break;
            case 9:p.save=true;break;
            case 10:{
                // Lecture seule : le tirage se fait sur une copie de la réserve adverse.
                const seen=shuffle(q.inventory).slice(0,2);
                const list=node("div",undefined,"kb-spy");
                for(const key of seen){
                    const scroll=catalogue[key];
                    const item=node("article",undefined,"kb-item kb-scroll");
                    item.style.setProperty("--ink",colors[scroll.tier]);
                    item.append(node("b",scroll.name+" · "+labels[scroll.tier]),node("small",scroll.desc));
                    list.append(item);
                }
                await note(title,"Parchemins de "+q.name,"Retour à l’enchère",list);
                result=null;break;
            }
            case 13:a=last(p);a.volonte=true;b=Math.min(Math.ceil(a.price/2),a.price-(a.paidBack||0));a.paidBack=(a.paidBack||0)+b;p.budget+=b;result="+"+b+" M";break;
            case 14:turnTrue=true;result=null;break;
            case 16:forcedStarter=idx(p);break;
            case 17:result="+"+p.loss+" M";p.budget+=p.loss;p.loss=0;break;
            case 25:a=deck.splice(Math.floor(Math.random()*deck.length),1)[0];recruit(p,a);portraits.push({card:a,tag:"Nouveau ninja"});break;
            case 27:await choose(title,upcoming(2),"Fermer","Dans l’ordre de passage actuel.");result=null;break;
            case 28:a=currentCharacter;currentCharacter=deck.pop();recycle(a);turnTrue=false;players.forEach(x=>x.fake=null);result="Le ninja a été remplacé.";break;
            case 29:p.double=true;break;
            case 30:a=last(p);remove(p,a);portraits.push({card:a,tag:"Achat annulé",value:"+"+receipt(p,a)+" M"});recycle(a);break;
            case 35:result=Math.random()<.5?"Gagné ! +"+gain(p,stake)+" M":"Perdu ! −"+lose(p,stake)+" M";break;
            case 36:p.clone=true;break;
            case 39:p.half=true;break;
            case 44:
                p.grave.splice(p.grave.indexOf(a),1);deck=deck.filter(c=>key(c)!==key(a));recruit(p,a);portraits.push({card:a,tag:"Retour dans ton équipe"});break;
            case 47:case 51:{
                const options=shuffle(deck).slice(0,id===47?3:5);
                const chosen=await choose("Choisis ton ninja",options,null);
                deck.splice(deck.indexOf(chosen),1);
                if(id===47){remove(p,a);recycle(a)}
                recruit(p,chosen);if(id===47)portraits.push({card:a,tag:"Sacrifié"});portraits.push({card:chosen,tag:"Recruté"});break;
            }
            case 48:
                currentBid=0;highestBidder=null;topClone=0;passed.clear();
                if(!spaces(players[starter]))starter=idx(p);
                currentPlayer=starter;close();return transfer();
            case 50:result="+"+p.budget+" M";p.budget*=2;break;
            case 55:
                order=[];a=upcoming(5);
                while(a.length>1){
                    const chosen=await choose("Position "+(order.length+1)+" / 5",a,null,"Choisis le prochain ninja.");
                    order.push(chosen);a.splice(a.indexOf(chosen),1);
                }
                order.push(a[0]);deck.splice(-5,5,...order.slice().reverse());portraits=order.map((card,i)=>({card,tag:"Position "+(i+1)}));break;
            case 56:
                deck.splice(deck.indexOf(b),1);recycle(a);p.team[p.team.indexOf(a)]={...a,...clean(b)};portraits=[{card:a,tag:"Avant"},{card:b,tag:"Après"}];break;
            case 57:{
                const ids=[randomScroll(3),randomScroll(3)];
                for(const x of ids)await award(p,x,true);
                result=ids.map(x=>catalogue[x].name).join("\n");break;
            }
            case 58:p.guard=round+2;break;
        }
        if(portraits.length)await note(title,"","Continuer",resultView(portraits,colors[catalogue[id].tier]));
        else if(result)await note(title,result,"Continuer",extra);
        close();
        if(!spaces(p))return progress();
        render(true);
    }
// Marché noir. Le prix réel inclut le modificateur économique de la manche.
    const stock=[
        {name:"Commun",tier:0,price:20},
        {name:"Rare",tier:1,price:40},
        {name:"Épique",tier:2,price:75},
        {name:"Légendaire",tier:3,price:125},
        {name:"Mythique",tier:4,price:200},
        {name:"Mystère",tier:undefined,price:50}
    ];
    const soldOut=(p,offer)=>offer.tier===4&&p.boughtMythic===true;
    const storePrice=offer=>Math.ceil(offer.price*market());
    const storeButton=button("Marché noir",()=>{
        if(activeScreen("auction"))return run(shop);
    },"btn-secondary");
    storeButton.id="marketButton";
    actions.append(storeButton);
    function refreshMarket(p){
        const done=p.shopRound===round;
        storeButton.disabled=done;
        storeButton.replaceChildren(glyph(done?"check":"shop"),node("span",done?"Acheté":"Marché noir","ui-label"));
        storeButton.setAttribute("aria-label",done?"Marché noir · achat déjà effectué pour cette manche":"Ouvrir le marché noir");
    }
    function showStock(p){
        return new Promise(resolve=>{
            const rate=live(9)?"Marché noir · −25 %":live(18)?"Crise économique · +25 %":"1 achat par manche";
            const {body,h,list}=page("Marché noir");
            menuTitle(body,h,"shop",p,free(p)+" M disponibles",rate);
            list.classList.add("market-list");
            for(const offer of stock){
                const price=storePrice(offer);
                const entry=button("",()=>resolve(offer),"market-row");
                entry.style.setProperty("--tone",colors[offer.tier]||"#ffe292");
                const title=node("b",offer.name);
                const cost=node("strong",soldOut(p,offer)?"Déjà acheté":price+" M");
                if(!soldOut(p,offer)&&offer.price!==price)cost.prepend(node("s",offer.price+" M "));
                entry.append(glyph(offer.tier===undefined?"die":"scroll"),title,cost);
                entry.disabled=soldOut(p,offer)||price>free(p);
                list.appendChild(entry);
            }
            const info=free(p)<storePrice(stock[0])?"Budget insuffisant. Garde 1 M par place libre.":"Mythique garanti · 1 achat par partie. Mystère · 3 % de chances de mythique.";
            body.append(node("p",info,"market-foot"));
            returnButton(body,resolve);
        });
    }
    async function shop(){
        const p=getPlayer(),turn=round;
        const allowed=()=>activeScreen("auction")&&p===getPlayer()&&round===turn&&p.shopRound!==turn;
        while(allowed()){
            const offer=await showStock(p);
            if(!offer||!allowed())return;
            const price=storePrice(offer);
            if(soldOut(p,offer)||price>free(p))continue;
            let slot=p.inventory.length;
            if(slot>=5){
                slot=await ask("Réserve pleine","Choisis le parchemin à remplacer. Rien ne sera retiré avant ta confirmation.",
                    p.inventory.map((id,i)=>({value:i,scroll:catalogue[id]})),"Retour au marché");
                if(slot===null)continue;
            }
            const remaining=p.budget-price;
            const odds=offer.tier===undefined?labels.map((v,i)=>v+" "+weights[i]+" %").join(" · "):offer.tier===4?"Un mythique au hasard. Un seul achat garanti par partie et par joueur.":"Un parchemin aléatoire de cette rareté.";
            const replacement=slot<p.inventory.length?"\nRemplace « "+catalogue[p.inventory[slot]].name+" »":"";
            const limit=max({...p,budget:remaining});
            const warning=limit<minimum(p)?"\nAttention, tu ne pourras plus surenchérir avec ce budget.":"";
            const blocked=sealed(p)?"\nTa réserve est scellée. Utilisation ultérieure uniquement.":"";
            const ok=await ask("Parchemin "+offer.name,odds+replacement+"\nBudget après achat · "+remaining+" M"+warning+blocked,
                [{label:"Acheter pour "+price+" M",value:true}],"Annuler");
            if(!ok)continue;
            if(!allowed()||soldOut(p,offer)||price>free(p)||slot>=5)return;
            const id=randomScroll(offer.tier),scroll=catalogue[id];
            p.budget-=price;
            p.inventory[slot]=id;
            p.shopRound=turn;
            if(offer.tier===4)p.boughtMythic=true;
            p.fresh=true;
            log(p.name+" · Marché noir · "+price+" M");
            render(true);
            close();
            await openMaki(scroll,p.name,p.inventory.length+"/5 en réserve · "+p.budget+" M restants","Retour à l’enchère");
            return;
        }
    }

    async function backpack(){
        const p=getPlayer();
        p.fresh=false;
        drawCount(p);
        const opts=p.inventory.map((raw,i)=>{
            const why=reason(p,raw),id=effect(p,raw);
            return {value:i,scroll:catalogue[raw],why:[hiddenCopy(p,raw)?"Copie · Technique inconnue":raw===59&&id?"Copie · "+catalogue[id].name:"",why].filter(Boolean).join(" — "),disabled:!!why};
        });
        const i=await techniquePanel(p,opts);
        if(i!==null)await apply(p,i);
    }
    async function run(fn){
        if(locked)return;locked=true;
        try{await fn()}finally{if(modal.open)close();locked=false}
    }
    prepareRound=function(){
        if(round===1){
            history=[];seen.clear();world=null;until=0;stopClock();
            for(const p of players)Object.assign(p,{inventory:[randomScroll(),randomScroll()],fresh:true,grave:[],loss:0,fire:0,used:0});
        }
        prepare();
    };
    openTurn=function(keep=false){
        if(locked||!activeScreen("transition"))return;
        const p=getPlayer();turnBlind=!!p.fog&&currentBid===0;
        if(turnBlind)p.fog=false;
        render();startClock();
    };
    openInventory=function(){
        if(activeScreen("auction"))return run(live(28)||live(16)?()=>note(world.name,"Les parchemins sont verrouillés pour cette manche."):backpack);
    };
    placeBid=function(){
        if(!locked&&activeScreen("auction"))bid();
    };
    passBid=function(){
        if(!locked&&activeScreen("auction")&&currentBid){passed.add(currentPlayer);progress()}
    };
    nextRound=function(){
        if(activeScreen("reveal"))return run(after);
    };

    updateBidButton=function(){uiPrice()};
    $("bidAmount").addEventListener("input",updateBidButton);
})();
