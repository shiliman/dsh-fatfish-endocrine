import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));

const base = `
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:#0b1220;color:#e8f0f7;font-family:"Microsoft YaHei","Noto Sans SC","Segoe UI",sans-serif;overflow:hidden}
.brand{position:absolute;font-size:22px;color:#4f6072;letter-spacing:5px}
.kicker{color:#5fd0e3;letter-spacing:5px}
h1{font-weight:700;letter-spacing:1px}
.sub{color:#a4b6c8}
.stats{display:flex}
.stats b{display:block;color:#5fd0e3;font-weight:700;line-height:1}
.stats span{display:block;color:#7d8fa2}
.foot{position:absolute;color:#4f6072;letter-spacing:1px}
.shot{position:relative;overflow:hidden;border-radius:18px;border:1px solid #22303f;box-shadow:0 40px 100px rgba(0,0,0,.6)}
.shot img{object-fit:cover;object-position:top;display:block}
.rule{height:3px;background:#5fd0e3}
.shot::before,.shot::after{content:"";position:absolute;left:0;right:0;z-index:2;pointer-events:none}
.shot::before{top:0;height:var(--ft,90px);background:linear-gradient(#0b1220,rgba(11,18,32,0))}
.shot::after{bottom:0;height:var(--fb,140px);background:linear-gradient(rgba(11,18,32,0),#0b1220)}
`;

const wide = `<!doctype html><html><head><meta charset="utf-8"><style>${base}
html,body{width:1920px;height:1080px}
.brand{left:130px;top:60px}
.stage{position:absolute;inset:0;display:flex;align-items:center;padding-left:130px}
.copy{width:1080px}
.kicker{font-size:28px;margin-bottom:40px}
h1{font-size:132px;line-height:1.08}
.sub{font-size:34px;margin-top:46px;line-height:1.7}
.rule{margin-top:56px;width:120px}
.stats{margin-top:64px;gap:90px}
.stats b{font-size:76px}
.stats span{font-size:24px;margin-top:12px;letter-spacing:2px}
.foot{left:132px;bottom:56px;font-size:24px}
.shot{flex:0 0 640px;width:640px;height:1080px;margin-left:auto;border-radius:0;border:0;box-shadow:none}
.shot img{width:640px;height:1080px}
</style></head><body>
<div class="brand">DSH · FATFISH ENDOCRINE</div>
<div class="stage">
  <div class="copy">
    <div class="kicker">dsh-fatfish-endocrine</div>
    <h1>给肥鱼<br>一套内分泌</h1>
    <div class="sub">十二条腺体、十四条激素、十七个病、一个 28 天周期。<br>它只改语气，不改规则。</div>
    <div class="rule"></div>
    <div class="stats">
      <div><b>14</b><span>条激素</span></div>
      <div><b>17</b><span>个病</span></div>
      <div><b>12</b><span>种药</span></div>
    </div>
  </div>
  <div class="shot"><img src="assets/p2.png"></div>
</div>
<div class="foot">github.com/shiliman/dsh-fatfish-endocrine</div>
</body></html>`;

const social = `<!doctype html><html><head><meta charset="utf-8"><style>${base}
html,body{width:1280px;height:640px}
.brand{left:72px;top:40px;font-size:15px;letter-spacing:4px}
.stage{position:absolute;inset:0;display:flex;align-items:center;padding-left:72px}
.copy{width:700px}
.kicker{font-size:17px;margin-bottom:22px;letter-spacing:4px}
h1{font-size:74px;line-height:1.1}
.sub{font-size:20px;margin-top:24px;line-height:1.6}
.rule{margin-top:28px;width:80px}
.stats{margin-top:34px;gap:48px}
.stats b{font-size:40px}
.stats span{font-size:15px;margin-top:8px}
.foot{left:74px;bottom:34px;font-size:15px}
.shot{flex:0 0 330px;width:330px;height:640px;margin-left:auto;border-radius:0;border:0;box-shadow:none}
.shot img{width:330px;height:640px}
</style></head><body>
<div class="brand">DSH · FATFISH ENDOCRINE</div>
<div class="stage">
  <div class="copy">
    <div class="kicker">dsh-fatfish-endocrine</div>
    <h1>给肥鱼一套内分泌</h1>
    <div class="sub">十四条激素 · 十七个病 · 28 天周期</div>
    <div class="rule"></div>
    <div class="stats">
      <div><b>14</b><span>条激素</span></div>
      <div><b>17</b><span>个病</span></div>
      <div><b>12</b><span>种药</span></div>
    </div>
  </div>
  <div class="shot"><img src="assets/p2.png"></div>
</div>
<div class="foot">github.com/shiliman/dsh-fatfish-endocrine</div>
</body></html>`;

writeFileSync(join(dir, 'cover-1920.html'), wide, 'utf8');
writeFileSync(join(dir, 'cover-social.html'), social, 'utf8');
console.log('cover html written');
