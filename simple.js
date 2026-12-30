// Rehab House – العرض المبسط للجوال (خط كبير، أزرار كبيرة، بطاقات بدل الجداول)
// يعتمد على allData و LAND_PRICE من index.html. لا يغيّر العرض الكامل على اللابتوب.
(function(){
const MONTHS_AR=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const MODE_KEY='rehab_view_mode';
const PAGE=25;
const THEME_KEY='rehab_theme';
function isDark(){try{return localStorage.getItem(THEME_KEY)==='dark';}catch(_){return false;}}
function applyTheme(){document.body.classList.toggle('s-dark',isDark()&&document.body.classList.contains('simple-mode'));}
function toggleTheme(){try{localStorage.setItem(THEME_KEY,isDark()?'light':'dark');}catch(_){}applyTheme();renderSimple();}
let sState={status:'all',category:null,text:'',shown:PAGE,month:null};
const FONT_KEY='rehab_font_level', FONTS=[16,19,22];
function fontLevel(){let l=0;try{l=+localStorage.getItem(FONT_KEY)||0;}catch(_){}return Math.max(0,Math.min(2,l));}
function applyFont(){document.documentElement.style.fontSize=document.body.classList.contains('simple-mode')?FONTS[fontLevel()]+'px':'';}
function setFont(d){try{localStorage.setItem(FONT_KEY,String(Math.max(0,Math.min(2,fontLevel()+d))));}catch(_){}applyFont();renderSimple();}

const css=`
body.simple-mode{padding:0!important;background:#f5f5f4;font-size:18px}
body.simple-mode>.max-w-7xl{display:none}
#simpleView *,#simpleView *::before,#simpleView *::after{box-sizing:border-box}
body.simple-mode{overflow-x:hidden}
#simpleView{display:none;overflow-wrap:anywhere;max-width:640px;margin:0 auto;padding:16px 14px 90px;color:#000}
body.simple-mode #simpleView{display:block}
#simpleView h1{font-size:1.5rem;font-weight:800;line-height:1.4;margin:4px 0 2px}
#simpleView .sub{color:#1c1917;font-weight:600;font-size:1rem;margin-bottom:16px}
.s-card{background:#fff;border-radius:18px;padding:18px 20px;margin-bottom:12px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.s-big{font-size:2rem;font-weight:800;line-height:1.2;margin-top:4px;}
.s-label{font-size:1.15rem;font-weight:800;color:#000}
.s-note{font-size:1rem;font-weight:600;color:#1c1917;margin-top:6px}
.s-bar{height:16px;background:#e7e5e4;border-radius:10px;overflow:hidden;margin-top:12px}
.s-bar>div{height:100%;background:#16a34a;border-radius:10px}
.s-h2{font-size:1.3rem;font-weight:800;margin:26px 4px 12px}
.s-tabs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px}
.s-tab{font-size:1.1rem;font-weight:800;padding:16px 4px;border-radius:14px;border:2px solid #78716c;background:#fff;color:#000}
.s-tab.on{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
.s-search{width:100%;font-size:1.15rem!important;padding:16px!important;border-radius:14px!important;border:2px solid #78716c!important;color:#000!important;background:#fff!important;margin-bottom:12px}
.s-cat{display:block;width:100%;text-align:right;background:#fff;color:#000;border:2px solid #a8a29e;border-radius:14px;padding:14px 16px;margin-bottom:8px;font-size:1.1rem}
.s-cat.on{border-color:#1d4ed8;background:#eff6ff}
.s-cat .row{display:flex;justify-content:space-between;gap:10px;font-weight:700}
.s-cat .amt{white-space:nowrap}
.s-cat .mini{height:10px;background:#e7e5e4;border-radius:6px;margin-top:8px;overflow:hidden}
.s-cat .mini>div{height:100%;background:#2563eb;border-radius:6px}
.s-filterbar{background:#1d4ed8;color:#fff;border-radius:14px;padding:14px 16px;margin-bottom:12px;font-size:1.05rem;font-weight:700}
.s-filterbar .tot{font-size:1.5rem;font-weight:800;margin-top:2px}
.s-clear{background:#fff;color:#1d4ed8;font-weight:800;border-radius:10px;padding:8px 14px;font-size:1rem;margin-top:10px}
.s-item{background:#fff;color:#000;border-radius:16px;padding:16px 18px;margin-bottom:10px;box-shadow:0 1px 2px rgba(0,0,0,.06);border-right:8px solid #15803d}
.s-item.fut{border-right-color:#c2410c}
.s-item .d{font-size:1.1rem;font-weight:700;line-height:1.55}
.s-item .a{font-size:1.45rem;font-weight:800;margin-top:8px}
.s-item .m{font-size:1.05rem;font-weight:600;color:#1c1917;margin-top:6px;line-height:1.6}
.s-badge{display:inline-block;font-size:.95rem;font-weight:800;padding:3px 12px;border-radius:999px;margin-left:6px}
.s-badge.p{background:#15803d;color:#fff}.s-badge.f{background:#c2410c;color:#fff}
.s-more{width:100%;font-size:1.15rem;font-weight:800;padding:16px;border-radius:14px;background:#d6d3d1;color:#000;margin-top:4px}
.s-full{width:100%;font-size:1.05rem;font-weight:800;padding:14px;border-radius:14px;background:#fff;border:2px solid #78716c;color:#000;margin-top:28px}
#simpleView .topbar{display:flex;justify-content:space-between;align-items:center;gap:8px}
.s-font{display:flex;gap:6px;flex-shrink:0}
.s-font button{font-size:1.1rem;font-weight:800;min-width:56px;padding:10px 8px;border-radius:12px;border:2px solid #d6d3d1;background:#fff;color:#000}
.s-font button:disabled{opacity:.35}
.s-summary{background:#fef9c3;border:3px solid #eab308;border-radius:18px;padding:16px 18px;margin-bottom:14px;font-size:1.2rem;line-height:1.9;font-weight:700;color:#000}
.s-summary b{font-weight:800}
.s-wa{display:block;width:100%;font-size:1.15rem;font-weight:800;padding:16px;border-radius:14px;background:#15803d;color:#fff;margin:4px 0 14px;text-align:center;text-decoration:none}
.s-month{border-right:8px solid #2563eb}
.s-month .s-btn{margin-top:12px;width:100%;font-size:1.05rem;font-weight:800;padding:12px;border-radius:12px;background:#eff6ff;color:#1d4ed8;border:2px solid #bfdbfe}
.s-rc{display:inline-block;margin-top:10px;font-size:1.05rem;font-weight:800;padding:10px 16px;border-radius:12px;background:#fff;border:2px solid #78716c;color:#000;text-decoration:none}
.c-paid{color:#166534}.c-fut{color:#9a3412}.c-blue{color:#1e40af}
.s-theme{font-size:1rem!important;min-width:auto!important;padding:10px 12px!important}
.s-stotal{background:#1e40af;color:#fff;border-radius:14px;padding:14px 16px;margin:-4px 0 14px;font-size:1.05rem;font-weight:700;line-height:1.7}
.s-stotal b{font-size:1.4rem;font-weight:800}
body.simple-mode.s-dark{background:#000}
.s-dark #simpleView{color:#fff}
.s-dark #simpleView h1,.s-dark .s-h2{color:#fff}
.s-dark .s-card,.s-dark .s-item,.s-dark .s-cat,.s-dark .s-tab,.s-dark .s-font button,.s-dark .s-full,.s-dark .s-rc{background:#1c1917;color:#fff;border-color:#a8a29e;box-shadow:none}
.s-dark .s-search{background:#1c1917!important;color:#fff!important;border-color:#a8a29e!important}
.s-dark .s-search::placeholder{color:#d6d3d1}
.s-dark .s-label,.s-dark .s-note,.s-dark #simpleView .sub,.s-dark .s-item .m,.s-dark .s-cat{color:#fff}
.s-dark .s-summary{background:#292524;border-color:#facc15;color:#fff}
.s-dark .s-summary b{color:#fde047}
.s-dark .c-paid{color:#4ade80}.s-dark .c-fut{color:#fb923c}.s-dark .c-blue{color:#93c5fd}
.s-dark .s-tab.on{background:#2563eb;border-color:#2563eb}
.s-dark .s-cat.on{background:#1e3a8a;border-color:#60a5fa}
.s-dark .s-cat .mini,.s-dark .s-bar{background:#44403c}
.s-dark .s-cat .mini>div{background:#60a5fa}
.s-dark .s-item{border-right-color:#22c55e}.s-dark .s-item.fut{border-right-color:#f97316}
.s-dark .s-more{background:#44403c;color:#fff}
.s-dark .s-month .s-btn{background:#1e3a8a;color:#fff;border-color:#60a5fa}
.s-donut-wrap{display:flex;flex-direction:column;align-items:center}
.s-donut{width:240px;height:240px;margin:6px auto 10px}
.s-donut .ct{font-family:inherit;font-weight:800;fill:currentColor}
.s-leg{width:100%;display:block;text-align:right;background:transparent;border:0;border-bottom:1px solid #d6d3d1;padding:10px 2px;font-size:1.05rem;color:inherit}
.s-leg:last-child{border-bottom:0}
.s-leg .row{display:flex;align-items:center;gap:10px;font-weight:700}
.s-leg .sw{width:18px;height:18px;border-radius:5px;flex-shrink:0}
.s-leg .nm{flex:1}
.s-leg .pc{font-weight:800;min-width:46px;text-align:left}
.s-leg .am{font-size:.95rem;font-weight:600;margin-top:2px;margin-right:28px}
.s-tl{position:relative;margin:4px 0 0;padding-right:34px}
.s-tl:before{content:"";position:absolute;right:13px;top:8px;bottom:8px;width:4px;border-radius:2px;background:#a8a29e}
.s-st{position:relative;background:#fff;color:#000;border-radius:16px;padding:14px 16px;margin-bottom:12px;box-shadow:0 1px 3px rgba(0,0,0,.08);border:2px solid #e7e5e4}
.s-st .dot{position:absolute;right:-34px;top:14px;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.95rem;font-weight:800;color:#fff;background:#15803d;border:3px solid #f5f5f4}
.s-st.run .dot{background:#c2410c}
.s-st .t{font-size:1.15rem;font-weight:800}
.s-st .w{font-size:1rem;font-weight:600;margin-top:4px}
.s-st .a{font-size:1.25rem;font-weight:800;margin-top:6px}
.s-st .tag{display:inline-block;font-size:.9rem;font-weight:800;padding:2px 10px;border-radius:999px;margin-top:8px;color:#fff;background:#15803d}
.s-st.run .tag{background:#c2410c}
.s-dark .s-st{background:#1c1917;color:#fff;border-color:#57534e}
.s-dark .s-st .dot{border-color:#000}
.s-dark .s-tl:before{background:#57534e}
.s-dark .s-leg{border-color:#44403c}
#simpleBackBtn{display:none;position:fixed;bottom:16px;left:16px;right:16px;z-index:40;font-size:1.15rem;font-weight:800;padding:16px;border-radius:16px;background:#1d4ed8;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.25)}
@media (max-width:767px){body.full-on-phone #simpleBackBtn{display:block}}
`;

function money(v){return '<bdi>'+Math.round(v).toLocaleString('en-US')+'</bdi> ريال';}
function e(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function dateAr(sv){
    if(!sv||sv>=99999999) return 'لم يُحدَّد موعد';
    const y=Math.floor(sv/10000),m=Math.floor(sv/100)%100,d=sv%100;
    return `${d} ${MONTHS_AR[m-1]} ${y}`;
}
const isPaid=i=>i.status==='مدفوع';
const isPhone=()=>window.matchMedia('(max-width:767px)').matches;

function wantSimple(){
    let m=null; try{m=localStorage.getItem(MODE_KEY);}catch(_){}
    if(m==='full') return false;
    if(m==='simple') return true;
    return isPhone();
}
function setMode(simple){
    try{localStorage.setItem(MODE_KEY,simple?'simple':'full');}catch(_){}
    applyMode(); window.scrollTo(0,0);
}
function applyMode(){
    const s=wantSimple();
    document.body.classList.toggle('simple-mode',s);
    document.body.classList.toggle('full-on-phone',!s);
    applyFont(); applyTheme();
    if(s) renderSimple();
    else if(typeof allData!=='undefined'&&allData.length&&typeof applyFilters==='function') setTimeout(applyFilters,50);
}

function filtered(){
    let d=allData.slice();
    if(sState.status==='paid') d=d.filter(isPaid);
    if(sState.status==='future') d=d.filter(i=>!isPaid(i));
    if(sState.category) d=d.filter(i=>i.category===sState.category);
    if(sState.month) d=d.filter(i=>isPaid(i)&&Math.floor(i.sortValue/100)===sState.month);
    const t=sState.text.trim().toLowerCase();
    if(t) d=d.filter(i=>[i.desc,i.provider,i.category,i.subCategory,i.phase].some(x=>String(x||'').toLowerCase().includes(t)));
    if(sState.status==='future') d.sort((a,b)=>b.amount-a.amount);
    else d.sort((a,b)=>{const ap=isPaid(a),bp=isPaid(b);if(ap!==bp)return ap?-1:1;return b.sortValue-a.sortValue;});
    return d;
}

function renderSimple(){
    const root=document.getElementById('simpleView');
    if(!root||!document.body.classList.contains('simple-mode')) return;
    const data=typeof allData!=='undefined'?allData:[];
    if(!data.length){root.innerHTML='<h1>مصروفات بيت الرحاب</h1><div class="s-card s-label">جاري تحميل البيانات...</div>';return;}

    const paid=data.filter(isPaid).reduce((s,i)=>s+i.amount,0);
    const fut=data.filter(i=>!isPaid(i)).reduce((s,i)=>s+i.amount,0);
    const total=paid+fut, pct=total>0?Math.round(paid/total*100):0;
    const lastPaid=data.filter(isPaid).sort((a,b)=>b.sortValue-a.sortValue)[0];

    const now=new Date(), ym=now.getFullYear()*100+now.getMonth()+1;
    const prevYm=now.getMonth()===0?(now.getFullYear()-1)*100+12:ym-1;
    const inMonth=k=>data.filter(i=>isPaid(i)&&Math.floor(i.sortValue/100)===k);
    const thisM=inMonth(ym), prevM=inMonth(prevYm);
    const thisSum=thisM.reduce((s,i)=>s+i.amount,0), prevSum=prevM.reduce((s,i)=>s+i.amount,0);
    const monthName=k=>`${MONTHS_AR[k%100-1]} ${Math.floor(k/100)}`;
    const lastLine=lastPaid?`آخر دفعة كانت <b>${money(lastPaid.amount)}</b>${lastPaid.provider&&lastPaid.provider!=='Unknown'?` إلى <b>${e(lastPaid.provider)}</b>`:''} يوم ${e(dateAr(lastPaid.sortValue))}.`:'';
    const summaryHtml=`دفعنا <b>${pct}%</b> من تكلفة البيت.<br>المتبقي للدفع <b>${money(fut)}</b>.<br>${lastLine}`;
    const plain=h=>h.replace(/<br>/g,'\n').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
    const waText=`🏠 ملخص مصروفات بيت الرحاب\n\n`+plain(summaryHtml)+
        `\n\n💵 المدفوع حتى الآن: ${plain(money(paid))}\n🏠 التكلفة المتوقعة: ${plain(money(total))}`+
        `\n📅 مصروف ${monthName(ym)}: ${plain(money(thisSum))}\n\nالتفاصيل: ${location.origin}${location.pathname}`;

    // categories (respecting the status tab, not the category itself)
    const base=data.filter(i=>sState.status==='paid'?isPaid(i):sState.status==='future'?!isPaid(i):true);
    const cats={}; base.forEach(i=>{cats[i.category]=(cats[i.category]||0)+i.amount;});
    const catList=Object.entries(cats).sort((a,b)=>b[1]-a[1]);
    const catMax=catList.length?catList[0][1]:1;

    // donut: all spending by category (top 6 + others)
    const allCats={}; data.forEach(i=>{allCats[i.category]=(allCats[i.category]||0)+i.amount;});
    const sortedCats=Object.entries(allCats).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
    const top=sortedCats.slice(0,6), restV=sortedCats.slice(6).reduce((a,[,v])=>a+v,0);
    const parts=top.map(([k,v],i)=>({k,v,c:PALETTE[i]})); if(restV>0) parts.push({k:'أخرى',v:restV,c:PALETTE[8]});
    const donutTotal=parts.reduce((a,p)=>a+p.v,0);
    // timeline: one stage per category, ordered by first payment
    const st={}; data.forEach(i=>{const k=i.category;const x=st[k]||(st[k]={k,first:99999999,last:0,paid:0,fut:0,n:0});
        x.n++; if(isPaid(i)){x.paid+=i.amount; if(i.sortValue<99999999){x.first=Math.min(x.first,i.sortValue);x.last=Math.max(x.last,i.sortValue);}} else x.fut+=i.amount;});
    const stages=Object.values(st).filter(x=>x.paid+x.fut>0).sort((a,b)=>a.first-b.first);

    const list=filtered();
    const listTotal=list.reduce((s,i)=>s+i.amount,0);
    const tabName=sState.month?`مصروفات ${monthName(sState.month)}`:{all:'كل المصروفات',paid:'المدفوع',future:'المتبقي للدفع'}[sState.status];
    const anyFilter=sState.status!=='all'||sState.category||sState.text.trim()||sState.month;

    root.innerHTML=`
    <img src="banner.jpg" alt="بيت المستقبل" style="display:block;width:100%;border-radius:18px;margin-bottom:12px;box-shadow:0 4px 14px rgba(0,0,0,.18)">
    <div class="topbar">
        <h1>مصروفات البيت</h1>
        <div class="s-font">
            <button id="fMinus" ${fontLevel()===0?'disabled':''} aria-label="تصغير الخط">أ−</button>
            <button id="fPlus" ${fontLevel()===2?'disabled':''} aria-label="تكبير الخط">أ+</button>
            <button id="sTheme" class="s-theme">${isDark()?'☀️ فاتح':'🌙 داكن'}</button>
        </div>
    </div>
    <div class="sub">لتكبير الخط اضغط أ+ — ولتغيير الألوان اضغط ${isDark()?'فاتح':'داكن'}</div>
    <div class="s-summary">${summaryHtml}</div>
    <a class="s-wa" href="https://wa.me/?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">📲 أرسل الملخص بالواتساب</a>

    <div class="s-card" style="border-right:8px solid #16a34a">
        <div class="s-label">💵 المدفوع حتى الآن</div>
        <div class="s-big c-paid">${money(paid)}</div>
        <div class="s-note">منها قيمة الأرض ${money(LAND_PRICE)} — والبناء ${money(Math.max(0,paid-LAND_PRICE))}</div>
    </div>
    <div class="s-card" style="border-right:8px solid #ea580c">
        <div class="s-label">⏳ المتبقي للدفع</div>
        <div class="s-big c-fut">${money(fut)}</div>
    </div>
    <div class="s-card" style="border-right:8px solid #78716c">
        <div class="s-label">🏠 التكلفة الإجمالية المتوقعة</div>
        <div class="s-big">${money(total)}</div>
        <div class="s-bar"><div style="width:${pct}%"></div></div>
        <div class="s-note c-paid" style="font-weight:800">تم دفع ${pct}% من التكلفة</div>
    </div>

    <div class="s-card s-month">
        <div class="s-label">📅 هذا الشهر — ${monthName(ym)}</div>
        <div class="s-big c-blue">${money(thisSum)}</div>
        <div class="s-note">${thisM.length?`عدد الدفعات: ${thisM.length}`:'لا توجد مصروفات مدفوعة هذا الشهر حتى الآن'}</div>
        <div class="s-note">الشهر الماضي (${monthName(prevYm)}): <b>${money(prevSum)}</b></div>
        ${thisM.length?`<button class="s-btn" data-month="${ym}">عرض مصروفات هذا الشهر</button>`:''}
        ${prevM.length?`<button class="s-btn" data-month="${prevYm}">عرض مصروفات الشهر الماضي</button>`:''}
    </div>

    <div class="s-h2">🥧 وين راحت الفلوس؟</div>
    <div class="s-card s-donut-wrap">
        ${donutSvg(parts,donutTotal)}
        ${parts.map(p=>`<button class="s-leg" ${p.k!=='أخرى'?`data-cat="${e(p.k)}"`:''}>
            <div class="row"><span class="sw" style="background:${p.c}"></span><span class="nm">${e(p.k)}</span><span class="pc">${Math.round(p.v/donutTotal*100)}%</span></div>
            <div class="am">${money(p.v)}</div></button>`).join('')}
        <div class="s-note" style="margin-top:8px">اضغط على أي بند لعرض مصروفاته</div>
    </div>

    <div class="s-h2">🏗️ قصة البناء — من أول يوم</div>
    <div class="s-tl">
    ${stages.map((x,idx)=>{const run=x.fut>0;const from=monthYear(x.first),to=monthYear(x.last);
        const when=!from?'لم يبدأ الدفع بعد':(from===to?from:`من ${from} إلى ${to}`);
        return `<div class="s-st ${run?'run':''}"><div class="dot">${idx+1}</div>
            <div class="t">${ICONS[x.k]||'🏗️'} ${e(x.k)}</div>
            <div class="w">📅 ${e(when)}</div>
            <div class="a ${run?'c-fut':'c-paid'}">${money(x.paid)}${run?'':''}</div>
            <div class="w">عدد الدفعات: ${x.n}</div>
            <span class="tag">${run?`جاري — متبقي ${money(x.fut)}`:'✓ مدفوع بالكامل'}</span>
        </div>`;}).join('')}
    </div>

    <div class="s-h2">🔍 تصفّح المصروفات</div>
    <div class="s-tabs">
        <button class="s-tab ${sState.status==='all'?'on':''}" data-st="all">الكل</button>
        <button class="s-tab ${sState.status==='paid'?'on':''}" data-st="paid">المدفوع</button>
        <button class="s-tab ${sState.status==='future'?'on':''}" data-st="future">المتبقي</button>
    </div>
    <input class="s-search" id="sSearch" type="search" placeholder="اكتب للبحث... مثال: حديد أو خرسانة" value="${e(sState.text)}">
    ${sState.text.trim()?(()=>{const r=list,pd=r.filter(isPaid).reduce((a,i)=>a+i.amount,0),fu=r.filter(i=>!isPaid(i)).reduce((a,i)=>a+i.amount,0);
        return `<div class="s-stotal">مجموع "${e(sState.text.trim())}": <b>${money(pd+fu)}</b><br>عدد العمليات: ${r.length}${fu?` — منها مدفوع ${money(pd)} ومتبقي ${money(fu)}`:''}</div>`;})():''}

    <div class="s-h2" style="margin-top:14px;font-size:1.15rem">أين صُرفت الأموال؟ <span style="font-weight:600;font-size:1rem">(اضغط على أي بند)</span></div>
    ${catList.map(([c,v])=>`
        <button class="s-cat ${sState.category===c?'on':''}" data-cat="${e(c)}">
            <div class="row"><span>${e(c)}</span><span class="amt">${money(v)}</span></div>
            <div class="mini"><div style="width:${Math.max(2,v/catMax*100)}%"></div></div>
        </button>`).join('')}

    <div class="s-h2">📋 ${e(tabName)}${sState.category?` — ${e(sState.category)}`:''}</div>
    <div class="s-filterbar">
        <div>عدد العمليات: ${list.length} — المجموع:</div>
        <div class="tot">${money(listTotal)}</div>
        ${anyFilter?'<button class="s-clear" id="sClear">✕ إلغاء التصفية وعرض الكل</button>':''}
    </div>
    ${list.slice(0,sState.shown).map(i=>{
        const p=isPaid(i);
        return `<div class="s-item ${p?'':'fut'}">
            <div class="d">${e(i.desc)}</div>
            <div class="a ${p?'c-paid':'c-fut'}">${money(i.amount)}</div>
            <div class="m"><span class="s-badge ${p?'p':'f'}">${p?'مدفوع':'لم يُدفع بعد'}</span>📅 ${e(dateAr(i.sortValue))}</div>
            ${i.provider&&i.provider!=='Unknown'?`<div class="m">👤 ${e(i.provider)}</div>`:''}
            ${i.receipt?`<a class="s-rc" target="_blank" rel="noopener" href="https://raw.githubusercontent.com/hussainalmoghalliq2024/rehab/main/${e(i.receipt)}">🧾 عرض الإيصال</a>`:''}
        </div>`;}).join('')||'<div class="s-card s-label">لا توجد نتائج</div>'}
    ${list.length>sState.shown?`<button class="s-more" id="sMore">عرض المزيد (${list.length-sState.shown} متبقية)</button>`:''}

    <button class="s-full" id="sFull">🖥️ عرض اللوحة الكاملة (للمستخدم المتقدم)</button>
    `;

    root.querySelectorAll('[data-month]').forEach(b=>b.onclick=()=>{sState={status:'all',category:null,text:'',shown:PAGE,month:+b.dataset.month};renderSimple();jump();});
    document.getElementById('fPlus').onclick=()=>setFont(1);
    document.getElementById('fMinus').onclick=()=>setFont(-1);
    document.getElementById('sTheme').onclick=toggleTheme;
    root.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{sState.status=b.dataset.st;sState.category=null;sState.month=null;sState.shown=PAGE;renderSimple();jump();});
    root.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{const c=b.dataset.cat;sState.month=null;sState.category=sState.category===c?null:c;sState.shown=PAGE;renderSimple();jump();});
    const s=document.getElementById('sSearch');
    s.oninput=()=>{sState.text=s.value;sState.category=null;sState.month=null;sState.shown=PAGE;clearTimeout(s._t);s._t=setTimeout(()=>{renderSimple();const n=document.getElementById('sSearch');n.focus();n.setSelectionRange(n.value.length,n.value.length);},400);};
    const c=document.getElementById('sClear'); if(c) c.onclick=()=>{sState={status:'all',category:null,text:'',shown:PAGE,month:null};renderSimple();jump();};
    const m=document.getElementById('sMore'); if(m) m.onclick=()=>{sState.shown+=PAGE;renderSimple();};
    document.getElementById('sFull').onclick=()=>setMode(false);
}
const PALETTE=['#1d4ed8','#15803d','#c2410c','#7c3aed','#0e7490','#b45309','#be123c','#4d7c0f','#57534e'];
const ICONS={'أرض':'🗺️','تصميم وهندسة':'📐','فحص ومسح ورخص':'📋','مقاول وأعمال إنشائية':'👷','تأمين':'🛡️','إشراف هندسي':'🧑‍💼','أعمال الموقع':'🚜','مواد بناء':'🧱','التكييف':'❄️','خدمات':'🔌','النواقذ والأبواب':'🚪','النوافذ والأبواب':'🚪','خزان':'💧'};
function monthYear(sv){if(!sv||sv>=99999999)return '';const y=Math.floor(sv/10000),m=Math.floor(sv/100)%100;return `${MONTHS_AR[m-1]} ${y}`;}
function donutSvg(parts,total){
    const R=90,r=58,C=120; let a=-Math.PI/2, out='';
    parts.forEach(p=>{
        const frac=p.v/total; if(frac<=0) return;
        const a2=a+frac*2*Math.PI-(frac<1?0.012:0), big=(a2-a)>Math.PI?1:0;
        const P=(rad,ang)=>`${(C+rad*Math.cos(ang)).toFixed(2)} ${(C+rad*Math.sin(ang)).toFixed(2)}`;
        out+=frac>=0.999?`<circle cx="${C}" cy="${C}" r="${(R+r)/2}" fill="none" stroke="${p.c}" stroke-width="${R-r}"/>`
            :`<path d="M ${P(R,a)} A ${R} ${R} 0 ${big} 1 ${P(R,a2)} L ${P(r,a2)} A ${r} ${r} 0 ${big} 0 ${P(r,a)} Z" fill="${p.c}"/>`;
        a=a+frac*2*Math.PI;
    });
    return `<svg class="s-donut" viewBox="0 0 240 240" role="img" aria-label="توزيع المصروفات">${out}
        <text class="ct" x="120" y="112" text-anchor="middle" font-size="15">الإجمالي</text>
        <text class="ct" x="120" y="138" text-anchor="middle" font-size="20">${Math.round(total).toLocaleString('en-US')}</text>
        <text class="ct" x="120" y="160" text-anchor="middle" font-size="14">ريال</text></svg>`;
}
function jump(){const h=[...document.querySelectorAll('#simpleView .s-h2')].pop();if(h)h.scrollIntoView({behavior:'smooth',block:'start'});}

// hook into the main dashboard render
const orig=window.renderDashboard;
window.renderDashboard=function(d){
    if(!document.body.classList.contains('simple-mode')) orig(d);
    renderSimple();
};

// boot
const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
const v=document.createElement('div'); v.id='simpleView'; document.body.insertBefore(v,document.body.firstChild);
const back=document.createElement('button'); back.id='simpleBackBtn'; back.textContent='📱 الرجوع إلى العرض المبسط';
back.onclick=()=>setMode(true); document.body.appendChild(back);
applyMode();
})();
