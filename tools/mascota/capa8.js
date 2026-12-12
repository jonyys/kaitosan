/* ============ los 20 goshuin: cada uno se gana de una manera, una sola vez ============ */
// dibujo, nombre y cómo se consigue; la fecha es la del día en que cayó
const GOSHUIN = (hoy => {
const rnd=i=>{const x=Math.sin(i*99.7)*43758.5;return x-Math.floor(x)};
const R='#d63a22',O='#bb8a1e',I='#2b4a8c',P='#d4567e',V='#3d7a52',K='#0e0a08';
const F={z:"'Zhi Mang Xing','Yuji Syuku'",l:"'Liu Jian Mao Cao','Zhi Mang Xing','Yuji Syuku'",b:"'Yuji Boku'",m:"'Yuji Mai'",s:"'Yuji Syuku'"};
// columna de pincel: cabe siempre en [y0,y1]
const col=(x,y0,y1,txt,max,f='z',seed=1)=>{const L=[...txt],fs=Math.min(max,(y1-y0)/(L.length*.94)),paso=fs*.94,y=y0+((y1-y0)-paso*L.length)/2+fs*.84;
 return `<g class="ti" filter="url(#g-tinta)" fill="${K}" stroke="${K}" font-family="${F[f]}" text-anchor="middle">`+L.map((c,i)=>{const s=fs*([1.06,.9,1,.94][i%4]);return `<g transform="translate(${x+(rnd(i*3+seed)-.5)*fs*.12} ${y+i*paso}) rotate(${(rnd(i*7+seed)-.5)*9}) skewX(-7)"><text font-size="${s}" stroke-width="${fs*(f=='z'||f=='l'?.016:.008)}">${c}</text></g>`}).join('')+'</g>'};
const sello=(s,o=.84)=>`<g class="se" filter="url(#g-sello)" opacity="${o}">${s}</g>`;
const tx=(x,y,c,s,color)=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" fill="${color}" font-family="Shippori Mincho B1" font-weight="800">${c}</text>`;
const casillas=(x,y,w,h,cols,color)=>{const n=cols.length,cw=w/n;return cols.map((c,j)=>{const L=[...c],ch=h/L.length;return L.map((k,i)=>`<g transform="translate(${x+w-cw*(j+.5)} ${y+ch*(i+.5)}) scale(${cw/25} ${ch/25})">${tx(0,8.4,k,23,color)}</g>`).join('')}).join('')};
const cuad=(x,y,l,cols,c=R,lleno=false)=>sello(`<rect x="${x}" y="${y}" width="${l}" height="${l}" rx="4" fill="${lleno?c:'none'}" stroke="${c}" stroke-width="${l/17}"/>`+casillas(x+l*.07,y+l*.07,l*.86,l*.86,cols,lleno?'#fff':c));
const alto=(x,y,w,h,txt,c=R)=>sello(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" stroke="${c}" stroke-width="3"/>`+casillas(x+3,y+3,w-6,h-6,[txt],c));
// grupo centrado en (x,y) para los emblemas, dibujados en un radio de 70
const em=(x,y,e,c=R,s=1,w=5)=>sello(`<g transform="translate(${x} ${y}) scale(${s})" color="${c}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${e}</g>`);
const o=(r,x=0,y=0,w)=>`<circle cx="${x}" cy="${y}" r="${r}"${w?` stroke-width="${w}"`:''}/>`;
const p=d=>`<path d="${d}"/>`;
const rot=(n,s)=>Array.from({length:n},(_,k)=>`<g transform="rotate(${k*360/n})">${s}</g>`).join('');
const linterna=o(72,0,0,6)+p('M-22-46h44M-22 46h44M-26-40C-52-20-52 20-26 40M26-40C52-20 52 20 26 40M0-40v80M-38-18h76M-38 18h76M0-46v-14M0 46v16');
const ciruelo=rot(5,o(30,0,-40)+o(23,0,-40,2))+o(11)+rot(5,p('M0-12v-14'));
const olas=o(66)+rot(8,p('M-26-72q8-20 26-12 12 8 2 16-9 5-11-4'))+p('M0-34L30 18h-60zM-15-8h30L0 18z');
const torii=o(74,0,0,6)+p('M-52-30q52 12 104 0M-40-8h80M-30-26v70M30-26v70');
const hoja=rot(3,p('M0-8C-32-18-44-52-26-70c10 6 20 8 26-4 6 12 16 10 26 4 18 18 6 52-26 62zM0-12v-46M0-30l-18-16M0-30l18-16'))+o(80,0,0,7);
const campana=p('M-34 40C-30-10-26-52 0-52S30-10 34 40zM-42 40h84M0-52v-16M-10-70h20M-30 8h60')+o(10,0,56)+o(78,0,0,4);
const abanico=p('M0 56L-68-12A90 90 0 0168-12zM0 56L-40-38M0 56V-50M0 56L40-38M-46 8q46-34 92 0');
const rueda=o(72,0,0,9)+o(20)+rot(8,p('M0-20V-68')+o(7,0,-82));
const onda=rot(4,'')+[0,1,2].map(k=>p(`M${-72+k*6} ${-18+k*28}q18-22 36 0t36 0t36 0t36 0`)).join('')+o(80,0,0,6);
const gato=p('M-44 40c-18-34-8-66 8-70l2-26 20 20q14-4 28 0l20-20 2 26c16 4 26 36 8 70zM-24-6q8-8 16 0M8-6q8-8 16 0M-6 12l6 6 6-6M-52 8h24M28 8h24')+o(76,0,0,6);
const tomoe=o(70,0,0,7)+rot(3,`<path d="M0-8c34-8 56 16 52 40C44 8 28 8 16 14 0 22-16 10 0-8z" fill="currentColor" stroke="none"/>`);
const grulla=p('M-66-20L-6 6 0-58 14 8l54-34-28 50-26 12-40-4zM14 36l-12 30M-6 6l20 2')+o(80,0,0,4);
const nudo=p('M0-6C-30-46-74-34-62-4S-20 20 0-6C30-46 74-34 62-4S20 20 0-6zM0-6l-34 62M0-6l34 62')+o(12,0,-6);
const ciervo=p('M-20 20q20 22 40 0l8-30q-28-20-56 0zM-8 6h1M7 6h1M-24-12q-26-6-30-24 24 2 32 14M24-12q26-6 30-24-24 2-32 14M-14-22C-22-46-34-48-42-66M-26-48l-18 2M14-22c8-24 20-26 28-44M26-48l18 2')+o(80,0,0,5);
const flor=rot(8,p('M0-24C-22-40-20-68 0-70s22 30 0 46'))+o(18)+o(80,0,0,3);
const pez=p('M-50 0Q-10-48 40-4L68-30q-6 30 0 60L40 4Q-10 48-50 0zM-30-8h1M-8-24q14 24 0 48')+o(80,0,0,6);
const huella=`<g fill="currentColor" stroke="none"><ellipse cy="24" rx="30" ry="26"/>${o(13,-38,-10)}${o(14,-14,-34)}${o(14,16,-34)}${o(13,40,-10)}</g>`+o(76,0,0,5);
const monte=o(74,0,0,6)+p('M-60 34L-16-34q8-8 16 4 10-10 18 0L62 34zM-30-14l12 12 12-10 12 12 12-14')+o(12,38,-38);
const estrella=p('M0-70L16-22h52L26 8l16 50L0 28-42 58-26 8-68-22h52z')+o(84,0,0,3);
// pintura a tinta negra (como los goshuin ilustrados)
const pinta=(x,y,d,s=1,w=5)=>`<g class="pt" filter="url(#g-tinta)" transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
const maneki=p('M-30 40c-14-30-4-48 6-54-16-12-12-34-8-46l16 14q16-8 32 0l16-14c4 14 6 34-8 46 14 12 18 40 6 54zM-14-22q6-6 12 0M4-22q6-6 12 0M0-14v6M30-8q18-8 14-30-16-4-18 12M-34 40h70');
const zorro=p('M-6 34c-26-6-26-36-10-50l-12-34 20 16q10-4 20 0l20-16-12 34c14 16 10 44-10 50zM-6-12h1M14-12h1M2 6l4 4 4-4M-14 34q-40 4-34-34 6 22 28 16');
const dragon=p('M-48 44c-18-40 40-26 40-52s-34-8-22-30 52-28 62-2 0 40 20 52M20-44l10-22M40-40l22-14M30-24h1M44-14q18-2 22 12M-40 28q-20 4-26 18');
const espada=p('M-30 56L22-52q8-16 20-22-2 14-8 28L-18 62M-44 44l40 20M-24 54l-18 34M-42 88q-14 8-10 20M-42 88q6 14-2 24');
const corzo=`<path fill="${K}" stroke-width="2" d="M-34-26q-10 2-24 12 2 10 16 8l10-2q6 14 10 30-8 18-6 28l-4 34h8l8-32 6-2-2 34h8l6-36q14 4 26 0l8 12-2 26h8l6-30-4-14q10-12 6-24l8-12q-14-2-20 6-22-8-44 0-6-20-8-34l6-10q-10 2-14 4z"/><path d="M-30-34q-4-18-18-28M-40-52l-16-2M-44-58l2-14M-20-34q10-16 8-32M-14-50l12-10M-12-60l-6-14"/>`;
const daruma=o(46,0,4,8)+p('M-26-10q26-26 52 0-4 26-26 26t-26-26zM-14-6h1M13-6h1M-18 8q18 12 36 0M-22 34q22 12 44 0');
const hoho=(x=232,f='z')=>col(x,16,120,'奉拝',40,f,3), fec=(x=30,f='z')=>col(x,30,340,hoy,28,f,7);
const L=[
 // 1 clásico, linterna
 [em(132,150,linterna)+hoho()+fec()+col(136,34,350,'聖観世音',92,'z',11)+cuad(196,296,52,['浅草','寺印']),'浅草寺','Darle de beber, jugar y estudiar el mismo día'],
 [em(132,180,ciruelo,P,1,6)+hoho(232,'m')+fec(30,'m')+col(134,30,350,'太宰府',112,'z',13)+cuad(188,290,60,['天満','宮印'],R,true),'太宰府天満宮','Estudiar 5 días seguidos'],
 // 3 dos columnas grandes y buey en sello
 [em(132,186,rueda,I,.95,5)+col(172,18,360,'学業成就',92,'b',17)+col(94,60,360,'北野天満宮',58,'z',19)+fec(26,'s')+alto(214,20,34,92,'奉拝')+cuad(196,300,54,['北野','之印']),'北野天満宮','10 clases terminadas'],
 [em(132,196,olas,R,.95)+em(132,48,o(30)+p('M0-20l18 30h-36zM-9-5H9L0 10z'),R,1,3)+hoho()+fec()+col(132,86,368,'弁財天',104,'z',23)+alto(204,262,38,104,'江島神社'),'江島神社','Salir a pasear 5 veces'],
 // 5 zorro pintado
 [em(150,120,torii,R,1.05,7)+col(96,20,350,'稲荷大神',86,'z',29)+hoho(232)+col(232,130,250,'伏見',44,'m',31)+pinta(190,310,zorro,1.15)+fec(28),'伏見稲荷大社','Gastar 1.000 ¥ en la tienda'],
 [em(132,150,ciervo,V,.95)+col(132,16,368,'盧舎那仏',100,'l',37)+hoho(232,'s')+fec(30,'s')+cuad(14,304,60,['東大','寺印']),'東大寺','3 ★ en el karuta'],
 // 7 cuatro sellos pequeños en rombo
 [[[132,92,'住'],[198,172,'吉'],[66,172,'大'],[132,252,'社']].map(([x,y,k])=>em(x,y,o(36,0,0,5)+tx(0,13,k,38,I).replace('<text','<text stroke="none"'),I)).join('')+col(132,40,340,'住吉大社',76,'z',41)+hoho()+fec()+pinta(200,330,p('M-50 20q16-30 34-6t34-8 36-4M-46 34q20-18 40 0t44-6'),1),'住吉大社','3 ★ pescando peces'],
 [em(132,170,abanico,R,1.25)+col(142,20,360,'大悲閣',118,'l',43)+hoho()+fec()+col(60,230,366,'清水寺',44,'z',47)+cuad(194,300,56,['音羽','山印']),'清水寺','Sacar 大吉 en el omikuji'],
 // 9 dragón
 [em(76,86,tomoe,R,.7,6)+col(178,18,360,'熱田神宮',82,'b',53)+pinta(112,232,espada,1.15,6)+col(240,20,110,'奉拝',32,'s',55)+col(28,150,368,hoy,22,'s',57)+cuad(196,306,56,['熱田','宮印']),'熱田神宮','3 ★ con el taiko'],
 [em(132,130,monte,I,1.1)+col(132,128,372,'箱根神社',74,'z',59)+hoho()+fec()+em(214,320,onda,I,.45,7),'箱根神社','Bañar a la mascota 10 veces'],
 // 11 gato dorado
 [em(132,126,gato,O,1.05)+col(132,212,372,'眠り猫',66,'b',61)+hoho()+fec()+col(228,200,360,'東照宮',46,'z',63)+cuad(46,310,48,['日光','山印']),'日光東照宮','10 victorias al janken'],
 [em(132,66,grulla,O,.65,6)+cuad(70,140,124,['明治','神宮'],R)+col(132,108,370,'明治神宮',82,'z',67)+hoho()+fec()+em(220,310,flor,O,.45,7),'明治神宮','Entrar en Año Nuevo'],
 [em(132,160,campana,R,1.15)+col(132,30,356,'祇園社',108,'z',71)+hoho(232,'m')+fec(30,'m')+em(48,330,rot(5,o(10,0,-16,4))+o(5),P,1)+em(216,48,rot(8,p('M0-10V-30')),V,.9)+alto(206,270,36,96,'八坂神社'),'八坂神社','Ver los fuegos artificiales'],
 // 14 maneki pintado, texto a un lado
 [em(94,110,huella,P,.85,6)+col(176,14,290,'招福',128,'l',73)+pinta(86,262,maneki,1.4,5)+col(30,18,170,'奉拝',34,'z',75)+col(242,210,372,'今戸神社',30,'s',77)+cuad(172,306,56,['今戸','神社']),'今戸神社','Acariciarla 30 veces'],
 [em(132,176,nudo,P,1.2,7)+col(132,28,352,'縁結び',104,'z',79)+hoho()+fec()+cuad(190,296,60,['氷川','神社'],P),'川越氷川神社','Amistad nivel 5'],
 [em(132,166,rot(2,p('M-8-64q-46 8-46 66 0 40 34 56-18-30-10-56 6-22 28-26-14-18 4-40z')),R,1.15,5)+em(132,166,o(86),R,1,6)+col(132,24,360,'八幡宮',116,'b',83)+hoho(232,'s')+fec(30,'s')+col(228,200,360,'鶴岡',50,'z',85),'鶴岡八幡宮','Criarla hasta adulta'],
 // 17 papel con pan de oro
 [sello(Array.from({length:70},(_,i)=>`<rect x="${rnd(i)*264}" y="${rnd(i+9)*380}" width="${3+rnd(i+3)*9}" height="${3+rnd(i+5)*9}" fill="#d9a82c" transform="rotate(${rnd(i+7)*90} ${rnd(i)*264} ${rnd(i+9)*380})"/>`).join(''),.7)+cuad(84,142,96,['舎利','殿印'])+col(132,24,356,'舎利殿',112,'z',89)+hoho()+fec()+col(232,230,366,'金閣寺',40,'m',91),'金閣寺','20 objetos en el álbum'],
 [em(132,232,torii,R,1.05,8)+col(132,12,262,'厳島神社',72,'l',97)+hoho(236)+fec(28)+pinta(132,332,[0,1,2].map(k=>p(`M${-110+k*14} ${k*18}q20-14 40 0t40 0t40 0t40 0t40 0`)).join(''),1,4),'厳島神社','3 ★ en la grúa UFO'],
 // 19 el más grande: máxima amistad
 [em(132,190,estrella,O,1.35,4)+cuad(82,140,100,['出雲','大社'],R,true)+col(196,14,368,'出雲大社',100,'z',101)+col(78,60,330,'大国主大神',48,'z',103)+col(26,20,130,'奉拝',30,'z',105)+col(26,150,370,hoy,22,'z',107),'出雲大社','Amistad nivel 10'],
 [em(132,70,hoja,V,.55,7)+pinta(128,262,corzo,1.02,5)+col(222,30,350,'春日大社',64,'z',109)+col(40,30,200,'奉拝',44,'m',111)+col(40,220,370,'神鹿',50,'b',113)+cuad(180,318,48,['春日','之印']),'春日大社','Darle de comer 30 veces'],
];
return L;
});
const FILTROS = `<defs><filter id="g-tinta" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="m"/><feTurbulence type="fractalNoise" baseFrequency=".25 .025" seed="9" result="f"/><feColorMatrix in="f" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.4 2.6" result="s"/><feComposite in="m" in2="s" operator="in"/></filter><filter id="g-sello" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3" result="d"/><feDisplacementMap in="SourceGraphic" in2="d" scale="3.5" result="m"/><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="3" seed="2" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 2.45" result="a"/><feComposite in="m" in2="a" operator="in"/></filter></defs>`;

// los nombres en romaji, en el mismo orden que GOSHUIN
const ROMAJI = ['Sensō-ji', 'Dazaifu Tenmangū', 'Kitano Tenmangū', 'Enoshima Jinja', 'Fushimi Inari Taisha', 'Tōdai-ji', 'Sumiyoshi Taisha', 'Kiyomizu-dera', 'Atsuta Jingū', 'Hakone Jinja', 'Nikkō Tōshōgū', 'Meiji Jingū', 'Yasaka Jinja', 'Imado Jinja', 'Kawagoe Hikawa Jinja', 'Tsurugaoka Hachimangū', 'Kinkaku-ji', 'Itsukushima Jinja', 'Izumo Taisha', 'Kasuga Taisha'];
const rotulo = i => `${ROMAJI[i]} · ${GOSHUIN(hoy())[i][1]}`;
const N = () => (S.n ||= {});
const mios = () => (S.goshuin ||= []);
N().paseos ??= S.pet?.paseos || 0; N().mimos ??= S.pet?.mimos || 0; N().hanabi ??= S.pet?.visto?.hanabi || 0;
const racha = dias => { let n = 0, ant = -9; return [...(dias || [])].sort().some(d => { const t = Date.parse(d) / 864e5; n = t - ant === 1 ? n + 1 : 1; ant = t; return n >= 5; }); };
const tres = j => N().tres?.[j];
// en el mismo orden que GOSHUIN
const GANADO = [
  () => ['bebida', 'juego', 'estudio'].every(k => S.pet?.hoy?.[k]), () => racha(TAMA.estudios), () => S.stats.estudio >= 10, () => N().paseos >= 5, () => N().gasto >= 1000,
  () => tres('karuta'), () => tres('kingyo'), () => N().daikichi, () => tres('taiko'), () => N().banos >= 10,
  () => N().janken >= 10, () => { const d = new Date(); return d.getMonth() === 0 && d.getDate() <= 3; }, () => N().hanabi,
  () => N().mimos >= 30, () => S.pet && nivel() >= 5, () => Object.keys(S.mascotas || {}).length > 0,
  () => COSAS.filter(c => S.tengo[c.id]).length >= 20, () => tres('ufo'), () => S.pet && nivel() >= NIVEL_MAX, () => S.stats.comida >= 30,
];
function anotaJuego(juego, estrellas) {
  if (estrellas >= 3) (N().tres ||= {})[juego] = 1;
  if (estrellas && juego === 'janken') N().janken = (N().janken || 0) + 1;
  if (juego === 'hanabi') N().hanabi = 1;
  guardar();
}

const lin = (id, ...c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${c.map((x, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${x}"/>`).join('')}</linearGradient>`;
// pincel de caligrafía: punta en (0,0), mango de bambú hacia arriba
const PINCEL = `<svg width="1" height="1" style="overflow:visible"><defs>${lin('u-bambu', '#8a5a24', '#f0cd86', '#d9a653', '#7a4c1c')}${lin('u-pelo', '#3a2c26', '#6b5648', '#241a16', '#0c0807')}${lin('u-negro', '#17110f', '#5a4a42', '#17110f', '#050303')}${lin('u-oro', '#8a6414', '#ffe9a0', '#d9a938', '#7a560f')}</defs><g transform="rotate(36) scale(.86)">
<path d="M0 0C-4-8-17-17-15-33-14-42-10-48-9-52H9C10-48 14-42 15-33 16-20 5-10 0 0Z" fill="url(#u-pelo)"/>
<path d="M-8-48C-12-34-8-18-1-6M-2-50C-4-36-2-20 0-9M5-49C9-36 6-22 2-10" fill="none" stroke="#a08a78" stroke-width=".9" opacity=".55" stroke-linecap="round"/>
<path d="M0 0C-3-6-9-11-10-19-4-13 5-14 10-20 10-11 3-6 0 0Z" fill="#050303"/>
<path d="M-11-74H11L9-52Q0-49-9-52Z" fill="url(#u-negro)"/>
<rect x="-11.500" y="-78" width="23" height="6" rx="2" fill="url(#u-oro)"/><rect x="-10" y="-56" width="20" height="4" rx="2" fill="url(#u-oro)"/>
<path d="M-9-78C-8-130-8-190-8-232H8C8-190 8-130 9-78Z" fill="url(#u-bambu)"/>
<g fill="none" stroke="#7a4c1c" stroke-linecap="round"><path d="M-8.500-126Q0-122 8.500-126M-8-184Q0-180 8-184" stroke-width="2.4"/><path d="M-8.500-130Q0-126 8.500-130M-8-188Q0-184 8-188" stroke="#ffe2a8" stroke-width="1.2"/></g>
<path d="M-3-82V-228" stroke="#fff6dc" stroke-width="1.8" opacity=".45" stroke-linecap="round"/>
<rect x="-9.500" y="-246" width="19" height="15" rx="4" fill="url(#u-negro)"/><rect x="-9" y="-233" width="18" height="4" fill="url(#u-oro)"/>
<path d="M0-246C-16-262-22-282-8-290S10-270 0-246" fill="none" stroke="#c8342a" stroke-width="3.2" stroke-linecap="round"/><circle cx="0" cy="-247" r="3.5" fill="#c8342a"/></g></svg>`;
// sellador: bloque lacado con filete de oro, pomo torneado y cordón rojo. La cara que marca queda en y=64
const SELLADOR = (w, h) => `<svg width="${w}" height="${h}" viewBox="-70 -110 140 180" style="overflow:visible"><defs>${lin('u-pomo', '#7a4a22', '#f3c98a', '#c98a45', '#5e3414')}${lin('u-laca', '#3a1712', '#8a3a28', '#5a2018', '#230c08')}${lin('u-filete', '#8a6414', '#ffe9a0', '#d9a938', '#7a560f')}</defs>
<ellipse cx="0" cy="66" rx="60" ry="5" fill="#000" opacity=".16"/>
<path d="M-64 50H64L61 62Q60 65 55 65H-55Q-60 65-61 62Z" fill="#c9341f"/>
<path d="M-64 22Q-64 15-56 15H56Q64 15 64 22V52H-64Z" fill="url(#u-laca)"/>
<rect x="-64" y="43" width="128" height="7" fill="url(#u-filete)"/><path d="M-55 22H20" stroke="#ffcfae" stroke-width="2.2" opacity=".4" stroke-linecap="round"/>
<g fill="url(#u-filete)"><circle cy="25" r="3"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cy="20.500" rx="2.8" ry="4" transform="rotate(${a} 0 25)"/>`).join('')}</g>
<ellipse cx="0" cy="16" rx="34" ry="6" fill="url(#u-filete)"/>
<path d="M-26 15C-24 4-11 2-11-14-11-24-17-28-17-34H17C17-28 11-24 11-14 11 2 24 4 26 15Q0 22-26 15Z" fill="url(#u-pomo)"/>
<path d="M-17-34C-40-42-46-68-32-86Q-20-102 0-102T32-86C46-68 40-42 17-34Q0-29-17-34Z" fill="url(#u-pomo)"/>
<g fill="none" stroke="#6b3c18" stroke-width="1.3" opacity=".5" stroke-linecap="round"><path d="M-31-76Q0-66 31-76M-36-62Q0-50 36-62M-30-48Q0-39 30-48"/></g>
<ellipse cx="-17" cy="-82" rx="7" ry="13" fill="#fff6e0" opacity=".55" transform="rotate(32 -17 -82)"/>
<rect x="-19" y="-38" width="38" height="8" rx="4" fill="#c8342a"/><path d="M-16-36H10" stroke="#ff9a88" stroke-width="1.6" stroke-linecap="round"/>
<g fill="none" stroke="#c8342a" stroke-width="3.2" stroke-linecap="round"><path d="M12-34C28-46 40-30 26-28S14-32 12-34M12-34C30-28 30-14 20-18S14-30 12-34"/><path d="M14-32Q34-20 33-4"/></g>
<circle cx="12" cy="-34" r="4.500" fill="#e0483a"/><path d="M29-5h9l3 20q-7 4-15 0z" fill="#d9402f"/><rect x="28" y="-8" width="11" height="6" rx="2" fill="url(#u-filete)"/></svg>`;
// cuántos trazos tiene cada signo de los sellos: así se escriben (y suenan) por partes
const TRAZOS = Object.fromEntries(('び3 り2 世5 主5 今4 仏4 伏6 住7 八2 出5 利7 北5 厳17 吉6 国8 園13 大3 天4 太4 奉8 学8 宮10 宰10 寺6 就12 岡8 島10 幡15 府8 弁5 悲12 成6 戸4 招8 拝8 日4 明8 春9 東8 根10 ' +
  '業13 殿13 水4 治8 清11 満12 照13 熱15 猫11 田5 盧16 眠10 社7 祇8 神9 福13 稲14 箱15 結12 縁15 聖13 舎8 荷10 見7 観18 財10 那7 野11 金8 閣14 雲12 音9 鶴21 鹿11 ' +
  '令5 和8 年6 月4 一1 二2 三3 四5 五4 六4 七2 九2 十2 〇1').split(' ').map(x => [x[0], +x.slice(1)]));
// al irse sola, la hoja se funde en vez de desaparecer de golpe
function cierreSuave() { fundido(0, 1); luego(() => { ir('cara'); fundido(1, 0); }, 700); }
function hojaGoshuin(n, viva) {
  const {i, f} = mios()[n], [dib] = GOSHUIN(f)[i];
  const h = el(`<svg class="a" width="264" height="380" viewBox="0 0 264 380" style="left:108px;top:52px;background:#fefdf9;border-radius:3px;overflow:hidden;pointer-events:none">${FILTROS}${dib}</svg>`);
  el(`<div class="c" style="top:442px;font-size:13px;pointer-events:none">${rotulo(i)}</div>`);
  if (!viva) return;
  // un toque en la hoja salta la animación (la ✕ va por encima y sigue cerrando)
  el('<div class="a" style="left:0;top:0;width:480px;height:480px"></div>').onclick = () => { ir('sellos', {n, quieta: true}); window.KaitoSonido?.play('rin'); luego(cierreSuave, 12000); };
  // primero se escribe: letra a letra, y los dibujos trazo a trazo
  const sellos = [...h.querySelectorAll('.se')].filter(g => g.getBBox().width < 230); // el pan de oro es papel, ya está
  sellos.forEach(g => g.style.opacity = 0);
  // el pincel va por encima: zigzaguea sobre cada letra según asoma y sigue la línea de cada dibujo
  const base = P.getBoundingClientRect(), k = 480 / base.width, aqui = (x, y) => `${(x - base.left) * k}px ${(y - base.top) * k}px`;
  const pincel = el(`<div class="a" style="left:0;top:0;width:0;height:0;translate:520px 120px;pointer-events:none;z-index:5">${PINCEL}</div>`);
  // como una mano: va hasta donde toca, escribe sin prisa y nunca salta de un sitio a otro
  let t = 600, antes = [520, 120];
  const px = q => `${q[0]}px ${q[1]}px`, enP = (x, y) => [(x - base.left) * k, (y - base.top) * k];
  const escribe = (puntos, ms, pinta, rapido) => { // rapido: entre trazos de la misma letra
    const desde = antes, lejos = Math.hypot(puntos[0][0] - desde[0], puntos[0][1] - desde[1]), viaje = lejos < 4 ? 0 : Math.min(rapido ? 70 : 340, 60 + lejos * 1.5);
    antes = puntos[puntos.length - 1];
    luego(() => {
      if (!viaje) return;
      pincel.style.translate = px(puntos[0]);
      pincel.animate([{translate: px(desde)}, {translate: px(puntos[0])}], {duration: viaje, easing: 'ease-in-out'});
    }, t);
    t += viaje;
    luego(() => { pinta(); pincel.style.translate = px(puntos[puntos.length - 1]); pincel.animate(puntos.map(q => ({translate: px(q), easing: 'ease-in-out'})), {duration: ms}); }, t);
    t += ms;
  };
  h.querySelectorAll('.ti > g, .pt > *').forEach(g => {
    g.style.opacity = 0;
    if (g.parentNode.classList.contains('ti')) {
      const r = g.getBoundingClientRect(), alto = r.height * k, grande = alto > 50;
      // como se escribe de verdad: la letra por zonas (dos por fila, de arriba abajo) y en cada una un trazo corto y
      // tranquilo, unos tumbados y otros hacia abajo; el pincel solo recorre ese trozo
      const n = Math.max(2, Math.min(grande ? 8 : 2, TRAZOS[g.textContent.trim()] || 4)), filas = Math.ceil(n / 2), ms = grande ? 125 : 85;
      const px_ = v => r.left + r.width * v / 100, py_ = v => r.top + r.height * v / 100;
      for (let p = 0; p < n; p++) {
        const f = p >> 1, sola = p === n - 1 && n % 2, y0 = f ? 100 * f / filas : -20, y1 = f === filas - 1 ? 120 : 100 * (f + 1) / filas;
        const x0 = p % 2 ? 50 : -20, x1 = p % 2 || sola ? 120 : 50, abajo = p % 4 === 1 || p % 4 === 2;
        const forma = (x, y) => `polygon(-20% -20%, 120% -20%, 120% ${y0}%, ${x1}% ${y0}%, ${x1}% ${y}%, ${x}% ${y}%, ${x}% ${y1}%, -20% ${y1}%)`;
        // tumbado: se abre de izquierda a derecha; hacia abajo: de arriba abajo
        const de = abajo ? `polygon(-20% -20%, 120% -20%, 120% ${y0}%, ${x1}% ${y0}%, ${x1}% ${y0}%, ${x0}% ${y0}%, ${x0}% ${y1}%, -20% ${y1}%)` : forma(x0, y1);
        const a = abajo ? `polygon(-20% -20%, 120% -20%, 120% ${y0}%, ${x1}% ${y0}%, ${x1}% ${y1}%, ${x0}% ${y1}%, ${x0}% ${y1}%, -20% ${y1}%)` : forma(x1, y1);
        const cx = (Math.max(0, x0) + Math.min(100, x1)) / 2, cy = (Math.max(0, y0) + Math.min(100, y1)) / 2;
        const ancho = Math.min(100, x1) - Math.max(0, x0), altoZona = Math.min(100, y1) - Math.max(0, y0);
        const puntos = abajo ? [[cx + 3, cy - altoZona * .35], [cx - 2, cy + altoZona * .35]] : [[cx - ancho * .32, cy - 2], [cx + ancho * .32, cy + 3]];
        escribe(puntos.map(([x, y]) => enP(px_(x), py_(y))), ms, () => {
          window.KaitoSonido?.play('pincel', ms / 1000);
          g.style.opacity = ''; g.style.clipPath = p === n - 1 ? '' : a;
          g.animate([{clipPath: de}, {clipPath: a}], {duration: ms, easing: 'ease-in-out'});
        }, p > 0);
        t += 40; // se levanta el pincel
      }
      return;
    }
    // los dibujos, a tramos: cuanto más largo el trazo, más pinceladas
    const trazo = g.getTotalLength(), partes = Math.max(1, Math.min(9, Math.round(trazo / 60))), m = g.getScreenCTM(), ms = Math.max(130, Math.min(340, trazo * 4 / partes));
    const punto = f => { const q = g.getPointAtLength(trazo * f).matrixTransform(m); return enP(q.x, q.y); };
    g.setAttribute('pathLength', 1); g.style.strokeDasharray = '1 2';
    const relleno = g.getAttribute('fill'); if (relleno) g.style.fillOpacity = 0; // la silueta: primero el contorno
    for (let p = 0; p < partes; p++) {
      const puntos = Array.from({length: 9}, (_, q) => punto((p + q / 8) / partes));
      escribe(puntos, ms, () => {
        window.KaitoSonido?.play('pincel', ms / 1000);
        g.style.opacity = ''; g.style.strokeDashoffset = 1 - (p + 1) / partes;
        g.animate([{strokeDashoffset: 1 - p / partes}, {strokeDashoffset: 1 - (p + 1) / partes}], {duration: ms});
      }, p > 0);
      t += 35;
    }
    if (relleno) luego(() => g.style.fillOpacity = '', t);
  });
  luego(() => { pincel.animate([{translate: px(antes)}, {translate: '620px -80px'}], {duration: 700, easing: 'ease-in'}).onfinish = () => pincel.remove(); pincel.style.translate = '620px -80px'; }, t);
  t += 500;
  // y luego los sellos, de uno en uno, cada uno cayendo donde marca (dos dibujos en el mismo sitio son un solo sello)
  const golpes = [];
  sellos.forEach(g => {
    const r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, ya = golpes.find(s => Math.hypot(s.x - x, s.y - y) < 14);
    if (ya) { ya.g.push(g); ya.w = Math.max(ya.w, r.width); } else golpes.push({x, y, w: r.width, g: [g]});
  });
  golpes.forEach((s, i) => luego(() => {
    const w = Math.max(44, Math.min(150, s.w * k)), alto = w * 180 / 140;
    const m = el(`<div class="a" style="left:${(s.x - base.left) * k - w / 2}px;top:${(s.y - base.top) * k - alto * 155 / 180}px;line-height:0;pointer-events:none">${SELLADOR(w, alto)}</div>`);
    m.animate([{translate: '0 -480px'}, {translate: '0 0'}], {duration: 380, easing: 'ease-in'});
    luego(() => { s.g.forEach(g => g.style.opacity = ''); window.KaitoSonido?.play('estampa'); if (i === golpes.length - 1) window.KaitoSonido?.play('rin'); m.animate([{translate: '0 0'}, {translate: '0 -480px'}], {duration: 360, delay: 140, easing: 'ease-in'}).onfinish = () => m.remove(); }, 390);
  }, t + 200 + i * 950));
}

// el goshuincho va plegado en acordeón: una tira en zigzag. La hoja que miras queda plana, las de al lado
// se pliegan una hacia atrás y otra hacia delante, y los cantos siguen unidos. No se redibuja al pasar:
// las hojas se crean antes de que lleguen a verse. Solo transform y opacidad (la Pi).
// Cada hoja se convierte una vez en una imagen fija: la Pi mueve fotos y no vuelve a calcular el dibujo al girarlas.
// Dentro de una imagen no llegan las fuentes de la página, así que van metidas las letras de los sellos.
let fuentesSello;
const fuentes = () => fuentesSello ||= (async () => {
  const hoja = document.querySelector('link[href*="Zhi+Mang"]').href, letras = [...new Set(LETRAS)].join('');
  let css = await (await fetch(hoja + '&text=' + encodeURIComponent(letras))).text();
  for (const [, url] of css.matchAll(/url\((https:[^)]+)\)/g)) {
    const blob = await (await fetch(url)).blob();
    css = css.replace(url, await new Promise(ok => { const l = new FileReader(); l.onload = () => ok(l.result); l.readAsDataURL(blob); }));
  }
  return css;
})().catch(e => { fuentesSello = null; throw e; });
const fotos = new Map();
let enCola = Promise.resolve(); // de una en una, para que la Pi no se atragante
function foto(m) {
  const clave = m.i + m.f;
  if (!fotos.has(clave)) {
    const hecha = enCola.then(async () => {
      const css = await fuentes(), caja = document.createElement('div'), img = new Image();
      // con los mismos filtros de tinta que la hoja escrita: aquí solo se calculan una vez
      caja.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="264" height="380" viewBox="0 0 264 380"><style>${css}</style>${FILTROS}${GOSHUIN(m.f)[m.i][0]}</svg>`;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(caja.firstElementChild));
      await img.decode();
      const c = document.createElement('canvas'); c.width = 264; c.height = 380; c.style.display = 'block';
      c.getContext('2d').drawImage(img, 0, 0, 264, 380);
      await new Promise(r => setTimeout(r, 30));
      return c;
    });
    enCola = hecha.catch(() => {});
    fotos.set(clave, hecha.catch(e => { fotos.delete(clave); throw e; }));
  }
  return fotos.get(clave);
}
function acordeon(n) {
  const W = 264, PLIEGUE = 72, hay = mios().length, total = Math.max(20, hay); // la tapa (-1), tus sellos y las hojas que faltan
  const libro = el('<div class="a" style="left:0;top:0;width:480px;height:480px;perspective:1100px;transform-style:preserve-3d;touch-action:none;transform-origin:240px 242px;scale:.84"></div>');
  const nombre = el('<div class="c" style="top:420px;font-size:13px;pointer-events:none"></div>');
  const hojas = new Map();
  const crea = j => {
    const m = mios()[j], cara = j < 0 ? FORRO : j === total ? TAPA : m ? `<svg width="${W}" height="380" viewBox="0 0 264 380" style="display:block;overflow:hidden">${GOSHUIN(m.f)[m.i][0].replace(/ filter="[^"]*"/g, '')}</svg>` : '';
    const d = el(`<div class="a" style="left:0;top:52px;width:${W}px;height:380px;background:#fefdf9;box-shadow:inset 0 0 0 1px #cdbb95;transform-origin:0 50%;pointer-events:none;will-change:transform;backface-visibility:hidden">${cara}<div style="position:absolute;inset:0;background:#000;opacity:0;will-change:opacity"></div></div>`, libro);
    hojas.set(j, {d, sombra: d.lastElementChild});
    // se enseña el dibujo y, en cuanto está la foto, se cambia por ella (sin fuentes se queda el dibujo)
    const sv = m && j >= 0 && d.querySelector('svg');
    if (sv) foto(m).then(f => {
      const c = f.cloneNode(); c.getContext('2d').drawImage(f, 0, 0); sv.replaceWith(c);
    }).catch(() => {});
  };
  let pos = n, visto = -1;
  const pon = () => {
    const a0 = Math.max(-1, Math.floor(pos) - 3), a1 = Math.min(total, Math.ceil(pos) + 3);
    for (let j = a0; j <= a1; j++) if (!hojas.has(j)) crea(j);
    hojas.forEach((h, j) => { if (j < a0 - 2 || j > a1 + 2) { h.d.remove(); hojas.delete(j); } });
    // la tira, de canto a canto
    const tramos = [];
    let x = 0, z = 0;
    for (let j = a0; j <= a1; j++) {
      const lejos = Math.max(-1, Math.min(1, j - pos)), g = (j % 2 ? 1 : -1) * Math.abs(lejos) * PLIEGUE, r = g * Math.PI / 180;
      tramos.push({j, x, z, g, cx: x + W * Math.cos(r) / 2, cz: z - W * Math.sin(r) / 2});
      x += W * Math.cos(r); z -= W * Math.sin(r);
    }
    // se coloca para que el centro de lo que se mira quede en el centro de la pantalla y a su tamaño
    const k = Math.max(0, Math.min(hay - 1, pos)), i0 = Math.floor(k), q = k - i0, t0 = tramos[i0 - a0], t1 = tramos[Math.min(hay - 1, i0 + 1) - a0];
    const dx = 240 - (t0.cx + (t1.cx - t0.cx) * q) - (pos - k) * W, dz = -(t0.cz + (t1.cz - t0.cz) * q);
    tramos.forEach(({j, x, z, g}) => {
      const h = hojas.get(j);
      h.d.style.transform = `translate3d(${x + dx}px, 0, ${z + dz}px) rotateY(${g}deg)`;
      h.sombra.style.opacity = Math.abs(g) / PLIEGUE * (g > 0 ? .45 : .12); // una cara del pliegue coge menos luz
    });
    const m = Math.round(k);

    if (m !== visto) { if (visto >= 0) son([420], 'triangle'); visto = m; nombre.textContent = rotulo(mios()[m].i); }
  };
  // la hoja sigue al dedo; al soltar, sigue con el impulso y se asienta en la hoja más cercana
  let agarre = null, v = 0, meta = null;
  dedo(libro, x => { agarre = {x, t: performance.now()}; v = 0; meta = null; }, x => {
    const ahora = performance.now();
    let d = (agarre.x - x) / 230;
    if (pos + d < 0 || pos + d > hay - 1) d *= .25; // en las puntas solo cede un poco
    v = d / Math.max(8, ahora - agarre.t); agarre = {x, t: ahora}; pos += d; pon();
  }, () => {
    if (!agarre) return;
    if (performance.now() - agarre.t > 90) v = 0;
    agarre = null;
    meta = Math.max(0, Math.min(hay - 1, Math.round(pos + v * 160)));
  });
  bucle(dt => {
    if (agarre || meta === null) return;
    pos += (meta - pos) * (1 - Math.exp(-dt / 90));
    if (Math.abs(meta - pos) < .002) { pos = meta; meta = null; }
    pon();
  });
  pon();
  libro.hojas = hojas;
  return libro;
}

