// The meridian chart is a drawing of the current school. Only the three
// large stars are interactive. The small lights belong to the illustration.
const schoolChannels = [
  { light:'#ffc575', wash:'#773420', pulse:'#ff8245',
    stars:[[207,163],[326,118],[277,92]],
    route:'M207 163 Q208 123 232 117 T279 136 Q313 150 326 118 Q321 103 305 104 L277 92',
    veins:'M203 210 Q193 181 207 163 Q223 152 232 117 M274 146 Q273 180 286 219 M316 128 Q357 130 355 161 L367 198' },
  { light:'#a1fbd3', wash:'#195c50', pulse:'#49dfba',
    stars:[[209,221],[301,178],[256,110]],
    route:'M209 221 Q251 219 256 190 Q263 167 285 183 Q300 189 301 178 C309 145 253 165 256 110',
    veins:'M209 221 Q182 216 162 242 M301 178 Q302 210 324 219 Q364 222 386 240 M256 110 Q275 100 281 91 L306 110' },
  { light:'#b9e2ff', wash:'#274d74', pulse:'#6aafff',
    stars:[[271,197],[314,146],[280,78]],
    route:'M271 197 Q235 173 259 151 T314 146 Q329 127 311 116 Q283 103 280 78',
    veins:'M271 197 Q319 183 314 146 M259 151 Q232 140 233 117 M280 78 Q276 112 259 151 M314 146 Q352 135 366 201' }
];
function schoolScrollTabs(i, first) {
  return '<div class="schTabs" role="tablist" aria-label="切换心法">' + talentNames.map((n,k) => {
    const lv = schoolRank(k), selected = i === k;
    const status = first ? ['擒摔','追空','气劲'][k] : lv < 0 ? '未入门' : branchRanks[lv];
    return btn('<i>' + '拳腿气'[k] + '</i>' + n + '<small>' + status + '</small>' +
      (db.inner === k ? '<sup>运</sup>' : ''), 'schoolForm:' + k, 'schTab',
      'role="tab" id="school-tab-' + k + '" aria-controls="meridian" aria-selected="' + selected +
      '" tabindex="' + (selected ? 0 : -1) + '"');
  }).join('') + '</div>';
}
function schoolChart(i, rank, r) {
  const { light, wash, pulse, stars, route, veins } = schoolChannels[i];
  const nodeLabels = [[24,192],[424,116],[24,40]];
  const selected = 'filter="url(#breath)"';
  const signs = stars.map(([x,y],j) => {
    const [a,b] = nodeLabels[j], dx = j === 1 ? a-4 : a+112, end = j === 1 ? dx-27 : dx+27;
    const bright = j === r || j <= rank;
    const tint = bright ? light : '#c5c5ad';
    return '<g stroke="' + tint + '" fill="none">' +
      '<path opacity="' + (bright ? .88 : .5) + '" d="M' + dx + ' ' + (b+25) + ' H' + end + ' L' + x + ' ' + y + '"/>' +
      '<path fill="' + tint + '" d="M' + dx + ' ' + (b+22) + ' l3 3 -3 3 -3 -3Z"/>' +
      '<g transform="translate(' + x + ' ' + y + ')">' +
        (j === r ? '<circle class="schPulse" r="20" stroke-width=".9"/><path d="M-16 0L0 -16L16 0L0 16Z" opacity=".9"/>' : '') +
        '<circle fill="#122023" stroke-width="1.6" r="10"/>' +
        (j <= rank ? '<circle fill="' + light + '" r="9" ' + selected + '/><circle r="6" fill="#fff7cd"/>' :
          '<circle r="5.5" fill="#203232" opacity=".85"/>') +
        (j === r || j <= rank ? '<path fill="'+tint+'" d="M0 -10Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z"/>' : '') +
      '</g></g>';
  }).join('');
  const buttons = nodeLabels.map(([x,y],j) =>
    btn('<span>' + branchBook[i][j][0] + '</span><small>' + branchRanks[j] + ' · ' + branchSteps[j] +
        ' 点</small><i style="left:' + ((stars[j][0]-x)/112*100) + '%;top:' + ((stars[j][1]-y)/50*100) + '%"></i>',
      'schoolNode:' + (i*3+j), 'schPoint' + (j===r ? ' active' : '') + (j<=rank ? ' earned' : ''),
      'style="left:' + (x/560*100) + '%;top:' + (y/300*100) + '%" aria-pressed="' + (j===r) + '" aria-label="' +
        branchBook[i][j][0] + '，' + branchRanks[j] + (j<=rank ? '，已领悟' : '，可试招') + '"')).join('');
  const sparkles = Array.from({length:87},(_,j)=>{
    const x = (j*157+28)%538 + 11, y = (j*j*33+j*5+27)%271 + 16;
    return '<circle cx="'+x+'" cy="'+y+'" r="'+(.45+(j%12)/12)+'" opacity="'+(.18+j%7*.085)+'"/>';
  }).join('');
  const rankText = rank < 0 ? '尚未入门' : '修为　'+db.master[i]+' / '+grindSteps[1];
  return '<section class="schChart" id="meridian" role="tabpanel" aria-labelledby="school-tab-'+i+
    '" style="--light:'+light+';--aura:'+pulse+'">' +
    '<svg viewBox="0 0 560 300" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs>' +
      '<radialGradient id="schSky" cx=".5" cy=".44" r=".61"><stop stop-color="'+wash+'"/>' +
      '<stop offset=".62" stop-color="#192c2c"/><stop offset="1" stop-color="#0d1c1f"/></radialGradient>' +
      '<linearGradient id="robe" x2="0" y2="1"><stop stop-color="#354544"/><stop offset=".57" stop-color="#172525"/>' +
        '<stop offset="1" stop-color="#060e12"/></linearGradient>' +
      '<linearGradient id="goldDust"><stop stop-color="#d5a85c"/><stop offset=".5" stop-color="#fff1bd"/>' +
        '<stop offset="1" stop-color="#b58340"/></linearGradient>' +
      '<filter id="breath" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>' +
      '<clipPath id="schCut"><path d="M3 6L72 4 62 2 211 4 225 1 416 5 540 2 557 4 555 75 560 66 556 161 558 289 525 297 410 294 385 299 102 295 64 298 3 294 7 239 1 247 4 165 1 48Z"/></clipPath>' +
    '</defs><g clip-path="url(#schCut)"><path fill="url(#schSky)" d="M0 0H560V300H0Z"/>' +
    '<g fill="#8ca093" opacity=".14"><path d="M0 141L40 124L66 139L89 121L97 130L143 110L167 114L218 92L185 171L0 223Z"/>' +
      '<path d="M560 48L531 78L510 72L487 106L459 100L431 131L387 154L378 169L560 207Z"/></g>' +
    '<path fill="#0c191b" opacity=".62" d="M0 204L58 177L80 181L114 161L164 189L213 158L286 216L356 199L390 160L417 157L462 184L560 139V300H0Z"/>' +
    '<g fill="url(#goldDust)">' + sparkles + '</g>' +
    '<g transform="translate(280 150)" fill="none" stroke="url(#goldDust)">' +
      '<circle r="139" opacity=".46" stroke-dasharray="62 29 9 11"/>' +
      '<circle class="orbit" r="131" opacity=".66" stroke-width="5" stroke-dasharray=".9 6.7"/>' +
      '<circle r="125" opacity=".58"/><circle r="119" opacity=".36" stroke-dasharray="186 16 47 9"/>' +
      '<path d="M-102 62A121 121 0 0 1 85 -85A125 125 0 0 0 -102 62" fill="url(#goldDust)" opacity=".67" stroke="none"/>' +
      '<path stroke-width=".7" d="M-124 0L-86 -86 0 -124 86 -86 124 0 86 86 0 124 -86 86Z" opacity=".4"/>' +
      '<path d="M-155 0H155M0 -142V132M-96 -96L96 96M-96 96L96 -96" opacity=".28"/>' +
      '<g fill="#ffdf9b"><path d="M-126 -5L-121 0 -126 5 -131 0Z M126 -5L131 0 126 5 121 0Z M0 -130L5 -125 0 -120 -5 -125Z"/></g>' +
    '</g>' + schoolMeditation +
    '<g stroke="'+light+'" fill="none" stroke-linecap="round">' +
      '<path d="'+veins+'" stroke-width="1" opacity=".52"/><path d="'+veins+'" opacity=".9" stroke-width="3" stroke-dasharray=".1 16"/>' +
      '<path d="'+route+'" stroke="'+pulse+'" stroke-width="10" opacity=".85" '+selected+'/>' +
      '<path d="'+route+'" stroke-width="1.6"/><path d="'+route+'" class="meridianFlow" stroke-width="4" stroke-dasharray=".6 14"/>' +
    '</g>' + signs + '</g></svg>' + buttons +
    '<div class="schCount">' + (schoolHall.first ? '初入江湖' : rankText) + '</div></section>';
}

