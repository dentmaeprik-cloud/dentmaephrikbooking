/* ตัวจำลองเซิร์ฟเวอร์สำหรับทดลองหน้าเว็บบนเครื่อง (ไม่ต้องอัปโหลดขึ้น Apps Script)
   เก็บข้อมูลใน localStorage ของเบราว์เซอร์ · รหัสผ่านเจ้าหน้าที่จำลอง: maeprik1234 */
(function(){
  const RIGHTS=['สิทธิเบิกตรงกรมบัญชีกลาง','สิทธิเบิกตรง อปท.','สิทธิประกันสังคม'];
  const SESS={M:{label:'ช่วงเช้า',time:'08:30 – 12:00 น.',capacity:4},A:{label:'ช่วงบ่าย',time:'13:00 – 16:00 น.',capacity:2}};
  const HOL={'2026-12-05':'วันคล้ายวันพระบรมราชสมภพ ร.9','2026-12-07':'ชดเชยวันพ่อแห่งชาติ','2026-12-10':'วันรัฐธรรมนูญ',
    '2026-12-31':'วันสิ้นปี','2027-01-01':'วันขึ้นปีใหม่','2027-02-22':'วันมาฆบูชา'};
  const pad=n=>String(n).padStart(2,'0'), fmt=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const pd=s=>{const p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2],12)};
  const today=fmt(new Date());
  const add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return fmt(d)};
  const MIN=add(today,1), MAX=add(today,30);
  const load=()=>{try{return JSON.parse(localStorage.getItem('mock_bookings')||'[]')}catch(e){return[]}};
  const save=r=>{try{localStorage.setItem('mock_bookings',JSON.stringify(r))}catch(e){}};
  const TD=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'],TM=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  const thai=s=>{const d=pd(s);return 'วัน'+TD[d.getDay()]+'ที่ '+d.getDate()+' '+TM[d.getMonth()]+' '+(d.getFullYear()+543)};
  const now=()=>{const d=new Date();return fmt(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())};
  const day=s=>{const w=pd(s).getDay();if(w===0)return{open:false,reason:'วันอาทิตย์'};if(w===6)return{open:false,reason:'วันเสาร์'};
    if(HOL[s])return{open:false,reason:HOL[s]};return{open:true,reason:''}};
  const each=(a,b,f)=>{for(let d=pd(a);d<=pd(b);d.setDate(d.getDate()+1))f(fmt(d))};
  const delay=v=>new Promise(r=>setTimeout(()=>r(v),250));
  const fail=m=>Promise.reject(new Error(m));
  const ticket=b=>Object.assign({},b,{sessionLabel:SESS[b.session].label,sessionTime:SESS[b.session].time,capacity:SESS[b.session].capacity,
    dateThai:thai(b.date),phoneMasked:b.phone.replace(/^(\d{3})\d+(\d{3})$/,'$1-xxx-$2'),idnoMasked:b.idno?b.idno.replace(/^(.{1,4}).*(.{3})$/,'$1xxxxxx$2'):'',
    clinicName:'คลินิกทันตกรรม โรงพยาบาลแม่พริก',arriveBeforeMin:15,phone:undefined,idno:undefined});
  const PW='maeprik1234', chk=p=>{if(p!==PW)throw new Error('รหัสผ่านไม่ถูกต้อง (ทดลอง: maeprik1234)')};

  // ข้อมูลตัวอย่างครั้งแรก
  if(!localStorage.getItem('mock_bookings')){
    const seed=[];let d=MIN,i=0;const names=['สมชาย ใจดี','มาลี ศรีสุข','ประเสริฐ ทองคำ','อรุณี แก้วมณี','วิชัย บุญมา','สุดา พรหมมา','ธนากร ชัยวงศ์'];
    while(seed.length<9&&i<20){if(day(d).open){['M','M','A'].slice(0,(i%3)+1).forEach((s,k)=>{const n=names[seed.length%names.length];
      seed.push({code:'MP'+d.slice(2).replace(/-/g,'')+s+(k+1)+'-DEMO',date:d,session:s,queue:String(s==='M'?k+1:1),name:n,phone:'08'+String(10000000+seed.length*1234567).slice(0,8),
        idno:'',right:RIGHTS[seed.length%3],service:'ขูดหินปูน',note:'',status:'จองแล้ว',createdAt:now(),updatedAt:now()})})}d=add(d,1);i++}
    seed.push({code:'MP'+today.slice(2).replace(/-/g,'')+'M1-TDAY',date:today,session:'M',queue:'1',name:'ทดสอบ วันนี้',phone:'0891112222',idno:'',right:RIGHTS[2],service:'ถอนฟัน',note:'',status:'จองแล้ว',createdAt:now(),updatedAt:now()});
    save(seed);
  }

  window.MOCK={
    getPublicConfig:()=>delay({clinicName:'คลินิกทันตกรรม โรงพยาบาลแม่พริก',sessions:SESS,rights:RIGHTS,services:['ตรวจสุขภาพช่องปาก','ขูดหินปูน','อุดฟัน','ถอนฟัน','ปวดฟัน / ฟันผุ','อื่น ๆ'],
      arriveBeforeMin:15,webAppUrl:location.origin+location.pathname.replace(/[^/]*$/,'admin.html'),minDate:MIN,maxDate:MAX,today}),
    getAvailability:(a,b)=>{const rows=load(),out=[];each(a,b,s=>{const i=day(s),left={};
      Object.keys(SESS).forEach(k=>{const u=rows.filter(r=>r.date===s&&r.session===k&&r.status!=='ยกเลิก').length;left[k]=i.open?Math.max(0,SESS[k].capacity-u):0});
      out.push({date:s,open:i.open,reason:i.reason,left,bookable:i.open&&s>=MIN&&s<=MAX})});return delay(out)},
    createBooking:p=>{const phone=String(p.phone||'').replace(/\D/g,'');
      if(!p.name||p.name.trim().length<3)return fail('กรุณากรอกชื่อ-นามสกุล');
      if(!/^0\d{8,9}$/.test(phone))return fail('เบอร์โทรไม่ถูกต้อง (ตัวอย่าง 0812345678)');
      if(!RIGHTS.includes(p.right))return fail('กรุณาเลือกสิทธิการรักษา');
      if(!p.consent)return fail('กรุณายินยอมให้เก็บข้อมูลเพื่อการนัดหมาย');
      const rows=load(), dup=rows.find(r=>r.phone===phone&&r.status==='จองแล้ว'&&r.date>=today);
      if(dup)return fail('เบอร์นี้มีนัดอยู่แล้ววันที่ '+thai(dup.date)+' '+SESS[dup.session].label+' (รหัส '+dup.code+') หากต้องการเปลี่ยน กรุณายกเลิกนัดเดิมก่อน');
      const used={};rows.filter(r=>r.date===p.date&&r.session===p.session&&r.status!=='ยกเลิก').forEach(r=>used[r.queue]=1);
      let q=0;for(let i=1;i<=SESS[p.session].capacity;i++)if(!used[i]){q=i;break}
      if(!q)return fail('ขออภัย '+SESS[p.session].label+' ของวันที่เลือกเต็มแล้ว กรุณาเลือกวัน/ช่วงอื่น');
      const ch='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let rnd='';for(let i=0;i<4;i++)rnd+=ch[Math.floor(Math.random()*ch.length)];
      const b={code:'MP'+p.date.slice(2).replace(/-/g,'')+p.session+q+'-'+rnd,date:p.date,session:p.session,queue:String(q),name:p.name.trim(),phone,
        idno:(p.idno||'').trim(),right:p.right,service:p.service,note:p.note,status:'จองแล้ว',createdAt:now(),updatedAt:now()};
      rows.push(b);save(rows);return delay(ticket(b))},
    findMyBooking:(c,ph)=>{const b=load().find(r=>r.code.toUpperCase()===String(c).toUpperCase());
      if(!b||b.phone!==String(ph).replace(/\D/g,''))return fail('ไม่พบการจอง กรุณาตรวจสอบรหัสจองและเบอร์โทร');return delay(ticket(b))},
    cancelMyBooking:(c,ph)=>{const rows=load(),b=rows.find(r=>r.code===c);if(!b||b.phone!==String(ph).replace(/\D/g,''))return fail('ไม่พบการจอง');
      b.status='ยกเลิก';b.updatedAt=now();save(rows);return delay(ticket(b))},
    adminLogin:p=>{chk(p);return MOCK.getPublicConfig()},
    adminGetMonth:(p,y,m)=>{chk(p);const first=y+'-'+pad(m)+'-01',last=y+'-'+pad(m)+'-'+pad(new Date(y,m,0).getDate()),rows=load(),days=[];
      each(first,last,s=>{const i=day(s),c={M:0,A:0,arrived:0};rows.filter(r=>r.date===s&&r.status!=='ยกเลิก').forEach(r=>{c[r.session]++;if(r.status==='มาตามนัด')c.arrived++});
        days.push({date:s,open:i.open,reason:i.reason,counts:c})});
      return delay({days,upcoming:rows.filter(r=>r.status==='จองแล้ว'&&r.date>=today).length,today,updatedAt:now()})},
    adminGetDay:(p,s)=>{chk(p);const list=load().filter(r=>r.date===s).sort((a,b)=>a.session!==b.session?(a.session==='M'?-1:1):a.queue-b.queue);return delay({date:s,info:day(s),list})},
    adminSearch:(p,q)=>{chk(p);q=String(q).toUpperCase();return delay(load().filter(r=>r.code.toUpperCase().includes(q)||r.phone.includes(q)||r.name.toUpperCase().includes(q)).reverse())},
    adminSetStatus:(p,c,st)=>{chk(p);const rows=load(),b=rows.find(r=>r.code===c);if(!b)return fail('ไม่พบรหัสจอง');b.status=st;b.updatedAt=now();save(rows);return delay(b)},
    adminGetHolidays:(p,y)=>{chk(p);return delay(Object.keys(HOL).filter(d=>d.startsWith(y)).map(d=>({date:d,name:HOL[d],source:'Google Calendar (จำลอง)',forcedOpen:false})))}
  };
})();