// ---- la tapa: madera clara con flores de sakura ----
const SAKURA = (x, y, e, g) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${e})">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0C-7-4-6-11-2-11L0-9l2-2c4 0 5 7-2 11z" fill="#f2a0b8" stroke="#dc6f90" stroke-width=".5"/>`).join('')}<circle r="2.4" fill="#d9577a"/>${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a + 36})" d="M0-2V-5" stroke="#fff3da" stroke-width=".7"/>`).join('')}</g>`;
const TAPA = `<svg width="264" height="380" viewBox="0 0 264 380" style="display:block;border-radius:6px 12px 12px 6px"><defs><linearGradient id="t-madera" x1="0" x2="1"><stop offset="0" stop-color="#d9b27c"/><stop offset=".35" stop-color="#f1d7a8"/><stop offset=".7" stop-color="#e9c892"/><stop offset="1" stop-color="#d4aa72"/></linearGradient></defs><rect width="264" height="380" fill="url(#t-madera)"/>
<g fill="none" stroke="#b98a52" opacity=".38" stroke-linecap="round">${[14, 38, 57, 86, 118, 149, 176, 205, 231, 252].map((x, i) => `<path d="M${x} 0C${x + (i % 2 ? 9 : -7)} 90 ${x + (i % 3 - 1) * 11} 190 ${x + (i % 2 ? -6 : 8)} 270S${x} 350 ${x + 3} 380" stroke-width="${1 + i % 3 * .7}"/>`).join('')}<ellipse cx="62" cy="250" rx="5" ry="15"/><ellipse cx="62" cy="250" rx="10" ry="27"/></g>
<rect x="0" y="0" width="14" height="380" fill="#b98a52" opacity=".45"/><rect x="6" y="6" width="252" height="368" rx="8" fill="none" stroke="#a87840" stroke-width="2" opacity=".6"/>
${SAKURA(222, 52, 2.5, 12)}${SAKURA(188, 30, 1.5, -20)}${SAKURA(236, 98, 1.3, 40)}${SAKURA(52, 316, 2.7, -8)}${SAKURA(92, 346, 1.7, 30)}${SAKURA(34, 270, 1.2, 55)}${SAKURA(214, 330, 1.4, 15)}
<g fill="#f2a0b8">${[[160, 60, 30], [236, 150, -40], [40, 214, 70], [140, 348, 10], [204, 286, -65], [48, 60, 25]].map(([x, y, g]) => `<path transform="translate(${x} ${y}) rotate(${g}) scale(1.3)" d="M0 6C-7 2-6-5-2-5L0-3l2-2c4 0 5 7-2 11z"/>`).join('')}</g>
<rect x="100" y="66" width="68" height="226" fill="#fffaf0" stroke="#a87840" stroke-width="2"/><g font-size="38" text-anchor="middle" fill="#2a1a0e" style="font-family:'Yuji Boku','Yuji Syuku',serif">${[...'御朱印帳'].map((l, i) => `<text x="134" y="${114 + i * 50}">${l}</text>`).join('')}</g></svg>`;

function portada() {
  const hay = mios().length, tapa = el(`<button class="a" style="left:108px;top:52px;width:264px;height:380px;padding:0;border:0;background:none;line-height:0;scale:.84;box-shadow:6px 6px 0 #f3ead4, 0 10px 22px #0009;border-radius:6px 12px 12px 6px" aria-label="Abrir la libreta">${TAPA}</button>`);
  mios().forEach(m => foto(m).catch(() => {}));
  tapa.onclick = () => hay ? ir('sellos', {abre: 0}) : aviso('Aún no hay sellos');
  el(`<div class="c" style="top:420px;font-size:14px;color:#f6c063;pointer-events:none">${hay} de 20</div>`);
  const redondo = 'top:214px;width:52px;height:52px;padding:0;border-radius:50%;line-height:1';
  boton('?', `left:32px;${redondo};font-size:28px;font-weight:800`, () => ir('sellos', 'como')).setAttribute('aria-label', 'Cómo se consiguen');
}

// la tapa gira sobre el lomo y debajo ya está la hoja
const FORRO = '<div style="width:264px;height:380px;box-sizing:border-box;background:#e9d3a6;border:12px solid #d4b27a"></div>';
function abreLibreta(n) {
  const libro = acordeon(n), cara = (dentro, gira) => `<div style="position:absolute;inset:0;backface-visibility:hidden;${gira ? 'transform:rotateY(180deg)' : ''}">${dentro}</div>`;
  // mientras se abre, debajo solo está la primera hoja: el forro y las demás aparecen al terminar
  libro.hojas.forEach((h, j) => { if (j !== n) h.d.style.visibility = 'hidden'; });
  const t = el(`<div class="a" style="left:108px;top:52px;width:264px;height:380px;transform-origin:0 50%;transform-style:preserve-3d;pointer-events:none;will-change:transform">${cara(TAPA)}${cara(FORRO, true)}</div>`, libro);
  son([300, 420], 'triangle');
  const abierta = 'translateZ(2px) rotateY(-108deg)'; // donde queda el forro de la tira
  t.style.transform = abierta;
  t.animate([{transform: 'translateZ(2px) rotateY(0deg)'}, {transform: abierta}], {duration: 800, easing: 'cubic-bezier(.45,0,.3,1)'}).onfinish = () => {
    libro.hojas.forEach((h, j) => { h.d.style.visibility = ''; if (j < n) h.sombra.animate([{opacity: 0}, {opacity: h.sombra.style.opacity}], {duration: 300}); if (j > n) h.d.animate([{opacity: 0}, {opacity: 1}], {duration: 300}); });
    t.remove();
  };
}

// la lista entera, que se desplaza arrastrando (en la Pi el dedo llega como ratón: el scroll nativo no vale).
// Primero los que ya tienes.
function lista() {
  const todos = GOSHUIN(hoy()), hechos = mios().map(g => g.i), orden = [...hechos, ...todos.map((_, i) => i).filter(i => !hechos.includes(i))];
  el(`<div class="c" style="top:54px;font-size:15px;font-weight:800;color:#fff3da;pointer-events:none">${hechos.length}<span style="font-size:13px;opacity:.6"> de 20</span></div>`);
  el(`<div class="a" style="left:180px;top:76px;width:120px;height:6px;border-radius:3px;background:#4a3518"><div style="width:${hechos.length * 5}%;height:100%;border-radius:3px;background:#f2a0b8"></div></div>`);
  const vista = el('<div class="a" style="left:80px;top:90px;width:320px;height:336px;overflow:hidden;touch-action:none"></div>');
  const tira = el('<div style="display:flex;flex-direction:column;gap:8px;will-change:transform"></div>', vista);
  const titulo = txt => el(`<div style="flex:none;display:flex;align-items:center;justify-content:center;gap:8px;padding:2px 0;font-size:13px;color:#f6c063"><svg width="16" height="16" viewBox="-12 -12 24 24">${SAKURA(0, 0, 1, 0)}</svg>${txt}<svg width="16" height="16" viewBox="-12 -12 24 24">${SAKURA(0, 0, 1, 36)}</svg></div>`, tira);
  orden.forEach((i, k) => {
    const si = hechos.includes(i), [dib, kanji, como] = todos[i];
    if (si && !k) titulo('En tu libreta');
    if (!si && k === hechos.length) titulo('Por conseguir');
    // la miniatura es la propia hoja, sin los filtros de tinta (veinte a la vez pesan demasiado en la Pi)
    const mini = si
      ? `<svg width="52" height="75" viewBox="0 0 264 380" style="flex:none;background:#fff;box-shadow:0 1px 4px #0006;overflow:hidden">${dib.replace(/ filter="[^"]*"/g, '')}</svg>`
      : '<svg width="52" height="75" viewBox="0 0 52 75" style="flex:none"><rect x="1" y="1" width="50" height="73" rx="3" fill="#00000030" stroke="#aa8d5f" stroke-width="1.5" stroke-dasharray="4 4"/><circle cx="26" cy="37" r="15" fill="none" stroke="#aa8d5f" stroke-width="2" opacity=".7"/><text x="26" y="44" font-size="20" text-anchor="middle" fill="#aa8d5f">?</text></svg>';
    el(`<div style="flex:none;position:relative;display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:12px;text-align:left;line-height:1.25;${si ? 'background:linear-gradient(100deg,#fffaf0,#f3e4c4);color:#2a1a0e;border-left:5px solid #f2a0b8' : 'background:#3a2a16;color:#e8d6b0;border-left:5px solid #5a4426'}">${mini}
      <div style="min-width:0"><div style="font-size:15px;font-weight:800">${ROMAJI[i]}</div><div style="font-size:12px;opacity:.65">${kanji}</div><div style="margin-top:4px;font-size:12px;${si ? 'color:#8a4a2a' : 'color:#f6c063'}">${como}</div></div>
      ${si ? '<svg width="30" height="30" viewBox="0 0 30 30" style="position:absolute;right:6px;top:6px;rotate:-12deg;opacity:.85"><circle cx="15" cy="15" r="13" fill="none" stroke="#d63a22" stroke-width="2.5"/><text x="15" y="21" font-size="16" font-weight="800" text-anchor="middle" fill="#d63a22">済</text></svg>' : ''}</div>`, tira);
  });
  const tope = () => Math.max(0, tira.offsetHeight - vista.offsetHeight);
  let s = 0, v = 0, agarre = null;
  const pon = x => { s = Math.max(0, Math.min(tope(), x)); tira.style.transform = `translateY(${-s}px)`; };
  dedo(vista, (x, y) => { agarre = {y, t: performance.now()}; v = 0; }, (x, y) => {
    const ahora = performance.now(), d = agarre.y - y;
    v = d / Math.max(8, ahora - agarre.t); agarre = {y, t: ahora}; pon(s + d);
  }, () => { if (performance.now() - agarre.t > 90) v = 0; agarre = null; });
  bucle(dt => { if (agarre || Math.abs(v) < .02) return; pon(s + v * dt); v *= Math.pow(.995, dt); }); // inercia
  cierra('sellos');
}

