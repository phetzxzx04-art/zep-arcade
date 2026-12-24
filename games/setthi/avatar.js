// ตัวละคร: [หมวก, สีเสื้อ, ของแต่ง, สีผิว, ตัวละคร, ทรงผม, สีผม, ชุด, ของหลัง/ของถือ]
export const SHIRT=['#a3161c','#1f5fa8','#1d7a46','#d9a832','#6b3fa0','#222222','#e8467c','#12a3a3','#e86a17','#eeeeee'];
export const SKIN=['#f6d2ad','#e0ac7e','#b9804f','#7a4e31','#ffe3cf','#4f3020'];
export const HAIRC=['#2a1710','#6b3f1d','#d9a832','#c4421a','#d8d8de','#e8467c','#2f6fbf','#2f8f5a'];
const S='stroke="#f3e6c4" stroke-width="1.5"';
// หมวก
const HAT=['',
'<path d="M16 17h32v5H16zM22 3h20v15H22z" fill="#111" stroke="#d9a832"/>',
'<path d="M18 21q14-22 28 0h10v4H18z" fill="#a3161c"/>',
'<path d="M18 20V7l8 7 6-11 6 11 8-7v13z" fill="#d9a832"/><circle cx="32" cy="15" r="2" fill="#e0262e"/>',
'<path d="M8 23L32 6l24 17z" fill="#c9a25d"/>',
'<path d="M17 23q0-18 15-18t15 18z" fill="#2f6fbf"/><path d="M16 20h32v5H16z" fill="#1c4a86"/><circle cx="32" cy="4" r="4" fill="#fff"/>',
'<path d="M14 21L34 0q-2 10 12 21z" fill="#4b2a86"/><path d="M8 22q24-6 48 0-24 7-48 0z" fill="#341a66"/><path d="M32 9l1.5 3 3 .5-2 2 .5 3-3-1.5-3 1.5.5-3-2-2 3-.5z" fill="#ffd34d"/>',
'<path d="M10 22q6-4 10-2 0-15 12-15t12 15q4-2 10 2-22 7-44 0z" fill="#1b1b1f" stroke="#d9a832"/><circle cx="32" cy="13" r="3.5" fill="#fff"/><path d="M28 18l8 3M36 18l-8 3" stroke="#fff"/>',
'<path d="M17 21q4-8 9-7l2-6 2 2 2-10 2 10 2-2 2 6q5-1 9 7z" fill="#f0b429" stroke="#8a5a08"/><path d="M19 19h26" stroke="#e0262e" stroke-width="2"/><path d="M18 21q-3 6 0 12M46 21q3 6 0 12" stroke="#f0b429" stroke-width="3" fill="none"/>',
'<path d="M17 28q-2-24 15-24t15 24l-5-8H22z" fill="#8a94a6" stroke="#d9a832"/><path d="M32 4q10-6 14 2-8-2-14 2z" fill="#e0262e"/>',
'<path d="M18 20Q24 2 42 7q10 3 8 15-4-9-10-6l6 4z" fill="#c81e1e"/><path d="M16 19h32v5H16z" fill="#fff"/><circle cx="50" cy="23" r="4" fill="#fff"/>',
'<path d="M18 24l1-19 11 10zM46 24l-1-19-11 10z" fill="#2a1a2e" stroke="#f3e6c4"/><path d="M21 18l1-8 5 5zM43 18l-1-8-5 5z" fill="#ff8fb4"/>'];
// ของแต่ง (หน้า/คอ)
const ACC=['',
'<path d="M22 27h8v7h-8zM34 27h8v7h-8zM30 30h4" fill="none" stroke="#111" stroke-width="2"/>',
'<path d="M22 39q10-8 10 0 0-8 10 0-10 7-20 0z" fill="#3a2314"/>',
'<path d="M26 46l6 4 6-4v10l-6-4-6 4z" fill="#f3e6c4"/>',
'<path d="M20 27h11v4q-5 6-11 0zM33 27h11v4q-6 6-11 0z" fill="#111"/><path d="M18 27h28" stroke="#111" stroke-width="2"/><path d="M23 29l3 0M36 29l3 0" stroke="#8fd8ff"/>',
'<path d="M21 34q11-5 22 0l-4 9q-7 3-14 0z" fill="#e8f4ff" stroke="#6aa7c9"/>',
'<circle cx="18" cy="36" r="3" fill="none" stroke="#ffd34d" stroke-width="2"/><circle cx="46" cy="36" r="3" fill="none" stroke="#ffd34d" stroke-width="2"/>',
'<path d="M22 43q10 14 20 0" fill="none" stroke="#ffd34d" stroke-width="3" stroke-dasharray="3 1"/><circle cx="32" cy="52" r="4" fill="#ffd34d" stroke="#8a5a08"/>',
'<path d="M19 42q13 8 26 0l1 5q-14 8-28 0z" fill="#e0262e"/><path d="M38 47l6 14-7 1-3-14z" fill="#b3121f"/>',
'<path d="M17 32q-1-20 15-20t15 20" fill="none" stroke="#333" stroke-width="3"/><rect x="13" y="27" width="7" height="11" rx="3" fill="#12c7c7"/><rect x="44" y="27" width="7" height="11" rx="3" fill="#12c7c7"/>',
'<path d="M19 24l26 9" stroke="#111" stroke-width="2"/><ellipse cx="37" cy="30" rx="5" ry="4.5" fill="#111"/>',
'<g transform="translate(45 22)"><g fill="#fff"><circle cy="-4" r="3.5"/><circle cx="4" r="3.5"/><circle cy="4" r="3.5"/><circle cx="-4" r="3.5"/></g><circle r="3" fill="#ffd34d"/></g>'];
// ทรงผม: [ด้านหลังหัว, ด้านหน้า]
const fringe='M18 29q0-14 14-14t14 14q-10-1-15-8-4 7-13 8z';
const HAIR=[
['',fringe],
['','M18 28l-1-9 6 3-1-11 8 8 3-13 5 12 8-7-2 10 5-1-2 10q-6-11-14-10-9 0-15 8z'],
['M16 30q0-19 16-19t16 19v11q-6 3-8-2V28H24v11q-2 5-8 2z',fringe],
['M15 32q0-21 17-21t17 21l3 22q-20 8-40 0z',fringe],
['M42 19q18-2 14 20-2 10-9 12 5-12-5-20z',fringe],
['M19 24q-16 0-10 24 3-12 12-13zM45 24q16 0 10 24-3-12-12-13z',fringe],
['M23 17a7 7 0 110-10 7 7 0 010 10zM41 17a7 7 0 100-10 7 7 0 000 10z',fringe],
['M32 5a21 20 0 100 40 21 20 0 000-40z','M18 28q1-13 14-13t14 13q-3-6-7-5-3-4-7-1-4-3-7 1-4-1-7 5z'],
['','M27 21q-3-14 5-20 8 6 5 20-5-4-10 0z'],
['M17 24q-10 6-5 13-7 7 1 13-3 8 8 8l5-14zM47 24q10 6 5 13 7 7-1 13 3 8-8 8l-5-14z',fringe],
['M17 30q-5 4 0 8-5 4 0 8-5 4 0 9l3 6 3-6q4-5-1-9 4-4-1-8 4-4 0-8zM47 30q5 4 0 8 5 4 0 8 5 4 0 9l-3 6-3-6q-4-5 1-9-4-4 1-8-4-4 0-8z',fringe],
['','']];
const BODY=g=>g?'M9 64l14-20q9-5 18 0l14 20q-23 6-46 0z':'M12 60q2-18 20-18t20 18z';
// ชุด
const OUTFIT=['',
'<path d="M24 43l8 14 8-14-4-2h-8z" fill="#fff"/><path d="M30 44h4l2 12-4 5-4-5z" fill="#b3121f"/><path d="M23 43l7 18M41 43l-7 18" stroke="#111" stroke-width="3"/>',
'<path d="M20 45q12 12 24 0l-3-4q-9 7-18 0z" fill="#0005"/><path d="M28 49v9M36 49v9" stroke="#fff" stroke-width="1.5"/><path d="M22 58h20l-3 5H25z" fill="#0004"/>',
'<path d="M24 50h16v13H24z" fill="#2f5c8f"/><path d="M24 50l-4-7M40 50l4-7" stroke="#2f5c8f" stroke-width="3"/><circle cx="26" cy="52" r="1.5" fill="#ffd34d"/><circle cx="38" cy="52" r="1.5" fill="#ffd34d"/>',
'<path d="M23 43l18 18M41 43L30 54" stroke="#fff" stroke-width="3"/><path d="M16 53q16 5 32 0v6q-16 5-32 0z" fill="#d9a832"/>',
'<path d="M20 45l24 17-7 2-21-14z" fill="#f0b429"/><path d="M15 58q17 6 34 0" fill="none" stroke="#f0b429" stroke-width="3"/><circle cx="32" cy="56" r="2.5" fill="#e0262e"/>',
'<path d="M19 48h26M16 53h32M14 58h36" stroke="#fff" stroke-width="2.5"/>',
'<path d="M20 45q12 8 24 0l-3 15q-9 5-18 0z" fill="#aab4c4" stroke="#555f70"/><path d="M32 49v12M26 54h12" stroke="#d9a832" stroke-width="2"/><circle cx="18" cy="48" r="5" fill="#aab4c4" stroke="#555f70"/><circle cx="46" cy="48" r="5" fill="#aab4c4" stroke="#555f70"/>',
'<path d="M26 42l6 22 6-22z" fill="#f3e6c4"/><path d="M23 43l8 20M41 43l-8 20" stroke="#0007" stroke-width="2"/><path d="M17 56h9M38 56h9" stroke="#d9a832" stroke-width="2"/>',
'<path d="M32 46l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd34d" stroke="#8a5a08"/>'];
// ของหลัง/ของถือ: [หลังตัว, หน้าตัว]
const ITEM=[['',''],
['<path d="M20 43L4 68q28 8 56 0L44 43z" fill="#8e1414" stroke="#d9a832"/>',''],
['<path d="M22 46Q8 20 0 30q6 3 2 9 7 0 4 9 8-2 8 7zM42 46Q56 20 64 30q-6 3-2 9-7 0-4 9-8-2-8 7z" fill="#fff" stroke="#9fd8ff"/>',''],
['<path d="M22 47Q10 18 0 26l4 9-3 2 7 5-2 4 10 3zM42 47Q54 18 64 26l-4 9 3 2-7 5 2 4-10 3z" fill="#5a0a2a" stroke="#ff4d6d"/>',''],
['<rect x="10" y="40" width="14" height="22" rx="5" fill="#2f8f5a"/><rect x="40" y="40" width="14" height="22" rx="5" fill="#2f8f5a"/>','<path d="M21 46v12M43 46v12" stroke="#1d5c3a" stroke-width="3"/>'],
['<path d="M50 62L60 14l3-6 1 7-10 49z" fill="#dfe6f0" stroke="#667"/><path d="M45 56l16 5" stroke="#d9a832" stroke-width="4"/>',''],
['','<path d="M45 55q-6 14 7 14t7-14l-4-3h-6z" fill="#c9a25d" stroke="#5a3a00"/><path d="M48 49l4 4 4-4" stroke="#5a3a00" stroke-width="2" fill="none"/><text x="52" y="66" font-size="9" font-weight="700" text-anchor="middle" fill="#5a3a00">฿</text>'],
['','<path d="M12 52Q4 36 9 24" stroke="#ddd" fill="none"/><ellipse cx="9" cy="14" rx="8" ry="10" fill="#ff4d6d" stroke="#fff"/><ellipse cx="6" cy="10" rx="2" ry="3" fill="#fff9"/>']];
export const PARTS=[
 {k:0,t:'หมวก',n:HAT.length},{k:5,t:'ทรงผม',n:HAIR.length},{k:6,t:'สีผม',colors:HAIRC},{k:7,t:'ชุด',n:OUTFIT.length},{k:1,t:'สีเสื้อ',colors:SHIRT},
 {k:2,t:'ของแต่ง',n:ACC.length},{k:8,t:'ของหลัง',n:ITEM.length},{k:3,t:'สีผิว',colors:SKIN},{k:4,t:'ตัวละคร',names:['ชาย','หญิง']}];
