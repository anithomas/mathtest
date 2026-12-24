// Turn lesson markup into words a voice can say: {1|2} → one half, x^{2} → x squared, H_{2}O → H 2 O.
// Fails on any symbol it does not know, so a new symbol is noticed here and not heard by a student.
const ORD = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'], 100: ['hundredth', 'hundredths'] };
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '−', '⁺': '+', 'ⁿ': 'n' }, SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9, '₋': '−', '₊': '+', 'ₙ': 'n' };
const GREEK = { π: 'pi', θ: 'theta', Δ: 'delta ', μ: 'mu', σ: 'sigma', λ: 'lambda', ω: 'omega', α: 'alpha', β: 'beta', ρ: 'rho' };
const UNITS = { cm: 'centimetres', mm: 'millimetres', km: 'kilometres', m: 'metres', kg: 'kilograms', g: 'grams', mg: 'milligrams', mL: 'millilitres', L: 'litres', min: 'minutes', h: 'hours', s: 'seconds', kJ: 'kilojoules', J: 'joules', mol: 'moles', K: 'kelvin', V: 'volts', nm: 'nanometres', N: 'newtons', Pa: 'pascals', kPa: 'kilopascals' };
const ONE = { centimetres: 'centimetre', metres: 'metre', litres: 'litre', hours: 'hour', minutes: 'minute', seconds: 'second', grams: 'gram', kilograms: 'kilogram', kilometres: 'kilometre', moles: 'mole', newtons: 'newton', nanometres: 'nanometre', millilitres: 'millilitre', millimetres: 'millimetre' };
const NAMES = { '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divide', '≤': 'less than or equal to', '≥': 'greater than or equal to', '<': 'less than', '>': 'greater than' };
const TRIG = { sin: 'sine', cos: 'cosine', tan: 'tangent', csc: 'cosecant', sec: 'secant', cot: 'cotangent' };
const FUNCS = 'sin|cos|tan|csc|sec|cot|log|ln';
const mapRun = (s, table, open) => s.replace(new RegExp(`[${Object.keys(table).join('')}]+`, 'g'), r => `${open}{${[...r].map(c => table[c]).join('')}}`);

/* {top|bottom}, innermost first; the result is wrapped in ‹ › so that later rules treat it as one thing */
function fraction(top, bottom) {
  const a = top.trim(), b = bottom.trim();
  if (/^\d+$/.test(a) && ORD[b] && +a <= 12) return `${NUM[a]} ${ORD[b][+a === 1 ? 0 : 1]}`;
  const simple = t => /^[−-]?[\w.πθ$%]+$/.test(t);
  return simple(a) && simple(b) ? `${a} over ${b}` : `${a}, ${simple(a) ? '' : 'all '}over ${b},`;
}
function power(e) {
  e = e.trim();
  if (e === '2') return ' squared'; if (e === '3') return ' cubed';
  if (/^[+−-]$/.test(e)) return e === '+' ? ' plus¸' : ' minus¸';           // Na^{+}
  if (/^\d[+−-]$/.test(e)) return ` ${e[0]} ${e[1] === '+' ? 'plus' : 'minus'}¸`; // Ca^{2+}
  return ` to the power ${e}`;
}

/* What the same symbol means in each course */
const CHEM = new Set(['SCH4U']), POLY = new Set(['MHF4U', 'MCR3U', 'MCV4U']), VECTORS = new Set(['MCV4U']);
const letters = t => (/^[a-z]{1,2}$/.test(t) ? [...t.toUpperCase()].join(' ') : t);
const FORMULA = /^(H|C|N|O|F|Cl|Br|I|S|P|Na|K|Li|Mg|Ca|Al|Si|Fe|Cu|Zn|Ag|Pb|Mn|Cr|Ni|Ar|Ne|Xe|Kr|Hg|Pt|B|Ba|Sr|Cd|Sn|Co|X)+$/, WORDS = new Set(['In', 'Is', 'If', 'I', 'As', 'So', 'On', 'No', 'Of', 'OK', 'Sn', 'Co', 'Hf']);
function chemistry(s) {
  s = s.replace(/"?[–−]([([]CH_\{2\}.*?[)\]])_\{n\}[–−]"?/g, '$1, repeated n times').replace(/\}[–−](?=C)/g, '} ');
  s = s.replace(/_\{(\d?n(?: ?[+−] ?\d)?)\}/g, ' $1 ').replace(/E_\{a\}\/RT/g, 'E_{a} over R T').replace(/rxn/g, 'reaction');
  return s.replace(/\[HA\]\/\[A/g, '[HA] over [A').replace(/E°/g, 'E naught').replace(/(\d) A\b(?! )|(\d) A(?= (is|of|for|passes|flows|runs|current))/g, (_, a, b) => `${a || b} amps`)
    .replace(/(^|[\s(])[−–](?=(NH|OH|COOH|CH|O|N|C)\b|(NH|COOH|CH|C|N)_|OH|COO)/g, '$1').replace(/([A-Z][a-z]?)[−–](?=[A-Z])/g, '$1 ')
    .replace(/\((g|l|s|aq)\)/g, (_, x) => ` ${{ g: 'gas', l: 'liquid', s: 'solid', aq: 'in solution' }[x]} `).replace(/(\d{2,}|\d\.\d+) C\b(?!_)/g, '$1 coulombs').replace(/(\d) M\/s\b/g, '$1 molar per second').replace(/(\d) M\b/g, '$1 molar').replace(/(\d?[spdf])\^\{(\d+)\}/g, '$1 $2 ').replace(/\}[–−](?=C)/g, '} ').replace(/\}\/(?=H)/g, '} and ').replace(/(\^\{\d?[+−]\})\/(?=[A-Z])/g, '$1 to ')
    .replace(/\[([A-Z][^[\]]*)\]/g, ' the concentration of $1 ').replace(/([A-Z])_\{([a-z]{1,2}|cell)\}/g, (_, a, b) => `${a} ${letters(b)} `).replace(/naught_\{(\w+)\}/g, 'naught $1')
    .replace(/(n ?= ?\d|\d|=) ?→ ?(?=\d)/g, '$1 to ').replace(/ ?→ ?/g, ' gives ').replace(/(\d)(?=[A-Z][a-z]?)/g, '$1 ');
}

