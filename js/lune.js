// KageBid · Lune écarlate. Conserve les éléments du jeu et openTurn().
(() => {
    const scene = document.getElementById('transition');
    const title = scene?.querySelector('#transitionTitle');
    const message = scene?.querySelector('#transitionMessage');
    const button = scene?.querySelector('#continueButton');
    if (!title || !button || !message || scene.querySelector('.ls-art')) return;
    const image = new Image();
    image.alt = '';
    image.onload = install;
    image.onerror = () => console.warn('KageBid : lune.webp introuvable, affichage initial conservé.');
    image.src = new URL('../images/lune.webp',document.currentScript.src || document.baseURI).href;

    function install() {
        const style = document.createElement('style');
        style.textContent = `
.app #transition.ls-ready {
  background:#060a19!important; height:100dvh;min-height:0; padding:0;overflow:hidden;
  position:relative;isolation:isolate;container-type:size;box-sizing:border-box;
  --ls-type:Bangers,Impact,"Arial Narrow",sans-serif;
}
.app #transition.ls-ready.active{display:block;animation:lsIn .35s ease-out}
.app #transition.ls-ready .itachi-container,.app:has(#transition.ls-ready.active) #leaves {display:none!important}
#transition.ls-ready .ls-art{position:absolute;left:50%;top:0;height:100%;width:52.66cqh;transform:translateX(-50%);pointer-events:none}
#transition.ls-ready .ls-art>img,#transition.ls-ready .ls-art>svg{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block}
#transition.ls-ready .ls-spin{transform-origin:450px 501px;animation:lsTurn 17s linear infinite}
#transition.ls-ready .ls-glow{animation:lsGlow 3.2s ease-in-out infinite alternate}
#transition.ls-ready .ls-stream{fill:none;stroke:#fff4e3;stroke-width:4;stroke-linecap:round;stroke-dasharray:55 945;animation:lsStream 3.2s linear infinite}
#transition.ls-ready .ls-bird{position:absolute;width:9%;left:-10%;top:36%;animation:lsFly 12s linear infinite}
#transition.ls-ready .ls-bird path{transform-origin:center;animation:lsWing .47s ease-in-out infinite alternate}
#transition.ls-ready .ls-bird:nth-last-child(2){animation-delay:-6s;top:32%;width:6%}
#transition.ls-ready .ls-petal{position:absolute;top:-3%;width:2%;height:.85%;border-radius:100% 5% 90% 20%;background:linear-gradient(120deg,#ffb0cb,#ee426f);animation:lsFall 8s linear infinite}
#transition.ls-ready .turn-header,#transition.ls-ready #transitionTitle,#transition.ls-ready .turn-label,
#transition.ls-ready #roundNumber,#transition.ls-ready #transitionMessage,#transition.ls-ready #continueButton {
  all:unset;box-sizing:border-box;display:block;position:absolute;text-align:center;color:#fff1d5;z-index:3;
  font:400 3cqh/1 var(--ls-type);text-transform:uppercase;
}
#transition.ls-ready .turn-header{inset:0 0 auto;height:18.4%;pointer-events:none}
#transition.ls-ready #roundNumber{top:8%;left:50%;transform:translateX(-50%);white-space:nowrap;
  background:linear-gradient(125deg,#111524,#30212a,#0b1222);color:#ffda87;border:1px solid #efa747;border-radius:20px;
  font-size:min(2.4cqh,5cqw);padding:.35cqh 2cqh;letter-spacing:.09em;box-shadow:0 2px 4px #000}
#transition.ls-ready #roundNumber:before,#transition.ls-ready #roundNumber:after{
 content:"";position:absolute;top:48%;height:2px;width:15cqw;left:108%;background:linear-gradient(90deg,#ffc568,transparent)}
#transition.ls-ready #roundNumber:before{left:auto;right:108%;transform:scaleX(-1)}
#transition.ls-ready .turn-label{top:31%;width:100%;font:800 min(2.6cqh,5.3cqw)/1 "Barlow Condensed",sans-serif;letter-spacing:.21em;text-shadow:0 2px 3px #000}
#transition.ls-ready #transitionTitle{top:45%;left:4%;width:92%;line-height:.99;white-space:nowrap!important;
 font-size:min(9.2cqh,19cqw);letter-spacing:.035em;transform:rotate(-3deg);
 background:linear-gradient(#fff5ac 4%,#ffcc44 43%,#ff8307 96%);background-clip:text;-webkit-background-clip:text;color:transparent;
 filter:drop-shadow(0 2px 0 #8c3809) drop-shadow(2px 4px 0 #070613);animation:lsStamp .47s ease-out}
#transition.ls-ready #transitionMessage{top:18.7%;left:50%;transform:translateX(-50%) rotate(-1.6deg);width:max-content;max-width:94%;
 display:flex;align-items:center;justify-content:center;gap:1.8cqw;min-height:5.4cqh;padding:.5cqh 4cqw;
 font-size:min(2.65cqh,5.5cqw);color:#281011;line-height:1.03;overflow-wrap:anywhere;
 background:linear-gradient(90deg,#9b5029,#f4c17c 3%,#b86a36 4%,#f7cd94 7%,#ffedc9 46%,#ffdea4 92%,#bd703f 96%,#ffd698 98%,#92502b);
 border-block:1px solid #a96533;border-radius:8% 2% 8% 2% / 16%;box-shadow:0 4px 8px #0009;animation:lsOpen .48s .12s both}
#transition.ls-ready #transitionMessage:before{content:"";flex:0 0 1.4em;height:1.1em;background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 30'%3E%3Cpath d='M2 15Q20 -8 38 15Q20 38 2 15Z' stroke='%23231314' stroke-width='3' fill='none'/%3E%3Ccircle cx='20' cy='15' r='7'/%3E%3Cpath d='M4 29L36 1' stroke='%23b00e17' stroke-width='4'/%3E%3C/svg%3E")}
#transition.ls-ready #transitionMessage.ls-public:before{display:none}
#transition.ls-ready #continueButton{bottom:max(3.8cqh,env(safe-area-inset-bottom));left:7%;width:86%;height:max(44px,8cqh);cursor:pointer;
 font-size:min(4.6cqh,9cqw);letter-spacing:.03em;touch-action:manipulation;overflow:hidden;
 clip-path:polygon(0 50%,7% 0,93% 0,100% 50%,93% 100%,7% 100%);
 background:linear-gradient(110deg,#ffbd11,#ff6501 65%,#f04600);border-block:2px solid #ffdc72;
 box-shadow:inset 0 4px 6px #fff2a09c,inset 0 -6px 6px #a63400ab;
 text-shadow:0 3px #381407,2px 2px #381407,-1px -1px #381407;transition:transform .16s}
#transition.ls-ready #continueButton:before{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,#fffc 49%,transparent 56%);animation:lsShine 4s infinite}
#transition.ls-ready #continueButton:after{content:"❯❯";position:static;display:inline;margin-left:.55em;background:none;font:900 .63em sans-serif;color:#fff1c4}
#transition.ls-ready #continueButton:active{transform:scale(.96)}
#transition.ls-ready #continueButton:focus-visible{outline:3px solid white;outline-offset:-6px}
@keyframes lsIn{from{opacity:.55}}
@keyframes lsStamp{from{opacity:0;transform:scale(1.25) rotate(-7deg)}65%{transform:scale(.95) rotate(-3deg)}}
@keyframes lsOpen{from{clip-path:inset(0 49%)}to{clip-path:inset(0)}}
@keyframes lsTurn{to{transform:rotate(360deg)}}
@keyframes lsGlow{from{opacity:.2}to{opacity:.75}}
@keyframes lsStream{to{stroke-dashoffset:-1000}}
@keyframes lsShine{0%,65%{transform:translateX(-100%)}95%,100%{transform:translateX(100%)}}
@keyframes lsFly{0%{transform:translate(0,0)}50%,100%{transform:translate(1450%,-160%)}}
@keyframes lsWing{to{transform:scaleY(-.55)}}
@keyframes lsFall{0%{opacity:0}10%,70%{opacity:.8}50%{transform:translate(8cqw,50cqh) rotate(320deg)}100%{opacity:0;transform:translate(-5cqw,105cqh) rotate(740deg)}}
@media(min-aspect-ratio:10/19){#transition.ls-ready .ls-art{mask-image:linear-gradient(90deg,transparent,#000 7% 93%,transparent)}}
@media(prefers-reduced-motion:reduce){#transition.ls-ready,#transition.ls-ready *,#transition.ls-ready *:before{animation:none!important;transition:none!important}}
`;
        const art = document.createElement('div');
        art.className = 'ls-art';
        art.setAttribute('aria-hidden','true');
        art.innerHTML = `<svg viewBox="0 0 910 1728">
      <defs><radialGradient id="ls-red"><stop stop-color="#fff9c9"/><stop offset=".2" stop-color="#ff2424"/><stop offset="1" stop-color="#ff002f" stop-opacity="0"/></radialGradient></defs>
      <g class="ls-spin" fill="#300b22" opacity=".82">
      <circle cx="450" cy="501" r="45" fill="none" stroke="#300b22" stroke-width="3"/>
      <path id="ls-mark" d="M450 468a12 12 0 1 1 0-24q-2-9 12-13-8 8-2 18a12 12 0 0 1-10 19"/>
      <use href="#ls-mark" transform="rotate(120 450 501)"/><use href="#ls-mark" transform="rotate(240 450 501)"/></g>
      <g class="ls-glow" fill="url(#ls-red)"><ellipse cx="386" cy="930" rx="37" ry="16"/><ellipse cx="511" cy="930" rx="37" ry="16"/></g>
      <path class="ls-stream" pathLength="1000" d="M166 1392 Q380 1480 743 1168 Q954 939 694 826 M693 826 Q608 587 328 683"/>
    </svg>`;
        art.prepend(image);
        for(let i=0;i<14;i++){
            const petal = document.createElement('i');
            petal.className='ls-petal';
            petal.style.cssText='left:'+((i*37)%100)+'%;animation-duration:'+(7+i%5)+'s;animation-delay:-'+(i*.73)+'s';
            art.append(petal);
        }
        art.insertAdjacentHTML('beforeend','<svg class="ls-bird" style="inset:auto auto auto -10%;top:35%;width:8%;height:auto" viewBox="0 0 60 30"><path fill="#090b1c" d="M0 1 Q22 1 29 16 Q39 5 60 7 Q43 11 31 26 Q15 6 0 1"/></svg>');
        const second = art.lastElementChild.cloneNode(true);
        second.style.cssText='inset:auto auto auto -10%;top:32%;width:6%;height:auto;animation-delay:-6s';
        art.append(second);
        document.head.append(style);
        scene.prepend(art);
        scene.classList.add('ls-ready');
        function fit() {
            message.classList.toggle('ls-public', !/détourne/i.test(message.textContent));
            if (!scene.classList.contains('active') || !title.clientWidth) return;
            title.style.fontSize='';
            let size=parseFloat(getComputedStyle(title).fontSize);
            while(title.scrollWidth>title.clientWidth && size>10) title.style.fontSize=(size-=1)+'px';
        }
        const updates=new MutationObserver(fit);
        updates.observe(scene,{attributes:true,attributeFilter:['class']});
        for(const el of [message,title]) updates.observe(el,{childList:true,subtree:true,characterData:true});
        window.addEventListener('resize',fit);
        document.fonts?.ready.then(fit);
        fit();
    }
})();