export const count=p=>p.n||p.colors?.length||p.names.length;
export function av(l=[]){const [h=0,s=0,a=0,k=0,g=0,hs=0,hc=0,o=0,it=0]=l,[back,front]=HAIR[hs],c=HAIRC[hc];
 return `<svg class="av" viewBox="0 0 64 74"><ellipse cx="32" cy="70" rx="22" ry="4" opacity=".35"/>${ITEM[it][0]}<path d="${back}" fill="${c}"/><path class="lg" d="M22 54h8v17h-11v-4h3z" fill="#241624"/><path class="rg" d="M34 54h8v13h3v4H34z" fill="#241624"/><path d="${BODY(g)}" fill="${SHIRT[s]}" ${S}/>${OUTFIT[o]}<circle cx="32" cy="30" r="14" fill="${SKIN[k]}"/><path d="${h&&hs===8?'':front}" fill="${c}"/>${g?'<path d="M27 28l-4-3M37 28l4-3" stroke="#000"/><circle cx="23" cy="35" r="2.5" fill="#f0607a" opacity=".6"/><circle cx="41" cy="35" r="2.5" fill="#f0607a" opacity=".6"/>':''}<circle cx="27" cy="30" r="2" fill="#000"/><circle cx="37" cy="30" r="2" fill="#000"/><path d="M27 36q5 4 10 0" fill="none" stroke="${g?'#c0264a':'#000'}" stroke-width="${g?2:1}"/>${ACC[a]}${HAT[h]}${ITEM[it][1]}</svg>`}