/* Chemistry shorthand that would be read wrongly by the general rules */
function chemistryFirst(s) {
  s = s.replace(/(^|[\s("“])[-−](?=(ol|al|yl|oic|oate|amine|amide|ane|ene)\b)/g, '$1').replace(/(^|[\s("“])[-−]one\b/g, '$1own').replace(/ -e ending/g, ' final letter E'); // name endings: "-ol"
  s = s.replace(/\bC=C\b(?!_)/g, 'carbon to carbon double bond').replace(/\bC=O\b/g, 'C double bond O').replace(/\[HA\]_\{0\}/g, ' the initial concentration of H A').replace(/K_\{a\} ?(?=\[| the initial)/g, 'K_{a} times ').replace(/\(Cl\)−(?= )/g, '(Cl)').replace(/(^|\s)[−-](?=[ey]ne\b)/g, '$1').replace(/mol\/L × L = mol\b/g, 'moles per litre times litres equals moles').replace(/\b([Aa]n?) ([\d.]+) mol\/L/g, '$1 $2 mole per litre');
  s = s.replace(/J\/\(g ?· ?°C\)/g, 'joules per gram degree Celsius').replace(/mol\/\(L ?· ?s\)/g, 'moles per litre per second').replace(/(^|[^\d.}] ?)kJ\/mol/g, '$1kilojoules per mole').replace(/\bmol\/L(?=[),])/g, m => (/\d ?mol\/L/.test(s) ? m : 'moles per litre'));
  s = s.replace(/mol e\^\{−\}/g, 'mol of electrons').replace(/(\d) mol of (electrons)/g, (_, n) => `${n} ${n === '1' ? 'mole' : 'moles'} of electrons`).replace(/\bper mol (?=[A-Z])/g, 'per mole of ').replace(/\bn\(e\^\{−\}\)/g, 'n of electrons').replace(/\bn\(([A-Z][a-z]?)\)/g, 'n of $1');
  s = s.replace(/E_\{a\((forward|reverse)\)\}/g, 'E_{a} $1').replace(/ΔH_\{f\}°/g, 'ΔH_{f}').replace(/Σ\((bonds \w+), [+−]\)/g, 'the sum of $1').replace(/M\^\{−2\}s\^\{−1\}/g, 'per molar squared per second').replace(/ ?s\^\{−1\}/g, ' per second');
  s = s.replace(/−\[(CH_\{2\}−CH\(Cl\))\]_\{n\}−/g, '$1, repeated n times').replace(/\[(Xe|Kr|Ar|Ne)\]/g, (_, x) => `${{ Xe: 'xenon', Kr: 'krypton', Ar: 'argon', Ne: 'neon' }[x]} core`).replace(/\[(?=[^[\]]*→)([^[\]]*)\]/g, '($1)').replace(/(\](?:\^\{[^{}]*\})?|\bk) ?\[/g, '$1 times [').replace(/−log ?\[/g, '−log of [').replace(/ \+ ?log ?\(?\{/g, m => m.replace('log', 'log of '));
  s = s.replace(/(^|[\s(])−(?=(?:C\(|C_|CHO|CH|ene\b|yne\b))/g, '$1').replace(/(^|[\s(])=(?=C)/g, '$1double bond ').replace(/([}A-Z])=(?=[A-Z])/g, '$1 double bond ').replace(/d_?\(?\{?\(?z\^\{2\}\)?\}?/g, 'd z squared').replace(/\(n − 1\)d\b/g, 'n minus 1 d').replace(/…(?=\d)/g, '');
  return s.replace(/\(≥ (E_\{a\})\)/g, 'of at least $1').replace(/energy ≥/g, 'energy of at least').replace(/\band\/or\b/g, 'or').replace(/acid:base/g, 'acid to base').replace(/\bNaA\b/g, 'N A A').replace(/\bHA\b/g, 'H A').replace(/= MV\b/g, '= M V').replace(/\bIt(?= ?[=|])|(?<=Q = )It\b/g, 'I t').replace(/°(?= bond)/g, ' degree');
}

/* Limits, derivatives and vectors: said the way a teacher says them, before the general rules run */
function calculus(s) {
  s = s.replace(/→ ([a-z\d]+)\^\{−\}/g, '→ $1 from the left').replace(/→ ([a-z\d]+)\^\{\+\}/g, '→ $1 from the right').replace(/lim_\{[^{}]*\}(?= until)/g, 'the limit').replace(/ → (?=[\da-z]\b)/g, ' goes to ');
  s = s.replace(/(\d)?\( \)/g, (_, n) => `${n ? `${n} times ` : ''}the inside`).replace(/\(((?:[^()]|\([^()]*\))*)\)′ =/g, 'the derivative of $1 =').replace(/\b([sa])(′{0,2})\((1 \+ h|\d[\d.]*)\)/g, '$1$2 of ($3)');
  s = s.replace(/(′?\([a-z]\))\((?=x)/g, '$1 times (').replace(/([ex)]\^\{[^{}]*\})([([])/g, '$1 times $2').replace(/√(\d+) (?=[A-Z]\b)/g, '√$1 times ');
  s = s.replace(/\|([A-Z]{2}(?: × \w+)?|\([^()|]*,[^()|]*\))\|/g, ' the magnitude of $1 ').replace(/(\([^()]*,[^()]*\)|\b[nm]_\{\d\}|\([a-z] · [a-z]\)) × (?=\([^()]*,|[nm]_|[a-z]\b)/g, '$1 cross ');
  return s.replace(/((?<![\w ][a-z])\b[a-wA-Z]|\)|_\{\d\}) · (?=\(|[a-zA-Z]\b(?![′(]))/g, '$1 dot ');
}

/* The letter A as a name (a variable, a tower, an event). The voice reads a bare "a" as the "uh" of "a dog", so a name
   is spelled "eigh", which it always says as the letter. The words around it decide which one it is. */
const NAME_AFTER = 'equals|plus(?! sign)|minus(?! sign)|and|times|is|to|of|squared|cubed|prime|into|dot|hours|from|stretches|has|are|or|over|by|when|but|as|with|does|in|on|if|for|only|changes|also|flips|shrinks|itself|approaches|always|everywhere|happened|happening|before|out|makes|pays|sets|exists|decreases|still|raised|sub|double prime|log base|first\\.|cross(?! product)|given(?= [a-zA-Z]\\b)|greater than|0(?! in the|[.\\d])|\\d(?=,? (?:equals|and|times|all)\\b)|(?![pdsf] (?:value|orbital|subshell|electron)|N H 2|C O O H|C L, two)[a-zA-Z](?![-\\w’])';
const NAME_BEFORE = '[Tt]ower|[Ss]ine|[Cc]osine|[Tt]angent|naught';
export const nameA = s => s.replace(new RegExp(`(?<![-’\\w])([aA])(?= (?:${NAME_AFTER})(?![-\\w]))`, 'g'), 'eigh').replace(new RegExp(`\\b(${NAME_BEFORE}) ([aA])(?= )`, 'g'), '$1 eigh').replace(/\b(?<![Pp]art )(?<![-’])[aA](?=[.,:;?]|$)/g, 'eigh');

/* Words the voice says wrongly, with the right sound in the International Phonetic Alphabet (films/studio/tts.py reads it). */
const SOUND = {
  IUPAC: 'ˈaɪjuːpˌæk', VSEPR: 'vˈɛspɚ', ICE: 'ˈaɪs', amine: 'ɐmˈiːn', amines: 'ɐmˈiːnz', diamine: 'dˈaɪɐmˌiːn', amide: 'ˈæmaɪd', amides: 'ˈæmaɪdz',
  'tert-butyl': 'tˈɜːtbjˈuːɾəl', alkyl: 'ˈælkəl', phenyl: 'fˈɛnəl', phenylheptane: 'fˌɛnəlhˈɛpteɪn', carbonyl: 'kˈɑːɹbənˌɪl', 'carbonyl’s': 'kˈɑːɹbənˌɪlz',
  propanal: 'pɹˈoʊpənˌæl', methylpropanal: 'mˌɛθəlpɹˈoʊpənˌæl', butanal: 'bjˈuːtənˌæl', ethanoate: 'ɛθˈænoʊˌeɪt', oate: 'ˈoʊˌeɪt', oic: 'ˈoʊɪk', diol: 'dˈaɪˌɑːl', propene: 'pɹˈoʊpiːn',
  methoxyethane: 'mɛθˈɑːksiˌɛθeɪn', fluoromethane: 'flˌʊɹoʊmˈɛθeɪn', 'fluoromethane’s': 'flˌʊɹoʊmˈɛθeɪnz', 'Chatelier’s': 'ʃɑːtˈɛljeɪz', Broglie: 'bɹˈɔɪ', Arrhenius: 'ɚɹˈiːniəs',
  Pauli: 'pˈaʊli', Aufbau: 'ˈaʊfbaʊ', Hasselbalch: 'hˈæsəlbˌɑːk', covalent: 'koʊvˈeɪlənt', electronegativity: 'ᵻlˌɛktɹoʊnˌɛɡətˈɪvᵻɾi', exothermic: 'ˌɛksoʊθˈɜːmɪk',
  'n-th': 'ˈɛnθ', nth: 'ˈɛnθ', 'm-th': 'ˈɛmθ', PINs: 'pˈɪnz', IEPs: 'ˌaɪˌiːpˈiːz', As: 'ˈeɪz', Ns: 'ˈɛnz',
};
const LETTERS = { AAS: 'eigh eigh S', ASA: 'eigh S eigh', SAS: 'S eigh S', AF: 'eigh F', UDL: 'U D L', dy: 'd y', dx: 'd x', ns: 'n s', ku: 'k u', kv: 'k v', Ax: 'eigh x', Cz: 'C z' };
const SOUNDS = new RegExp(`(?:(?<=\\w)-|(?<![-\\w’⟨]))(${Object.keys(SOUND).sort((a, b) => b.length - a.length).join('|')})(?![\\w’])`, 'gi');
export const pronounce = s => s.replace(/\b(\d) As\b/g, '$1 As⟨ˈeɪz⟩').replace(/(\d)-one\b/g, '$1 one⟨ˈoʊn⟩')
  .replace(new RegExp(`\\b(${Object.keys(LETTERS).join('|')})\\b`, 'g'), w => LETTERS[w]).replace(/ sub eq\b/g, ' at equilibrium').replace(/\bAe(?= to the)/g, 'eigh e').replace(/\bplus By plus\b/g, 'plus B y plus')
  .replace(SOUNDS, (all, w) => { const own = SOUND[w] ?? SOUND[w.toLowerCase()] ?? SOUND[w[0].toUpperCase() + w.slice(1)]; return own && (!/^(as|ns|ice)$/i.test(w) || SOUND[w] && w !== 'As') ? `${all === w ? '' : ' '}${w}⟨${own}⟩` : all; });

export const speak = (source, course = '') => pronounce(nameA(spoken(source, course)));

function spoken(source, course) {
  let s = source.replace(/<\/?[a-z][a-z0-9]*(?: [^<>]*)?>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, 'and');
  s = mapRun(mapRun(s, SUP, '^'), SUB, '_').replace(/[’']/g, '’').replace(/[“”"]/g, '').replace(/[∎✓✔]/g, '');
  s = s.replace(/^\(([a-d])\) /, 'Part $1: ').replace(/([.;?]) \(([a-d])\) /g, '$1 Part $2: ').replace(/\b(sigma|pi|theta|mu|delta) \([σπθμΔ]\)/g, '$1').replace(/(\d) (\d{3})(?!\d)/g, '$1$2');
  s = s.replace(/″/g, '′′');
  s = s.replace(/\b([NS])(\d+(?:\.\d+)?)°([EW])\b/g, (_, a, n, b) => `${{ N: 'north', S: 'south' }[a]} ${n} degrees ${{ E: 'east', W: 'west' }[b]}`);
  s = s.replace(/\be\.g\.,?/g, 'for example').replace(/\bi\.e\.,?/g, 'that is').replace(/\btwo hundredths grids\b/g, 'two grids of one hundred squares');
  if (CHEM.has(course)) s = chemistryFirst(s);
  if (VECTORS.has(course)) s = calculus(s);
  s = s.replace(/lim_\{(\w) ?→ ?([^{}]*)\}/g, (_, x, a) => `the limit, as ${x} goes to ${a}, of `).replace(/→ ±∞/g, 'goes to plus or minus infinity').replace(/\bQ([1-4])\b/g, POLY.has(course) ? 'quadrant $1' : 'Q $1');
  if (CHEM.has(course)) s = s.replace(/(^|[\s(])[−–](?=(OH|NH|CO|CH))/g, '$1');
  s = s.replace(/([\dx)])\^\{(\d|n)\}\(/g, '$1^{$2} times (');
  s = s.replace(new RegExp(`\\b([fgh${POLY.has(course) ? 'svaPQRCVSATN' : ''}])(′{0,2}|″)\\(−(\\d[\\d.]*|[a-z])\\)`, 'g'), '$1$2 of negative $3 ');
  s = s.replace(/_\{n\}C_\{r\}/g, 'n C r').replace(/of …/g, 'of something').replace(/log\[/g, 'log of [').replace(/\)\((?=−|[\d.]+\))/g, ') times (').replace(/\)(?=[a-z]\b(?!\())/g, ') times ').replace(/(\d)(?=(sin|cos|tan|sec|csc|cot|ln|log)\b)/g, '$1 ');
  s = s.replace(/([Ii]nterval:? )?\[(−?[\d.a-z]+), (−?[\d.a-z]+)\]/g, (_, w, a, b) => `${w ? 'interval' : 'the interval'} from ${a} to ${b}`).replace(/(\(|\b(?:in|In|about|since|by|from|until|year) )(1[6-9]|20)(\d\d)\b(?! ?[a-zA-Z(]*\d)/g, '$1$2 $3'); // 1897 is a year
  s = s.replace(/\^\{n\}√/g, 'the n-th root of ').replace(/\^\{3\}√/g, 'the cube root of ').replace(/\^\{(\d)\}√/g, 'the $1th root of ');
  s = s.replace(/\(([fg])∘([fg])\)\(([^()]*)\)/g, '$1 of $2 of $3').replace(/\(([fg]) ([+−]) ([fg])\)\(x\)/g, '($1 $2 $3) of x').replace(/A_\{0\} ?(?=[\d(])/g, 'A_{0} times ').replace(/\)(?=[A-Z]\(|cos|sin|tan)/g, ') times ');
  s = s.replace(/\bh\((?=\{1\|tan)/g, 'h times (').replace(/\ba([fg])\(/g, 'A $1(').replace(/(\d)([fgh])\(/g, '$1 $2(').replace(/\b([fgh])\((?=[^()]*\()/g, '$1 of (').replace(/(\{[^{}]*\|[^{}]*\})\(/g, '$1 times (');
  if (!CHEM.has(course)) s = s.replace(/([\dA-Z])\[/g, '$1 times [');
  s = s.replace(/([a-z]{3,})\(s\)/g, '$1s').replace(/ \(Σ\)/g, '').replace(/Σ notation/g, 'Sigma notation').replace(/\bay\b/g, 'A y').replace(/\bab\b/g, 'A b');
  s = s.replace(/\/min\b/g, ' per minute').replace(/_\{1\/2\}/g, ' one half ');
  s = s.replace(/(?<![\d/])(\d{1,2})\/(\d{1,2})(?![\d/])/g, (m, a, b) => (+a < +b || b === '2' ? `{${a}|${b}}` : m)); // x^{2/3}: two thirds
  // signs talked about as actions, and a minus in front of a number: "negative 4"
  s = s.replace(/× and ÷/g, 'multiply and divide').replace(/\+ and −/g, 'add and subtract').replace(/÷ to ×/g, 'divide to multiply').replace(/Undo −/g, 'Undo minus ').replace(/\((\d),(\d)\)/g, '$1 and $2').replace(/\) → (?=\(|−|$)/g, ') goes to ');
  s = s.replace(/(\d|\b[a-z])\((?=−[\d.a-z]+\)(?!\^))/g, '$1 times (').replace(/\(−(\d[\d.]*|[a-z])\)(?! ?all|\^)/g, ' negative $1 ').replace(/(^|[\s({|=,[<>≤≥≈])−(?=[\w({|√$πθ∞]|\.\d)/g, '$1negative ');
  s = s.replace(/\b1 CAD\b/g, '1 Canadian dollar').replace(/\bCAD\b/g, 'Canadian dollars').replace(/\bUSD\b/g, 'US dollars');
  s = s.replace(/(\S) : (?=\S)/g, '$1 to ').replace(/(\d):(?=\d)/g, '$1 to ').replace(/([\d\w])?\((\w[\w.]*)\)\^\{/g, (_, p, x) => `${p ? `${p} times ` : ''}${x}^{`).replace(/\)\^\{/g, ') all^{').replace(/\)(?=\d)/g, ') times ').replace(/\/(year|month|week|day|person|hour|km|item|kg|m)\b(?=[^/]|$)/g, (m, u, i, all) => (/[\d%.}]$/.test(all.slice(0, i)) ? ` per ${ONE[UNITS[u]] || u}` : m));
  s = s.replace(/J · s|J·s/g, 'joule seconds');
  if (CHEM.has(course)) s = chemistry(s);
  if (course === 'MDM4U') s = s.replace(/\bn\(([A-Z])\)/g, 'n of $1').replace(/value E\(X\)/g, 'value of X').replace(/\)!/g, ') all factorial').replace(/× … ×/g, 'and so on, times').replace(/\bx P\(/g, 'x times P(').replace(/\bP\(([^(),]+), ([^(),]+)\)/g, 'the number of ways to arrange $2 out of $1').replace(/\bE\(X\)/g, 'the expected value of X').replace(/([a-z\d)])!/g, '$1 factorial');
  if (POLY.has(course)) s = s.replace(/\b([asvhrp])(′{0,2})\(([tx])\)/g, '$1$2 of $3').replace(/\b([svh])(′{0,2})\(([\d.]+)\)/g, '$1$2 of $3');
  s = s.replace(/\bP\((X is (?:between|from)[^()]*)\)/g, 'the probability that $1').replace(/\bP\(([A-Z]) = ([^()]*)\)/g, 'the probability that $1 is $2').replace(/\bP\(([A-Z] [<>≤≥][^()]*)\)/g, 'the probability that $1');
  if (VECTORS.has(course)) s = s.replace(/\|\|/g, '| times |').replace(/\|([a-zA-Z])\|/g, ' the magnitude of $1 ').replace(/\|([a-z] [×+−] [a-z])\|/g, ' the magnitude of $1, ').replace(/\b([a-z]|[A-Z]{2}) × ([a-z]|[A-Z]{2})\b(?!\()/g, '$1 cross $2');
  if (VECTORS.has(course)) s = s.replace(/\b([A-Z])\(([^()]*,[^()]*)\)/g, '$1, $2');
  if (POLY.has(course)) s = s.replace(/\b([A-Z])\((?=1 [+−±])/g, '$1 times (').replace(/\b([A-Z])(′{0,2})\((?!1 [+−±])([^()]*)\)/g, '$1$2 of $3').replace(/\^\{([a-z])([a-z])\}/g, '^{$1 $2}');
  s = s.replace(/\bC\(([^(),]+), ([^(),]+)\)/g, '$1 choose $2').replace(/\(\{([fg])\|([fg])\}\)\(x\)/g, '$1 over $2, of x');
  s = s.replace(/(^|[\s(,])((?:negative )?(?:\{[^{}]*\}|[−\d.]+|[a-z])) (<|≤) ([a-zA-Zθ]|\|[a-z]\|) (<|≤) (\{[^{}]*\}|[−\d.πa-z]+)/g, (_, p, a, x, v, y, b) => `${p}${v} is ${x + y === '≤≤' ? `from ${a} to` : `between ${a} and`} ${b}`);
  s = s.replace(/(\d)√(?:(\d+)|\((\d+)\))/g, (_, n, a, b) => `${n} root ${a || b}`).replace(/([\d\w)}])√/g, '$1 times √').replace(/√ times/g, '√');
  s = s.replace(/(^|[^\w.])(\d*)(?!cm|mm|km)([a-z])([a-z])(?=\^)/g, '$1$2 $3 $4');
  s = s.replace(/(^|[^\d.\w}] ?)(cm|mm|km|m)\^\{([23])\}/g, (_, p, u, e) => `${p}${e === '2' ? 'square' : 'cubic'} ${UNITS[u]}`).replace(/\((cm|mm|km|m|g|L)\)/g, (_, u) => `(${UNITS[u]})`);
  s = s.replace(/½/g, '{1|2}').replace(/¼/g, '{1|4}').replace(/¾/g, '{3|4}');
  s = s.replace(/\} ?- ?(?=[a-z])/g, '} ').replace(/\b(an?) \$(\d+) (?=[a-z])/gi, '$1 $2 dollar ').replace(/(^| )([+−×÷≤≥<>])(?=[,.;]|$| (or|and|becomes)\b)/g, (_, p, c) => p + NAMES[c]);
  s = s.replace(/N\/S\/E\/W/g, 'north, south, east and west').replace(/C=C/g, 'carbon to carbon double bond').replace(/C≡C/g, 'carbon to carbon triple bond').replace(/(bond) (double|triple) bond/g, '$1').replace(/C=O/g, 'C double bond O');
  s = s.replace(/x̄/g, 'x bar').replace(/ȳ|ȳ/g, 'y bar').replace(/p̂/g, 'p hat').replace(/ŷ|ŷ/g, 'y hat').replace(/ ~ /g, ' follows ').replace(/([fg])∘([fg])/g, '$1 of $2').replace(/≫ ?/g, ' much greater than ').replace(/≪ ?/g, ' much less than ').replace(/∓/g, ' minus or plus ').replace(/∪/g, ' or ').replace(/△/g, 'triangle ');
  s = s.replace(/P\(([^()|]*) \| ([^()|]*)\)/g, 'the probability of $1 given $2').replace(/([a-zA-Z\d}])[–−](?=[A-Z][a-zé])/g, '$1 ').replace(/([a-z])–(?=[a-z])/g, '$1 ').replace(/\b(C\d?|O)[–−](?=[CHO])/g, '$1, ').replace(/(\d)([+−])\/(\d)([+−])/g, (_, a, b, c, d) => `${a} ${NAMES[b]}, ${c} ${NAMES[d]}`);
  // units: 5 cm, 9 g/cm^{2}, 60 km/h
  const U = Object.keys(UNITS).sort((a, b) => b.length - a.length).join('|');
  const unit = (n, u) => (n === '1' && ONE[UNITS[u]]) || UNITS[u];
  s = s.replace(new RegExp(`(\\d|\\}) ?(${U})\\/(${U})(?![\\w^])`, 'g'), (_, n, a, b) => `${n} ${UNITS[a]} per ${ONE[UNITS[b]] || UNITS[b]}`);
  s = s.replace(new RegExp(`(^|[^\\d.,])?(\\d(?:[\\d.,]*\\d)?|\\}) (${U})(\\^\\{([23])\\})?(?![\\w({^’])`, 'g'), (_, p = '', n, u, __, e) => `${p}${n} ${e ? (e === '2' ? 'square ' : 'cubic ') : ''}${unit(n, u)}`);
  s = s.replace(new RegExp(`(^|[^\\d])(\\{\\d+\\|\\d+\\}) (${Object.values(UNITS).join('|')})\\b`, 'g'), (_, p, f, u) => `${p}${f} of ${u === 'hours' ? 'an' : 'a'} ${ONE[u] || u}`);
  s = s.replace(/\b(cm|mm|km|kg|mg|mL|kJ|nm|kPa)\b(?!\^|\{)/g, u => UNITS[u]).replace(/(kilometres|centimetres|kilograms|millilitres|litres|metres) to (m|g|L)\b/g, (_, a, b) => `${a} to ${UNITS[b]}`).replace(/\b(m|g|L) to (?=[a-z]+(metres|grams|litres))/g, (_, a) => `${UNITS[a]} to `);
  s = s.replace(/\$ ?(\d(?:[\d,]*\d)?(?:\.\d+)?)( million| billion)?/g, (_, n, m = '') => {
    const [d, c] = n.replace(/,/g, '').split('.'); return m ? `${n}${m} dollars` : c ? (+d ? `${d} ${+d === 1 ? 'dollar' : 'dollars'} and ${+c} ${+c === 1 ? 'cent' : 'cents'}` : `${+c} cents`) : `${d} ${+d === 1 ? 'dollar' : 'dollars'}`; });
  s = s.replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/(\d) (\d{3})(?!\d)/g, '$1$2');
  s = s.replace(/log_\{([^{}]*)\}/g, 'log base $1 of ').replace(/log base (\S+) of +\(/g, 'log base $1 of (');
  s = s.replace(new RegExp(`\\b(${FUNCS}|f|g|h)\\^\\{(?:[−-]|negative )1\\}`, 'g'), '$1 inverse ');
  s = s.replace(/_\{([^{}|]*)\}/g, (_, x) => (/^\d+$/.test(x) ? ` ${x} ` : ` sub ${x} `));
  for (let last = ''; last !== s;) { // innermost braces first
    last = s;
    s = s.replace(/\^\{([^{}|]*)\}/g, (_, e) => power(e) + ' ');
    s = s.replace(/(\d)?\{([^{}|]*)\|([^{}|]*)\}/g, (_, n, a, b) => (n && /^\d+$/.test(a) && /^\d+$/.test(b) ? `${n} and ` : n ? `${n} times ` : '') + fraction(a, b) + ' ');
  }
  for (let i; (i = s.indexOf('√(')) >= 0;) { // brackets inside brackets: find the one that closes the root
    let depth = 0, j = i + 1;
    do { depth += s[j] === '(' ? 1 : s[j] === ')' ? -1 : 0; j++; } while (depth && j < s.length);
    s = `${s.slice(0, i)} the square root of ${s.slice(i + 2, j - 1)},${s.slice(j)}`;
  }
  s = s.replace(/√ ?(\d[\d.]*|\w)/g, ' the square root of $1 ');
  s = s.replace(/\|([^|]{1,24})\|/g, ' the absolute value of $1 ');
  s = s.replace(/°C/g, ' degrees Celsius').replace(/°/g, ' degrees').replace(/%/g, ' percent').replace(/′′/g, ' double prime ').replace(/″/g, ' double prime ').replace(/′/g, ' prime ');
  if (!POLY.has(course)) s = s.replace(/\bP\(([^()]*)\)/g, 'the probability of $1');
  s = s.replace(new RegExp(`\\b(${FUNCS})\\(`, 'g'), '$1 of (').replace(/\b([fgh])((?: prime| double prime| inverse)?) *\((?<=[fgh]\(|[ei] *\()([^()]*)\)/g, '$1$2 of $3 ').replace(/inverse +\(/g, 'inverse of (');
  s = s.replace(/\)\s*\(/g, ', times ').replace(/(\d|\b\d*[a-z]{1,2})\((?=[^()]*\))/g, (m, a, i, all) => (/\d/.test(a) || a.length === 1 ? `${a} times (` : m));
  s = s.replace(/times \(([−\w.]+)\)/g, 'times $1').replace(/([a-zθ]) → (?=[−\d])/g, '$1 goes to ');
  s = s.replace(/x → [−-]∞/g, 'x goes to minus infinity').replace(/→ (?=negative ∞)/g, 'goes to ').replace(/→ \+∞/g, 'goes to positive infinity').replace(/→ ([−-]?)∞/g, (_, m) => `goes to ${m ? 'minus ' : ''}infinity`).replace(/∞/g, ' infinity ').replace(/ ?→ ?/g, ', then ').replace(/⇌/g, ' is in equilibrium with ');
  s = s.replace(/≈/g, ' is about ').replace(/≤/g, ' is less than or equal to ').replace(/≥/g, ' is greater than or equal to ').replace(/≠/g, ' is not equal to ').replace(/ < /g, ' is less than ').replace(/ > /g, ' is greater than ');
  s = s.replace(/ = /g, ' equals ').replace(/^= /, 'That equals ').replace(/=/g, ' equals ');
  s = s.replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/±/g, ' plus or minus ').replace(/ \+ /g, ' plus ').replace(/\+/g, ' plus ').replace(/[−]/g, ' minus ').replace(/(^|[\s(])-(?=[\d\w])/g, '$1 minus ').replace(/ - /g, ' minus ').replace(/ ?[–—] /g, ', ').replace(/(\d)–(\d)/g, '$1 to $2');
  s = s.replace(/Σ/g, ' the sum of ').replace(/∠/g, ' angle ').replace(/!(?=[\s.,)]|$)(?<=\b[\dnkr]!)/g, ' factorial').replace(/·/g, ' times ').replace(/…|⋯/g, ', and so on');
  s = s.replace(/[πθΔμσλωαβρ]/g, c => ` ${GREEK[c]} `);
  s = s.replace(/(\d)([a-zA-Z])\b/g, '$1 $2').replace(/ (\w)\/(\w)\b/g, ' $1 over $2').replace(/(\d+)\/(\d+)/g, (_, a, b) => fraction(a, b)).replace(/\) ?\/ ?\(/g, ', all over ').replace(/([\w)]) ?\/ ?([\w(])/g, (_, a, b) => (/[)\d(]/.test(a + b) ? `${a} over ${b}` : `${a} or ${b}`));
  // comparisons as clauses: "must be ≥ 0", "needs x ≥ 0", "with x ≠ 1"
  s = s.replace(/\b(be|is|are|being) +is (?=(less|greater|not equal|about))/g, '$1 ').replace(/\b(needs|need|requires|want|makes)(?: +(\S+))? +is (?=(less|greater|not equal))/g, (_, v, x) => `${v} ${x || 'it'} to be `).replace(/\b([Ww]ith|[Ff]or) +(the absolute value of \w|\w) +is (?=(less|greater))/g, '$1 $2 ').replace(/\b(with|for|and) (\w) +is (?=not equal)/g, '$1 $2 ');
  // a = b = c: "a equals b, which equals c"
  s = s.split(/((?: \((?=\w+ (?:equals|is) ))|(?:[.,](?!\d)|[;:?!])| (?:and|at|for|with|where|or|so|instead of|such as|allows|breaks|from|when|gives|near|because|then|but|if|let|that|of A|is(?! about| less| greater| not)) | to (?=[a-z] equals))/).map(part => { let seen = 0; return part.replace(/ (equals|is about|is less than|is greater than)(?= |$)/g, m => ((/equals|about/.test(m) ? seen++ : seen) ? `, which${m}` : m)); }).join('');
  // the letter a, next to maths, must be said as a letter and not as the word "a"
  s = s.replace(/\ba(?= +(equals|squared|cubed|plus|minus|times|divided|choose|is (not|less|greater|about)|over|and b|to the power)\b)|\ba(?=,)/g, 'A').replace(/\b(equals|plus|minus|times|over|of|by|to|and) a(?=\s*([.,;)]|$|equals|plus|minus|times|over))/g, '$1 A').replace(/(\d) a\b/g, '$1 A');
  // brackets are a short pause, but not straight after "equals", "times" and so on
  s = s.replace(/[()[\]]/g, ' ⟂ ').replace(/\s+/g, ' ').replace(/(?:⟂ ?)+/g, '⟂ ').replace(/\b(of|times|equals|plus|minus|negative|over|by|and|or|is|the|to|part) ⟂/g, '$1').replace(/ ?⟂ (?=[.,:;?!¸]|$)/g, '').replace(/([.,:;?!¸]) ⟂/g, '$1').replace(/^⟂ /, '').replace(/ ?⟂/g, ',').replace(/;/g, ',').replace(/\s+/g, ' ').replace(/(, ?)+(?=[.:?!,])/g, '').replace(/ ([.,:?!])/g, '$1').replace(/,(?: ?,)+/g, ',').replace(/^[, ]+/, '').replace(/([:.?!]),/g, '$1').replace(/, all (squared|cubed|to the)/g, ', all $1').trim();
  s = s.replace(/\b(sin|cos|tan|csc|sec|cot)\b/g, (_, f) => TRIG[f]).replace(/\bln (?=\d|[a-zA-Z]\b|\d[a-z]\b)/g, 'natural log of ').replace(/\bln\b/g, 'natural log').replace(/minus minus/g, 'minus negative').replace(/plus and so on/g, 'and so on').replace(/\bin part, ([a-d])\b/g, 'in part $1')
    .replace(/(\d)([abxy])([bhxy])\b/g, '$1 $2 $3').replace(/\b4ac\b/g, '4 A C').replace(/\bax\b/g, 'A x').replace(/\b(np|npq|pq|nq|kx|kt|xy|kA|hf|hc|mc|bx|fg|gf|pK)\b/g, w => [...w].join(' '))
    .replace(/(?<![\d.])\d{4,}(?![\d]*\.?\d*[a-z])/g, n => n.replace(/\B(?=(\d{3})+$)/g, ',')); // 1,325 and not the year thirteen twenty-five
  s = s.replace(/ ?¸ ?(?=[.,:?!]|$)/g, '').replace(/ ?¸ ?/g, ', '); // the pause after an ion's charge
  s = s.replace(/\bdB\b/g, 'decibels').replace(/\bHz\b/g, 'hertz');
  if (CHEM.has(course)) s = s.replace(/\b(a (?:higher|smaller|lower)|higher|smaller|lower|initial|’s) the concentration/g, '$1 concentration').replace(/(’s) the concentration/g, '$1 concentration');
  if (VECTORS.has(course)) s = s.replace(/\b(AB|AC|BC|PQ|PR|QR)\b/g, w => [...w].join(' '));
  if (CHEM.has(course)) s = s.replace(/\b[A-Z][A-Za-z]*\b(?!\p{L})/gu, w => (w.length > 1 && !WORDS.has(w) && FORMULA.test(w) ? [...w.toUpperCase()].join(' ') : w)); // NaOH: N A O H
  // "a 10 metre ladder", "the 800 gram bag", but "a length of 10 metres"
  const many = Object.keys(ONE).join('|');
  s = s.replace(new RegExp(`\\b([Aa]n?|[Tt]he) ([\\d.,]+) (${many})((?: by [\\d.]+ (?:${many}))*)(?= (?!is\\b|are\\b|of\\b|and\\b|in\\b|per\\b|to\\b|at\\b|by\\b|for\\b|equals\\b)[a-z])`, 'g'), (_, a, n, u, rest) => `${a} ${n} ${ONE[u]}${rest.replace(new RegExp(many, 'g'), x => ONE[x])}`)
    .replace(new RegExp(`(${many}) (?=(cups?|bags?|bottles?|volume|sample|samples|ladder|square)\\b)`, 'g'), (_, u) => `${ONE[u]} `).replace(/\b([Uu]se \w+) is about/g, '$1 as about');
  s = s.replace(new RegExp(`(^|[^\\d.,])1 (square|cubic) (${many})\\b`, 'g'), (_, p, k, u) => `${p}1 ${k} ${ONE[u]}`);
  if (/[ŷȳ\u0300-\u036f]/.test(s.normalize('NFD').replace(/[eéèçaou][\u0300-\u036f]/gi, ''))) throw new Error(`cannot say an accented letter in: ${source.slice(0, 160)}`);
  s = s.replace(/\b(on|for|in|outside) (\w) is (from|between)/g, '$1 $2 $3').replace(/\bbe not equal\b/g, 'not be equal');
  s = s.replace(/(^|[.:] )the derivative/g, '$1The derivative').replace(/, (dot|cross), /g, ' $1 ').replace(/\b(dot|cross), /g, '$1 ');
  s = s.replace(/^is (?=less|greater)/, 'The expression is ').replace(/\b([Ll]et \w+(?: of \w)?) equals\b/g, '$1 equal');
  s = s.replace(/\b([Ll]et \w+) goes to\b/g, '$1 go to');
  const odd = s.match(/[^\p{Script=Latin}\d\s.,:?!’\-]/gu);
  if (odd) throw new Error(`cannot say ${[...new Set(odd)].join(' ')} in: ${source.slice(0, 160)}`);
  return s;
}