// un paño del color de la noche: sube para apagar el anuncio y baja para descubrir la hoja
function fundido(de, a, donde) {
  const p = el(`<div class="a" style="left:0;top:0;width:480px;height:480px;background:#07050f;z-index:97;pointer-events:none;opacity:${a}"></div>`, donde);
  p.animate([{opacity: de}, {opacity: a}], {duration: 700, easing: 'ease-in-out'}).onfinish = () => { if (!a) p.remove(); };
}
// antes de estampar el sello: la noche del santuario, un círculo de pincel dorado, el torii y luciérnagas subiendo
function anunciaSello(n) {
  window.KaitoSonido?.play('sello');
  const v = el(`<div class="a" style="left:0;top:0;width:480px;height:480px;z-index:98;overflow:hidden;background:radial-gradient(circle at 50% 40%,#4a2c66,#171030 55%,#07050f)"><svg viewBox="0 0 480 480" width="480" height="480">
    <circle class="halo" cx="240" cy="186" r="104" fill="#ffd97a" opacity=".12"/>
    <circle class="enso" cx="240" cy="186" r="122" fill="none" stroke="#e9bd58" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" transform="rotate(-90 240 186)"/>
    <g fill="#d9472f"><path d="M160 130q80 16 160 0l5 20q-85 15-170 0z"/><rect x="176" y="172" width="128" height="12"/><rect x="190" y="148" width="15" height="112"/><rect x="275" y="148" width="15" height="112"/><rect x="233" y="150" width="14" height="24"/></g>
  </svg><div class="c texto" style="top:320px;font-size:27px;font-weight:800;color:#ffe9b0;text-shadow:0 0 14px #e9a93a">Has ganado un sello</div><div class="c texto" style="top:356px;font-size:14px;color:#cbb8e6">${rotulo(mios()[n].i)}</div><div class="c texto" style="top:384px"><span style="display:inline-block;max-width:270px;padding:6px 14px;border-radius:16px;background:#fff3da1f;border:1px solid #e9bd58;color:#fff3da;font-size:14px;line-height:1.3"><b style="color:#ffd97a">Lo has ganado por:</b><br>${GOSHUIN(mios()[n].f)[mios()[n].i][2]}</span></div></div>`);
  v.animate([{opacity: 0}, {opacity: 1}], {duration: 500});
  v.querySelector('.enso').animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], {duration: 1800, easing: 'ease-in-out'});
  v.querySelector('.halo').animate([{opacity: .06}, {opacity: .22}, {opacity: .06}], {duration: 2400, iterations: Infinity});
  v.querySelectorAll('.texto').forEach(t => t.animate([{opacity: 0, translate: '0 14px'}, {opacity: 0, translate: '0 14px', offset: .5}, {opacity: 1, translate: '0 0'}], {duration: 1900}));
  for (let k = 0; k < 18; k++) {
    const l = el(`<div class="a" style="left:${60 + Math.random() * 360}px;top:${200 + Math.random() * 220}px;width:6px;height:6px;border-radius:50%;background:#ffe9a0;box-shadow:0 0 10px 3px #ffc94a88;opacity:0"></div>`, v);
    l.animate([{opacity: 0, translate: '0 0'}, {opacity: 1, offset: .35}, {opacity: 0, translate: `${Math.random() * 60 - 30}px -${90 + Math.random() * 120}px`}], {duration: 2200 + Math.random() * 1800, delay: Math.random() * 1600});
  }
  luego(() => fundido(0, 1, v), 5100);
}
// da el primero que ya se haya ganado y aún no esté en la libreta, solo con la pantalla libre
function revisaSellos() {
  if (!activo) return;
  if (S.omikuji === 0 && !N().daikichi) { N().daikichi = 1; guardar(); }
  if (!['cara', 'menu', 'mascota'].includes(pantalla) || hablando || window.kaitoJugando || document.querySelector('.face.sensei') || P.querySelector('[style*="z-index:98"], [style*="z-index:99"]')) return; // ni sobre una pregunta, el teclado o la despedida
  const i = GANADO.findIndex((ya, k) => !mios().some(g => g.i === k) && ya());
  if (i < 0) return;
  mios().push({i, f: hoy()}); guardar();
  ir('sellos', {n: mios().length - 1, anuncia: true});
}
// lo que se gana haciendo algo (no en el gachapón) también se anuncia, diciendo por qué
function revisaCosas() {
  const ganadas = Object.keys(EXCLUSIVOS).filter(id => S.tengo[id]);
  if (!S.anunciadas) { S.anunciadas = ganadas; return guardar(); } // lo que ya estaba no se anuncia de golpe
  const id = ganadas.find(k => !S.anunciadas.includes(k)), c = id && COSAS.find(x => x.id === id);
  if (!c || !activo || !['cara', 'menu', 'mascota'].includes(pantalla) || hablando || window.kaitoJugando || document.querySelector('.face.sensei') || P.querySelector('[style*="z-index:98"], [style*="z-index:99"]')) return;
  S.anunciadas.push(id); guardar();
  const v = el(`<div class="a" style="left:0;top:0;width:480px;height:480px;background:#15100a;z-index:98"><div class="a" style="left:80px;top:80px;width:320px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center"><div style="font-size:22px;font-weight:800;color:#ffe9b0">¡Nuevo en tu armario!</div><div style="font-size:120px;line-height:1">${c.ic}</div><div style="font-size:19px;font-weight:800">${c.jp}</div><div style="width:290px;box-sizing:border-box;padding:8px 14px;border-radius:16px;background:#fff3da14;font-size:15px"><b style="color:#f6c063">Lo has ganado por:</b><br>${EXCLUSIVOS[id]}</div></div></div>`);
  el('<button class="a volver" aria-label="Cerrar">✕</button>', v).onclick = () => v.remove();
  window.KaitoSonido?.play('sello'); confeti(40, ['#ffd45e', '#ff8fab', '#fff3da']);
}
setInterval(() => { revisaSellos(); revisaCosas(); }, 4000);

