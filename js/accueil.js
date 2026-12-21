// KageBid · Accueil. Charger après js/script.js avec defer.
(() => {
    "use strict";
    const home = document.getElementById("home");
    if (!home || document.getElementById("ka-scene")) return;
    const original = home.querySelector(".start-button");
    const art = new URL("images/accueil.webp", document.baseURI).href;
    const css = document.createElement("style");
    css.textContent = `
  .app #home.ka-home {
    width:100%; height:100vh; height:100dvh; min-height:0; padding:0; margin:0;
    position:relative; isolation:isolate; overflow:hidden; align-items:center;
    justify-content:center; background:#0c142e!important; animation:none;
    padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);
  }
  .app #home.ka-home.active{display:flex}
  .app:has(#home.ka-home.active) #leaves{display:none!important}
  #home .ka-blur{position:absolute;inset:-5%;width:110%;height:110%;object-fit:cover;
    filter:blur(16px) brightness(.45);pointer-events:none}
  #ka-scene{position:relative;isolation:isolate;width:100%;max-height:100%;aspect-ratio:941/1672;
    height:auto;flex:none;overflow:hidden;box-shadow:0 0 22px #060918a8;container-type:inline-size}
  #home.ka-home{container-type:size}
  #ka-scene{width:100%;height:100%;aspect-ratio:auto}
  #ka-scene .ka-poster{object-fit:fill}
  #ka-scene .ka-poster,#ka-scene .ka-effects{
    width:100%;height:100%;inset:0;position:absolute;display:block;pointer-events:none;
    user-select:none;-webkit-user-drag:none
  }
  #ka-scene .ka-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
    clip-path:inset(50%);white-space:nowrap;border:0}
  #ka-scene .ka-tap{position:absolute;display:block;z-index:5;overflow:hidden;padding:0;
    margin:0;border:none;cursor:pointer;touch-action:manipulation;background:transparent;
    border-radius:12px;outline-offset:-3px;-webkit-tap-highlight-color:transparent}
  #ka-scene .ka-tap:focus-visible{outline:3px solid white}
  #ka-scene .ka-start{top:81.45%;left:3%;width:94%;height:11.9%}
  #ka-scene .ka-rules{top:93.4%;bottom:0;left:14%;width:72%}
  #ka-scene .ka-tap:active{background:#fff2bb2b}
  #ka-scene .ka-start:after{content:"";position:absolute;inset:8% 0 11%;pointer-events:none;
    background:linear-gradient(110deg,transparent 36%,#fffcec33 43%,#fff6aeaa 49%,#fff9de44 53%,transparent 60%);
    transform:translateX(-105%)}
  #ka-scene .ka-float{transform-box:fill-box;transform-origin:center}
  #ka-scene .ka-stroke{fill:none;stroke-linejoin:round;stroke-linecap:round;stroke-width:4;opacity:.8}
  #ka-scene .ka-spark{position:absolute;top:-5%;left:var(--x);pointer-events:none;
    width:var(--w);height:auto;aspect-ratio:1.65;border-radius:100% 12% 87% 20%;
    background:linear-gradient(150deg,#fff6ee,#ff96bf 65%,#d3457e);opacity:0}
  #ka-help{position:fixed;inset:0;margin:auto;padding:0;width:min(92vw,448px);
    max-height:90vh;max-height:90dvh;border-radius:17px;border:1px solid #f3c573;
    color:#fff2d4;background:radial-gradient(ellipse at top left,#283e66,#0c142b 70%);
    box-shadow:0 18px 56px #030616bb;font:500 18px/1.3 "Barlow Condensed",sans-serif}
  #ka-help[open]{display:flex;flex-direction:column}
  #ka-help::backdrop{background:#070b1ccf;backdrop-filter:blur(5px)}
  #ka-help h2{margin:0;padding:15px 12px;text-align:center;font:400 32px/1.05 Bangers,Impact,sans-serif;
    color:#ffdb8a;letter-spacing:1px;border-bottom:1px solid #ffca6355}
  #ka-help article{overflow:auto;min-height:0;padding:0 18px;overscroll-behavior:contain;scrollbar-width:thin}
  #ka-help section{display:block;padding:13px 0;border-bottom:1px solid #ffdb7629}
  #ka-help section:last-child{border:none}
  #ka-help h3{margin:0 0 5px;color:#ffcf70;font:400 22px/1.15 Bangers,Impact,sans-serif;letter-spacing:.7px}
  #ka-help p{margin:0;color:#eef3ff;font:500 17px/1.3 "Barlow Condensed",Arial,sans-serif}
  #ka-help button{margin:12px 16px 16px;padding:10px;min-height:44px;flex:none;cursor:pointer;
    border:1px solid #ffdb89;border-radius:9px;color:#221527;box-shadow:0 3px #954518;
    background:linear-gradient(110deg,#ffda63,#fa7214);font:400 22px/1 Bangers,Impact,sans-serif}
  @media(prefers-reduced-motion:no-preference){
    #ka-scene .ka-float{animation:kaLift 3.6s ease-in-out infinite alternate}
    #ka-scene .ka-side{animation-duration:4.3s;animation-delay:-1.8s}
    #ka-scene .ka-stroke{stroke-dasharray:108 310;animation:kaArc 3s linear infinite}
    #ka-scene .ka-heat{stroke-dasharray:165 410;animation:kaArc 4s ease-in-out infinite reverse}
    #ka-scene .ka-start:after{animation:kaGlint 4.8s ease-in-out infinite}
    #ka-scene .ka-spark{animation:kaPetal var(--dur) linear var(--delay) infinite}
    #ka-help[open]{animation:kaEnter .22s ease-out both}
    #ka-scene .ka-halo{animation:kaGlow 2.3s ease-in-out alternate infinite}
  }
  #home:has(+ .screen.active) #ka-scene *,body:has(#ka-help[open]) #ka-scene *,
  body:has(#ka-help[open]) #ka-scene .ka-start:after{animation-play-state:paused}
  @keyframes kaEnter{from{transform:translateY(12px);opacity:.4}to{transform:none;opacity:1}}
  @keyframes kaLift{from{transform:translateY(4px)}to{transform:translateY(-8px)}}
  @keyframes kaArc{from{stroke-dashoffset:0}to{stroke-dashoffset:-1150}}
  @keyframes kaGlow{from{opacity:.25}to{opacity:.85}}
  @keyframes kaGlint{0%,62%{transform:translateX(-105%)}88%,100%{transform:translateX(110%)}}
  @keyframes kaPetal{
    0%{opacity:0;transform:translate(0,0) rotate(0deg)}
    10%{opacity:.86}
    38%{transform:translate(-4cqw,69cqw) rotate(170deg) rotateX(60deg)}
    69%{transform:translate(4cqw,125cqw) rotate(260deg) rotateX(20deg)}
    88%{opacity:.64}
    100%{opacity:0;transform:translate(-2cqw,193cqw) rotate(410deg)}
  }`;
    // En cas d'image absente, laisser l'ancien écran et son bouton utilisables.
    const poster = new Image();
    poster.className = "ka-poster";
    poster.alt = "";
    poster.onload = () => {
        if (document.getElementById("ka-scene")) return;
        document.head.append(css);
        const scene = document.createElement("div");
        scene.id = "ka-scene";
        scene.innerHTML = `
      <h1 class="ka-sr">Naruto — Enchères à l’aveugle</h1>
      <svg class="ka-effects" viewBox="0 0 941 1672" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="ka-left"><path d="M172 1044L323 1001Q335 998 340 1008L361 1080 348 1248 256 1281Q243 1286 237 1271L165 1064Q159 1048 172 1044Z"/></clipPath>
          <clipPath id="ka-right"><path d="M589 1026L600 1008Q605 998 618 1003L767 1045Q781 1049 776 1062L703 1271Q698 1285 682 1281L591 1250Z"/></clipPath>
          <clipPath id="ka-mid"><path d="M379 949H570Q585 949 586 964L599 1260Q600 1279 581 1279H361Q342 1279 343 1261L362 963Q362 949 379 949Z"/></clipPath>
          <radialGradient id="ka-violet"><stop stop-color="#ddc0ff" stop-opacity=".65"/><stop offset="1" stop-color="#653aff" stop-opacity="0"/></radialGradient>
          <radialGradient id="ka-amber"><stop stop-color="#ffde72" stop-opacity=".7"/><stop offset="1" stop-color="#ff7412" stop-opacity="0"/></radialGradient>
          <filter id="ka-soft" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>
          <path id="ka-thunder" d="M-5 581L48 529 76 534 70 493 123 468 147 419 226 451 247 494M-10 670L64 700 94 767 159 792 199 877 266 930M-12 1007L71 1045 87 1002 153 1096 120 1093 189 1184 153 1184 229 1263 281 1273 370 1332 440 1346"/>
          <path id="ka-fire" d="M949 515Q845 442 738 542M962 674Q856 703 855 777Q870 738 912 739M963 797Q879 814 795 975M970 1043Q867 976 775 1098Q898 1048 851 1116Q757 1246 541 1307L629 1260Q499 1292 421 1340"/>
        </defs>
        <g class="ka-halo"><ellipse cx="96" cy="1048" rx="177" ry="236" fill="url(#ka-violet)"/><ellipse cx="857" cy="1010" rx="195" ry="290" fill="url(#ka-amber)"/></g>
        <g class="ka-stroke" stroke="#eedbff">
          <use href="#ka-thunder" stroke="#a357ff" stroke-width="17" filter="url(#ka-soft)"/><use href="#ka-thunder"/>
        </g>
        <g class="ka-stroke ka-heat" stroke="#fff3a4">
          <use href="#ka-fire" stroke="#ff9624" stroke-width="20" filter="url(#ka-soft)"/><use href="#ka-fire"/>
        </g>
        <g class="ka-float ka-side"><g transform="translate(266 1142) scale(1.055 1.07) translate(-266 -1142)"><image width="941" height="1672" clip-path="url(#ka-left)"/></g></g>
        <g class="ka-float ka-side" style="animation-delay:-3.2s"><g transform="translate(678 1142) scale(1.055 1.07) translate(-678 -1142)"><image width="941" height="1672" clip-path="url(#ka-right)"/></g></g>
        <g class="ka-float"><g transform="translate(471 1114) scale(1.05 1.068) translate(-471 -1114)"><image width="941" height="1672" clip-path="url(#ka-mid)"/></g></g>
      </svg>
      <button type="button" class="ka-tap ka-start" aria-label="Commencer"></button>
      <button type="button" class="ka-tap ka-rules" aria-haspopup="dialog" aria-controls="ka-help" aria-label="Règles du jeu"></button>`;
        scene.querySelectorAll("image").forEach(el=>el.setAttribute("href",art));
        scene.prepend(poster);
        for (let i=0;i<14;i++){
            const petal=document.createElement("i");
            petal.className="ka-spark";petal.setAttribute("aria-hidden","true");
            petal.style.setProperty("--x",(i%2?75+i*7%23:3+i*7%24)+"%");
            petal.style.setProperty("--w",(1.1+i%4*.44)+"%");
            petal.style.setProperty("--dur",(10+i%6)+"s");
            petal.style.setProperty("--delay",(-i*1.29)+"s");
            scene.append(petal);
        }
        const help=document.createElement("dialog");
        help.id="ka-help";help.setAttribute("aria-labelledby","ka-help-title");
        help.innerHTML=`
      <h2 id="ka-help-title">Règles du jeu</h2>
      <article tabindex="0" aria-label="Déroulement de la partie">
        <section><h3>01 · Forme ton équipe</h3><p>De 2 à 4 joueurs se partagent le téléphone. Chacun commence avec 500 M et doit réunir 5 ninjas. Ne regarde l’écran que quand ton prénom apparaît.</p></section>
        <section><h3>02 · Mise à l’aveugle</h3><p>Le premier joueur voit le ninja et fixe la mise. Les autres peuvent surenchérir sans voir la carte ou passer pour le reste de l’enchère. Le dernier en lice gagne le ninja et paie sa mise.</p></section>
        <section><h3>03 · Observe et bluffe</h3><p>Touche un portrait visible pour retourner la carte et consulter ses notes. Attention aux illusions ! Dans Mon équipe, touche un ninja recruté pour revoir ses statistiques.</p></section>
        <section><h3>04 · Utilise tes parchemins</h3><p>Tu en reçois deux au départ, puis un après chaque enchère gagnée. Garde jusqu’à cinq parchemins et utilise deux techniques par manche au maximum. Les défenses se jouent en réaction. Le marché noir autorise un achat par manche.</p></section>
        <section><h3>05 · Surveille les événements</h3><p>Toutes les trois manches, un événement peut changer les règles. Lis son effet et sa durée avant de jouer.</p></section>
        <section><h3>06 · Garde la surprise</h3><p>À la fin des enchères, lancez les duels en gardant les équipes secrètes ou choisissez Voir les équipes. Le budget restant permet d’acheter deux parchemins de combat au maximum pour tout le tournoi.</p></section>
        <section><h3>07 · Remporte les duels</h3><p>Choisissez chacun un ninja en secret. La meilleure note dans la catégorie tirée gagne, après les effets des parchemins. Une catégorie peut sortir deux fois, jamais deux fois de suite. Chaque ninja combat une fois par confrontation, sauf technique spéciale.</p></section>
        <section><h3>08 · Deviens champion</h3><p>Le premier à trois victoires remporte la confrontation et marque trois points. Chaque joueur affronte tous les autres. En cas d’égalité au classement, la différence entre duels gagnés et perdus départage les joueurs.</p></section>
      </article>
      <button type="button">Retour à l’accueil</button>`;
        const rules=scene.querySelector(".ka-rules");
        rules.onclick=()=>{help.showModal();help.querySelector("article").scrollTop=0;help.querySelector("button").focus({preventScroll:true})};
        help.querySelector("button").onclick=()=>help.close();
        help.addEventListener("close",()=>rules.focus({preventScroll:true}));
        scene.querySelector(".ka-start").onclick=()=>{
            if(typeof showScreen==="function")showScreen("setup");
            else original?.click();
        };
        const blur=poster.cloneNode(false);blur.className="ka-blur";blur.alt="";
        home.classList.add("ka-home");home.replaceChildren(blur,scene);
        document.body.append(help);
    };
    poster.src=art;
})();
