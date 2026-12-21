// KageBid • Ouverture du sceau. À charger avec defer.
(() => {
    const home = document.getElementById('home');
    const app = home?.closest('.app');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!app || motion.matches || !home.classList.contains('active') || app.dataset.kbIntro) return;

    const layer = document.createElement('button');
    layer.type = 'button';
    layer.setAttribute('aria-label', 'Passer l’introduction');
    layer.style.cssText = 'all:initial;display:block;position:absolute;inset:0;width:100%;height:100%;z-index:99999;overflow:hidden;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const skip = document.createElement('span');
    skip.textContent = 'PASSER  »';
    skip.style.cssText = 'position:absolute;bottom:calc(22px + env(safe-area-inset-bottom,0px));right:5%;padding:10px 15px;background:#080d20aa;border:1px solid #ffe2ae66;border-radius:22px;color:#ffeac7;font:bold 11px Arial,sans-serif;letter-spacing:2px';
    layer.append(canvas, skip);
    app.dataset.kbIntro = '1';
    app.append(layer);
    const wasInert = home.inert;
    home.inert = true;
    let raf, ended = false;
    const timeout = setTimeout(finish, 4000);
    function finish() {
        if (ended) return;
        ended = true;
        clearTimeout(timeout);
        cancelAnimationFrame(raf);
        home.inert = wasInert;
        layer.remove();
        document.removeEventListener('keydown', key);
        motion.removeEventListener?.('change', finish);
    }
    function key(e) {
        if (e.key === 'Escape') finish();
    }
    layer.onclick = finish;
    document.addEventListener('keydown', key);
    motion.addEventListener?.('change', finish);

    const tau = 2 * Math.PI;
    const clamp = x => Math.max(0, Math.min(1, x));
    const smooth = x => clamp(x)**2 * (3 - 2*clamp(x));
    function ring(r, color, width, a=0, b=tau) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.arc(0,0,r,a,b);
        ctx.stroke();
    }
    function light(x,y,r,color) {
        const g = ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,color);
        g.addColorStop(1,'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    function point(t, side, strand) {
        const u = clamp(t/1.78);
        const a = side*Math.PI + u*7.8 - .63;
        const r = 225 - 132*smooth(u*2) - 93*smooth((u-.72)/.28)
            + strand*Math.sin(u*26+strand)*6;
        return [Math.cos(a)*r, Math.sin(a)*r];
    }
    function comet(t,side) {
        const colors = side ? ['#5254ff','#36cbff','#e1ffff'] : ['#ff4210','#ffa01a','#fffadd'];
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for(let k=0;k<3;k++) {
            let last = point(t,side,k);
            for(let i=1;i<=38;i++) {
                const p = point(t-i*.014,side,k);
                const strength = (1-i/39)*(1-smooth((t-1.72)/.5));
                ctx.globalAlpha = strength;
                ctx.strokeStyle = colors[k];
                ctx.lineWidth = [13,4,1.8][k]*strength+.1;
                ctx.beginPath();
                ctx.moveTo(...last);
                ctx.lineTo(...p);
                ctx.stroke();
                last=p;
            }
        }
        ctx.globalAlpha = 1-smooth((t-1.7)/.3);
        const [x,y] = point(t,side,0);
        light(x,y,55,colors[0]);
        light(x,y,16,colors[2]);
        ctx.restore();
    }
    function seal(t) {
        ctx.save();
        ctx.globalAlpha = .18+.82*smooth((t-1.45)/.4);
        ctx.rotate(t*.46);
        ring(93,'#f8bf63',1.3);
        ring(89,'#ffda96',.6);
        ring(74,'#ffc977',1);
        for(let i=0;i<60;i++){
            ctx.rotate(tau/60);
            ctx.fillStyle = '#ffda96';
            if(i%5) ctx.fillRect(80,-.5,5,1);
            else {
                ctx.save();
                ctx.translate(82,0);
                ctx.rotate(Math.PI/4);
                ctx.fillRect(-3,-3,6,6);
                ctx.restore();
            }
        }
        ctx.rotate(-t*.92);
        for(let i=0;i<3;i++){
            ctx.rotate(tau/3);
            ring(67,'#ffae43',2,0,1.7);
            ring(64,'#ffda96',.7,.25,1.95);
        }
        ctx.restore();
        ctx.save();
        const appear = smooth((t-1.68)/.27);
        ctx.globalAlpha = appear;
        const scale = 1+.42*(1-appear);
        ctx.scale(scale,scale);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff1c4';
        ctx.shadowColor = '#ff8d13';
        ctx.shadowBlur = 14;
        ctx.font = 'bold 80px serif';
        ctx.fillText('影',0,3);
        ctx.restore();
    }
    const start = performance.now();
    function draw(now) {
        const t = Math.max(0,(now-start)/1000);
        if(t>=3.3 || !home.classList.contains('active')) return finish();
        const dpr = Math.min(2,window.devicePixelRatio||1);
        const w = Math.round(layer.clientWidth*dpr), h = Math.round(layer.clientHeight*dpr);
        if(!w || !h) return finish();
        if(canvas.width!==w || canvas.height!==h) {
            canvas.width=w;
            canvas.height=h;
        }
        const unit = Math.min(w,h)/360;
        const radius = Math.hypot(w,h)/unit*.51;
        ctx.setTransform(unit,0,0,unit,w/2,h/2);
        ctx.fillStyle='#05081a';
        ctx.fillRect(-radius,-radius,radius*2,radius*2);
        light(-110,-65,290,'#183869');
        light(135,100,230,'#652118');
        const burst = Math.max(0,t-1.73);
        const wipe = smooth((t-2.48)/.82);
        skip.style.opacity = 1-smooth((t-2.4)/.33);
        ctx.save();
        for(let i=0;i<110;i++) {
            const a = i*2.4+t*.13;
            const r = burst && i%2 ? (1-Math.exp(-burst*3))*(100+i*2.6)
                : 35+(i*71+t*16)%(radius-35);
            ctx.save();
            ctx.rotate(a);
            ctx.globalAlpha = .55+.4*Math.sin(i+t*3);
            ctx.fillStyle = i%3 ? '#ffbe61' : '#7ce8ff';
            ctx.fillRect(r,0,1.5+(burst && i%2 ? 13*Math.exp(-burst*4):0),.8);
            ctx.restore();
        }
        if(burst) light(0,0,130,'rgba(255,140,24,'+Math.exp(-burst*5)+')');
        const zoom = 1+wipe*2;
        ctx.scale(zoom,zoom);
        seal(t);
        if(t<2.22) { comet(t,0); comet(t,1); }
        ctx.restore();
        if(wipe>0) {
            ctx.save();
            const r = (radius+24)*wipe;
            ring(r,'#ffbf52',3);
            const mask = ctx.createRadialGradient(0,0,Math.max(0,r-18),0,0,r+4);
            mask.addColorStop(0,'black');
            mask.addColorStop(1,'transparent');
            ctx.globalCompositeOperation='destination-out';
            ctx.fillStyle=mask;
            ctx.fillRect(-radius,-radius,2*radius,2*radius);
            ctx.restore();
        }
        raf=requestAnimationFrame(draw);
    }
    draw(start);
})();