// la misma ✕ de siempre, centrada arriba: a la derecha pisaba la libreta
const cierra = a => { const b = boton('', '', () => ir(a), 'volver'); b.style.setProperty('left', '221px', 'important'); b.style.setProperty('top', '22px', 'important'); return b; };
V.sellos[1] = arg => {
  P.style.background = '#2c2013';
  const hay = mios().length;
  if (arg === undefined) { portada(); return cierra('menu'); }
  if (arg === 'como') return lista();
  if (arg.anuncia) { // primero el anuncio y, al acabar, la hoja en blanco que se va escribiendo
    anunciaSello(arg.n);
    const sigue = () => { ir('sellos', {n: arg.n}); fundido(1, 0); luego(cierreSuave, 50000); };
    P.lastElementChild.onclick = sigue; // con un toque se pasa ya a la hoja
    luego(sigue, 5850);
  } else if (typeof arg === 'object' && 'n' in arg) hojaGoshuin(arg.n, !arg.quieta);
  else if (typeof arg === 'object') abreLibreta(arg.abre);
  else acordeon(arg);
  cierra('sellos');
};
V.sellos[2] = 'Cada sello se gana de una manera, una sola vez. La interrogación enseña las veinte.';
document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zhi+Mang+Xing&family=Liu+Jian+Mao+Cao&family=Yuji+Boku&family=Yuji+Mai&family=Yuji+Syuku&family=Shippori+Mincho+B1:wght@800&display=swap">');
// las fuentes japonesas van a trozos: se piden ya las letras de los sellos para que la primera hoja no salga con otra
const LETRAS = GOSHUIN(hoy()).map(g => g[0].replace(/<[^>]*>/g, '')).join('') + '〇一二三四五六七八九十';
setTimeout(() => ['Zhi Mang Xing', 'Liu Jian Mao Cao', 'Yuji Boku', 'Yuji Mai', 'Yuji Syuku'].forEach(f => document.fonts?.load(`60px "${f}"`, LETRAS)), 2000);
