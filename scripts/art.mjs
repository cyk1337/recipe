const palette = {
  roast: ['#d9a06e','#8a4235','#f5d9a1','#c78948'],
  squash: ['#e1bd87','#9b5941','#f8e9ce','#d1a270'],
  citrus: ['#f2c689','#b96045','#fff2d8','#dca772'],
  stew: ['#d89374','#893930','#ecc0a0','#bd7a60'],
  salad: ['#b5bb8d','#59603b','#f2e8c5','#a3a879'],
  fish: ['#e2aa91','#a05243','#f9e1cf','#d5a28b'],
  soup: ['#c8ac87','#705f4e','#ede0c3','#b89979'],
  cauliflower: ['#e7bd89','#905843','#f8e4c7','#d8a578'],
  crumble: ['#d4908b','#804250','#f4c9b6','#c68680'],
  rice: ['#d3a576','#694637','#f4d8aa','#bd8b68'],
  greens: ['#a7ad7d','#535c3c','#e9e2ba','#919568'],
};
export const artKeys = Object.keys(palette);

const ellipse = (x,y,a,b,fill,opacity=1,angle=0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" opacity="${opacity}" transform="rotate(${angle} ${x} ${y})"/>`;
const path = (d,fill,stroke='none',width=1,opacity=1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;
const group = (x,y,angle,shape,scale=1) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${shape}</g>`;
const leaf = path('M-19 0 Q-4 -19 20 -2 Q2 15 -19 0Z','#4a622e') + path('M-15 0 Q1 -2 16 -2','none','#a3a25b',1.3);
const potato = ellipse(1,4,24,17,'#77432f',.28) + ellipse(0,0,23,16,'#a8532b') + ellipse(-1,-3,19,13,'url(#gold)') + path('M-13 -3l3 2m10 -5l3 1m4 6l3 1','none','#a75d36',2);
const lemon = ellipse(0,0,31,27,'#be893b') + ellipse(0,-1,28,24,'#ffda73') + ellipse(0,-1,23,19,'#f8c54e') + path('M0 -19V17M-22 -1H22M-16 -13L17 12M16 -13L-17 12','none','#ffe8a4',2.3);
const greens = path('M-64 3Q-48 -25 -18 -11 Q-4 -39 11 -28 Q37 -36 60 -13 Q52 7 23 15 Q11 38 -14 22 Q-45 31 -64 3Z','url(#green)') + path('M-71 21Q-24 4 50 -12M-22 4l12 -18M0 -1l22 15M15 -5l18 -15M-36 8l-7 -11','none','#c0bc78',2.6,.72);
const squash = path('M-67 -20Q-1 46 67 -16Q52 45 6 54Q-47 56 -67 -20Z','#5a6036') + path('M-67 -20Q-1 39 67 -16Q48 36 5 47Q-41 48 -67 -20Z','url(#gold)') + path('M-29 24Q8 44 46 16','none','#f4af5d',3,.8);
const orange = path('M-46 -13Q-39 40 3 41Q42 37 49 -17Q1 6 -46 -13Z','#df6d2b') + path('M-44 -17Q-29 33 2 33Q29 29 46 -20Q0 6 -44 -17Z','#ffae55') + path('M-30 -13l21 34m-5 -30L1 26m1 -33l7 29m13 -32l-7 30m23 -35L20 16','none','#ffe0a2',1.7,.84);
const mushroom = path('M-22 0Q-20 -27 2 -24Q22 -20 25 -2L8 3L11 19Q4 24 -4 19L-5 4Z','#a36e4e') + path('M-22 0Q-19 -22 1 -23Q18 -22 25 -2Q0 9 -22 0Z','#c39366') + path('M-10 -2l9 -3m4 3l7 -3','none','#e6bd8c',1.6);
const chicken = path('M-94 -14Q-85 -67 -22 -70Q39 -75 63 -35Q79 -15 61 13L106 53Q121 44 125 56Q138 72 119 81Q102 94 99 76L42 46Q-1 69 -51 48Q-99 34 -94 -14Z','#804022') + path('M-95 -14Q-87 -64 -24 -70Q39 -78 62 -41Q88 -7 52 22Q29 49 -8 47Q-58 58 -81 28Q-99 11 -95 -14Z','url(#gold)') + path('M-75 -34Q-49 -66 -13 -59M-43 31Q-1 47 33 21M9 -62Q42 -55 55 -29','none','#ffd183',4,.68) + path('M60 22Q90 44 107 60Q117 54 120 61Q128 72 114 75Q108 86 102 73L53 39Z','#c18547') + path('M-53 -30l8 -4m7 14l9 -3m31 -16l7 -2m21 18l7 -1m-61 36l8 -1m28 -5l6 -4','none','#a5502b',3,.86);
const pear = path('M-8 -54Q-17 -57 -19 -40Q-27 -30 -37 -15Q-62 28 -25 41Q19 55 41 24Q61 -3 28 -30Q13 -39 11 -51Q4 -62 -8 -54Z','#87934c') + path('M-8 -51Q-17 -52 -16 -38Q-29 -20 -36 -9Q-54 25 -25 38Q17 51 38 22Q54 -3 26 -27Q12 -37 8 -49Q3 -57 -8 -51Z','#f6dca1') + path('M-8 12q6 -10 13 3q-4 11 -13 -3Z','#a77b4d') + path('M-18 -36Q-21 -17 -32 -8','none','#fff1c7',2.2);
const tofu = path('M-22 -14L2 -24L26 -9L25 13L2 24L-24 11Z','#d3b890') + path('M-22 -14L2 -24L26 -9L1 3Z','#fff2cc') + path('M-22 -14L1 3L2 24L-24 11Z','#f1dba6');
const salmon = path('M-91 -33Q-17 -50 65 -28L93 22Q30 54 -66 40L-97 7Z','#784631') + path('M-91 -40Q-17 -54 65 -33L93 15Q30 46 -66 32L-97 0Z','#e18456') + path('M-91 -39Q-34 -50 63 -33L76 -14Q-20 -28 -85 -16Z','#f1a778') + path('M-63 -42l19 74m7 -78l22 83m10 -84l22 82m4 -80l25 75m2 -69l27 61','none','#fac3a0',2.2,.83);
const cauliflower = path('M-14 19Q-28 10 -26 -2Q-36 -13 -23 -24Q-14 -32 -4 -25Q8 -34 18 -24Q32 -26 34 -13Q40 2 26 9Q22 22 8 18L1 31L-10 30Z','url(#gold)') + path('M-23 -8q11 -10 18 3m5 -9q11 -7 16 2m-23 15q10 -6 17 2m8 -10q10 -4 11 3','none','#ffe7a2',2,.75);
const chunk = path('M-29 -10L-14 -24L14 -25L30 -13L26 15L13 24L-15 23L-31 10Z','#863e2b') + path('M-29 -10L-14 -24L14 -25L30 -13L14 3L-12 6Z','#a95b3b') + path('M-15 -12l12 -3m9 0l8 -3','none','#d48858',2.4,.85);
const glass = `<path d="M-76 -58Q-67 61 -48 94Q0 117 48 94Q67 61 76 -58Z" fill="#b77852" opacity=".4" transform="translate(8 10)"/><path d="M-76 -58Q-67 61 -48 94Q0 117 48 94Q67 61 76 -58Z" fill="#fff0d2" stroke="#ffffe8" stroke-width="3"/><path d="M-67 -20Q0 6 67 -20L61 31Q0 63 -59 27Z" fill="#efa557"/><path d="M-52 64Q0 89 52 64L47 90Q0 109 -46 91Z" fill="#e9c9a0"/>${ellipse(0,-58,76,29,'#fff1d5')}${ellipse(0,-61,68,23,'#f6e3bc')}${group(-16,-61,-13,orange,.67)}${group(22,-59,16,orange,.62)}${path('M-68 -49Q-62 11 -51 45M54 -31L47 32','none','#fff8e3',3,.83)}`;
export function makeArt(key) {
  const [table, ink, plate, ring] = palette[key];
  let seed = [...key].reduce((n,c)=>Math.imul(n,33)+c.charCodeAt(), 409);
  const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)|0)>>>0)/4294967296;
  const placements = (points,shape) => points.map(([x,y,a=0,s=1])=>group(x,y,a,shape,s)).join('');
  const scatter = (n, cx,cy,rx,ry,colors,size) => Array.from({length:n},()=>{
    const a=rand()*Math.PI*2,r=Math.sqrt(rand()),s=size*(.35+rand()*.85);
    return ellipse(cx+Math.cos(a)*r*rx,cy+Math.sin(a)*r*ry,s,s*(.5+rand()*.4),colors[Math.floor(rand()*colors.length)],.68,rand()*120);
  }).join('');
  const base = ellipse(336,208,183,119,ink,.29) + ellipse(324,194,178,118,ink,.27) + ellipse(318,180,180,124,plate) + ellipse(318,182,164,109,'url(#ceramic)') + ellipse(318,178,142,91,ring,.43) + ellipse(319,177,138,87,plate,.74);
  let food = '';
  switch(key) {
  case 'roast':
    food = placements([[412,149,26],[406,188,-29],[437,184,12],[398,218,-17],[238,214,52],[269,224,16],[222,170,-28],[301,232,43]],potato)
      + placements([[288,154,-16,.79]],chicken) + placements([[376,222,24,.83],[425,128,-19,.75]],lemon) + placements([[217,194,47,.74],[381,144,-45,.72],[325,242,-15,.55],[435,216,-30,.56]],leaf);
    break;
  case 'squash':
    food = placements([[267,166,-41,.94],[312,149,-15,.96],[362,150,13,1],[390,177,36,.89],[329,189,-2,1.03],[274,195,-38,.72]],squash)
      + scatter(42,320,188,111,54,['#f7e3ac','#f7ecc4','#6f7743','#474d2b'],3.1)
      + placements([[370,215,-33,.68],[252,200,30,.61],[342,147,13,.61]],leaf);
    break;
  case 'citrus':
    food = placements([[259,172,-12,.84],[365,177,9,.9]],glass)
      + scatter(29,258,122,52,13,['#6c7438','#95914c','#c69e59'],4)
      + scatter(29,365,124,58,13,['#6c7438','#95914c','#c69e59'],4)
      + placements([[443,229,-30,.59],[426,247,30,.67]],orange);
    break;
  case 'stew':
    food = ellipse(318,179,140,83,'#953b2d') + ellipse(318,174,131,78,'#b95639',.81)
      + scatter(38,320,177,127,69,['#db8b51','#e6a364','#883f31'],8)
      + placements([[240,156,-10],[291,131,12],[346,145,17],[392,158,-14],[268,198,14],[320,177,-8],[374,199,3],[320,220,-22],[410,187,-21]],chunk)
      + placements([[234,192,-12,.7],[281,166,-26,.64],[364,174,16,.59],[345,226,-16,.53]],leaf);
    break;
  case 'salad':
    food = placements([[256,172,14,.66],[317,141,-36,.7],[384,158,24,.62],[383,200,-27,.63],[311,212,18,.9],[267,201,40,.61],[320,180,-20,.95]],greens)
      + placements([[266,151,-42,.64],[300,151,-25,.74],[337,167,-4,.78],[371,192,16,.77],[334,217,48,.58],[257,202,-46,.55]],pear)
      + scatter(33,322,178,109,58,['#8e6441','#6d5136','#fff0be'],6);
    break;
  case 'fish':
    food = scatter(52,376,178,61,58,['#f8e4c1','#ffdeb5','#fcb08d','#cdd59c'],8)
      + placements([[379,142,21,.5],[407,177,-11,.58],[381,202,49,.5],[431,195,36,.43]],orange)
      + placements([[282,179,-13,.94]],salmon)
      + placements([[383,162,-35,.55],[411,218,-36,.58],[250,223,12,.62]],leaf);
    break;
  case 'soup':
    food = ellipse(318,179,139,88,'#d7ab6a') + ellipse(319,178,131,77,'#e1ba83')
      + scatter(24,323,183,122,71,['#eed19b','#b78859','#e8c599'],7)
      + placements([[243,172,-18],[285,136,19],[340,130,-22],[387,152,16],[410,189,-17],[353,204,15],[293,217,-16],[251,207,12],[314,176,-22]],mushroom)
      + placements([[261,151,12],[317,147,-8],[367,170,20],[327,213,-6],[287,190,8],[389,211,-10]],tofu)
      + scatter(30,323,177,120,62,['#54733d','#859257','#f7dd87'],3);
    break;
  case 'cauliflower':
    food = ellipse(320,181,130,70,'#fff3d9') + placements([[251,155,-25,.87],[290,143,20,.95],[336,134,-20,1],[377,150,24,.92],[403,183,-26,.88],[348,177,15,.99],[308,181,-12,1],[273,200,21,.88],[324,217,-19,.93],[377,213,16,.95]],cauliflower)
      + placements([[234,187,27,.62],[313,143,-40,.54],[385,188,45,.56]],leaf);
    break;
  case 'crumble':
    food = ellipse(318,182,138,85,'#793849') + ellipse(317,179,128,77,'#8f3f4e') + scatter(203,316,178,124,72,['#ecb574','#ffce8d','#be754e','#7d414c','#e0995b'],11) + scatter(18,318,177,129,73,['#732e51','#a34c5c','#e0796b'],8);
    break;
  case 'rice':
    food = ellipse(318,179,128,79,'#bc8f60') + scatter(310,318,176,126,76,['#eac08b','#f2ca94','#d3a772','#ba8450','#a8774c'],5.4)
      + placements([[249,158,-19],[288,136,12],[348,143,17],[389,157,-14],[269,198,14],[324,178,-8],[374,205,3],[320,221,-22],[414,187,-28]],mushroom)
      + scatter(39,320,175,120,66,['#658449','#526931','#a4a66b'],4);
    break;
  case 'greens':
    food = placements([[264,150,32,.95],[319,137,-13,.89],[379,157,10,1],[358,187,-14,1],[296,184,-35,.95],[258,207,-32,.91],[333,219,19,.81],[397,206,-33,.77]],greens)
      + scatter(28,320,180,117,63,['#efd7a2','#e3b78a','#dba46d'],5);
    break;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
<defs>
 <radialGradient id="table" cx=".4" cy=".25" r=".78"><stop stop-color="${table}"/><stop offset="1" stop-color="${ring}"/></radialGradient>
 <linearGradient id="ceramic" x2=".85" y2="1"><stop stop-color="#fff6de"/><stop offset="1" stop-color="${plate}"/></linearGradient>
 <linearGradient id="gold" x1=".2" x2=".9" y1=".15" y2="1"><stop stop-color="#f7b864"/><stop offset=".64" stop-color="#d78341"/><stop offset="1" stop-color="#b35e34"/></linearGradient>
 <linearGradient id="green" x2="1" y2="1"><stop stop-color="#8b9e57"/><stop offset="1" stop-color="#405a34"/></linearGradient>
 <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence baseFrequency=".68" numOctaves="3" stitchTiles="stitch" seed="7"/></filter>
</defs>
<rect width="640" height="360" fill="url(#table)"/>
${path('M0 222L160 100L302 360H0Z',ink,'none',1,.16)}
${path('M0 253L154 134M0 270L162 144M12 281L161 157M18 303L169 165M29 313L176 174M46 323L180 183','none',plate,2,.28)}
${base}${food}
${scatter(36,323,171,228,151,[ink,plate],1.3)}
<rect width="640" height="360" filter="url(#paper)" opacity=".13" style="mix-blend-mode:multiply"/>
</svg>`;
}
