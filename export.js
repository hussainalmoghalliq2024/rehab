// Rehab House – تصدير كل المصروفات إلى Excel (يعتمد على XLSX و allData و LAND_PRICE و toast من index.html)
// ─── Export to Excel ──────────────────────────────────
function exportExcel(){
    if(!allData.length){toast('لا توجد بيانات للتصدير','err');return;}
    const today=new Date();
    const iso=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
    const EPOCH=Date.UTC(1899,11,30);
    const serial=sv=>{ if(!sv||sv>=99999999) return null;
        const y=Math.floor(sv/10000),m=Math.floor(sv/100)%100,d=sv%100;
        return (Date.UTC(y,m-1,d)-EPOCH)/86400000; };
    const MONEY='#,##0.00', DATE='yyyy-mm-dd';
    const isPaid=i=>i.status==='مدفوع';
    const clean=v=>String(v??'').replace(/_x000d_/gi,'').replace(/\s*[\r\n]+\s*/g,' ').trim();
    const r2=v=>Math.round(v*100)/100;
    const rows=[...allData].sort((a,b)=>a.sortValue-b.sortValue)
        .map(i=>({...i,desc:clean(i.desc),provider:clean(i.provider),category:clean(i.category),subCategory:clean(i.subCategory),phase:clean(i.phase)}));

    // Sheet 1: all expenses
    const aoa=[['التاريخ','المرحلة','الوصف','مقدم الخدمة','الفئة','الفئة الفرعية','المبلغ (SAR)','الحالة']];
    rows.forEach(i=>aoa.push([serial(i.sortValue)??'مستقبلي',i.phase||'',i.desc,
        i.provider==='Unknown'?'':i.provider, i.category==='General'?'':i.category,
        i.subCategory==='غير محدد'?'':i.subCategory, i.amount, i.status]));
    const n=rows.length;
    aoa.push([]);
    aoa.push(['','','الإجمالي','','','',null,'']);
    const ws1=XLSX.utils.aoa_to_sheet(aoa);
    for(let r=1;r<=n;r++){
        const c=ws1[XLSX.utils.encode_cell({r,c:0})]; if(c&&c.t==='n') c.z=DATE;
        const a=ws1[XLSX.utils.encode_cell({r,c:6})]; if(a) a.z=MONEY;
    }
    const totRef=XLSX.utils.encode_cell({r:n+2,c:6});
    ws1[totRef]={t:'n',v:r2(rows.reduce((s,i)=>s+i.amount,0)),f:`SUM(G2:G${n+1})`,z:MONEY};
    ws1['!cols']=[{wch:12},{wch:10},{wch:60},{wch:30},{wch:22},{wch:20},{wch:15},{wch:10}];
    ws1['!autofilter']={ref:`A1:H${n+1}`};

    // Sheet 2: summary
    const paid=rows.filter(isPaid).reduce((s,i)=>s+i.amount,0);
    const fut=rows.filter(i=>!isPaid(i)).reduce((s,i)=>s+i.amount,0);
    const group=key=>{const g={};rows.forEach(i=>{const k=i[key]||'-';g[k]=g[k]||{p:0,f:0};isPaid(i)?g[k].p+=i.amount:g[k].f+=i.amount;});
        return Object.entries(g).sort((a,b)=>(b[1].p+b[1].f)-(a[1].p+a[1].f));};
    const s=[['تقرير مصروفات بيت الرحاب'],['تاريخ التصدير',iso],[],
        ['المؤشر','المبلغ (SAR)'],
        ['المدفوع الكلي (مع الأرض)',r2(paid)],['تكلفة البناء (بدون الأرض)',r2(Math.max(0,paid-LAND_PRICE))],
        ['الالتزامات المستقبلية',r2(fut)],['الميزانية التقديرية الكلية',r2(paid+fut)],['عدد العمليات',n],[]];
    const section=(title,key)=>{s.push([title,'مدفوع','مستقبلي','الإجمالي']);
        group(key).forEach(([k,v])=>s.push([k,r2(v.p),r2(v.f),r2(v.p+v.f)])); s.push([]);};
    section('حسب الفئة','category'); section('حسب المرحلة','phase'); section('حسب المورد','provider');
    s.push(['حسب الشهر (المدفوع)','المبلغ']);
    const mon={}; rows.filter(i=>isPaid(i)&&i.monthLabel).forEach(i=>{
        const k=Math.floor(i.sortValue/100); mon[k]=(mon[k]||0)+i.amount;});
    Object.keys(mon).sort().forEach(k=>s.push([`${String(k).slice(0,4)}-${String(k).slice(4)}`,r2(mon[k])]));
    const ws2=XLSX.utils.aoa_to_sheet(s);
    Object.keys(ws2).forEach(ref=>{ if(ref[0]==='!') return; const c=ws2[ref];
        if(c.t==='n'&&XLSX.utils.decode_cell(ref).c>0&&c.v!==n) c.z=MONEY; });
    ws2['!cols']=[{wch:40},{wch:16},{wch:16},{wch:16}];

    const wb=XLSX.utils.book_new();
    wb.Workbook={Views:[{RTL:true}]};
    XLSX.utils.book_append_sheet(wb,ws2,'الملخص');
    XLSX.utils.book_append_sheet(wb,ws1,'المصروفات');
    XLSX.writeFile(wb,`مصروفات_بيت_الرحاب_${iso}.xlsx`);
    toast(`تم تصدير ${n} عملية ✓`);
}