// Back view of Shen Yan seated in meditation, drawn on the same 560 × 300
// grid as the stars. Mirrored sleeves leave the spine visible in all three tabs.
const schoolMeditation = `
  <ellipse cx="280" cy="267" rx="155" ry="12" fill="#020b0d" opacity=".67"/>
  <path fill="#111c20" stroke="#b99762" stroke-width="1.3"
    d="M234 201Q186 213 166 224C146 235 148 251 167 259Q203 271 280 269Q357 271 393 259
    C412 251 414 235 394 224Q374 212 326 201Z"/>
  <path fill="#080f12" d="M163 242Q194 270 243 243L324 246Q369 264 398 242Q397 268 278 267Q165 271 163 242"/>
  <path fill="#d5ba83" opacity=".48"
    d="M146 257Q207 279 416 259Q353 277 146 257 M160 241Q170 231 191 229L167 239Z
    M410 242Q393 225 357 224L388 229Z M174 264L146 270 260 274Z M410 267L346 274 395 274Z"/>
  <path fill="url(#robe)" stroke="#d3b178" stroke-width="1.7" stroke-linejoin="round"
    d="M262 76L265 88L249 96Q223 101 213 112L207 111L209 118Q198 133 199 141
    L191 156L195 161L185 176L189 177Q182 193 173 197L178 200Q169 209 171 219
    L186 225L217 216L236 185L232 202L238 205L230 219L209 231L206 240L189 249
    Q240 271 280 266Q324 270 369 249L350 232L335 220L322 206L328 202L324 183L342 213
    L374 225L389 219L388 212L382 201L385 200L377 194L372 178L375 176L365 161L368 156L361 143
    Q361 127 350 118L353 111L347 113Q335 102 308 96L295 88L297 76Z"/>
  <g id="schSleeve">
    <path fill="#080e11" d="M222 129Q241 145 248 165L240 193L227 213L235 182L224 186L232 174Z
      M201 145L207 133L203 170L189 190L200 158L195 158Z M228 190L216 213L180 221L203 213Z
      M239 209Q247 222 266 228L226 222L218 234L244 229L223 246L195 249Z"/>
    <path fill="#b49e72" opacity=".72"
      d="M217 118Q220 108 252 103L226 113L241 111Z M209 137Q218 123 235 120L215 131Z
      M195 164L214 143L202 163L208 162L186 192Z M186 194L213 184L197 194Z
      M222 181L212 207L220 197Z M224 138L234 156L231 163Z
      M232 214L241 224L223 221Z M232 235L204 248L229 241Z M232 247L268 257L251 257Z"/>
    <path fill="none" stroke="#c3ac83" opacity=".58" d="M229 122Q222 137 235 162L233 175M180 204Q195 205 216 194
      M235 129Q241 151 270 164 M247 169Q251 183 266 187 M236 193Q249 207 261 208"/>
  </g>
  <use href="#schSleeve" transform="translate(560 0) scale(-1 1)"/>
  <path fill="#070d0f" d="M240 112L280 143L318 112L284 149L279 191L274 147Z
    M238 193Q260 210 280 204Q301 210 324 193L318 211L282 219L241 212Z
    M233 228L277 238L322 224L301 244L276 257L278 244L250 252L262 240Z"/>
  <path fill="#943625" stroke="#d68d55" stroke-width=".8" d="M238 207Q270 218 322 205L324 213Q289 226 236 216Z"/>
  <path fill="#ba4e33" d="M238 213Q220 233 185 232L202 238L184 242Q226 238 241 216Z"/>
  <path fill="none" stroke="#cfb77f" stroke-width="2.7" d="M247 98L281 123L312 98"/>
  <path fill="#111f20" stroke="#b59766" d="M246 99L255 85L284 100L306 86L314 100L281 118Z"/>
  <path fill="#0b1417" stroke="#c9a96a" stroke-width="1.3"
    d="M265 87L253 90L259 82L250 85L254 75L245 80L251 67L246 59L250 59
    Q249 43 266 38L268 30L280 24L292 28L297 39Q315 44 312 66L318 74L312 73
    L317 84L305 80L311 92L298 84L300 93L290 89L287 102L281 95L273 103L274 90L262 96Z"/>
  <path fill="#ab4331" stroke="#e29558" stroke-width=".7"
    d="M250 58Q274 64 311 55L311 62Q285 71 250 65L247 71L241 67Q208 42 174 62
    Q189 49 199 49Q179 50 154 60Q202 27 244 57L247 54Z"/>
  <path fill="#9d3727" d="M246 60Q226 78 185 65Q208 78 217 74L202 82Q231 79 246 65Z"/>
  <g stroke="#ab9264" stroke-width="1" opacity=".66" fill="none">
    <path d="M257 54Q269 38 285 40M262 54Q274 46 281 45M298 45L305 54M265 68L260 79
      M276 69L275 86L271 90M288 69L291 88M301 69L305 77M269 37L279 31L291 35"/>
  </g>`;
