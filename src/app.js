(function () {
'use strict';
var P = PRODUCTS, R = RECIPES, W = WEEKS;
var DAYN = ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];
var DSH = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
var DGEN = ['воскресенья','понедельника','вторника','среды','четверга','пятницы','субботы'];
var MON = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
var KINDS = [['all','Все'],['bf','Завтраки'],['quick','Быстрый обед'],['soup','Супы'],['main','Вторые'],['fish','Рыба'],['salad','Салаты']];
var TABS = [
  ['today','Сегодня','<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'],
  ['week','Неделя','<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
  ['shop','Покупки','<path d="M5 8h14l-1.3 11.2a2 2 0 0 1-2 1.8H8.3a2 2 0 0 1-2-1.8L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'],
  ['recipes','Рецепты','<path d="M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-5Z"/><path d="M2 11h20M9 7c0-1.5 1-1.5 1-3M14 7c0-1.5 1-1.5 1-3"/>'],
  ['why','Почему','<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20M8 8h8M8 12h6"/>']
];

/* ── память браузера: отметки и выбор кухни; страница работает и без неё ── */
var store = {
  get: function (k, d) { try { var v = localStorage.getItem('ns_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('ns_' + k, JSON.stringify(v)); } catch (e) {} }
};
var shift = +store.get('shift', 0) || 0;

/* ── даты ── */
function mod(a, n) { return ((a % n) + n) % n; }
function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function startDate() { return new Date(START[0], START[1], START[2]); }
function dayNum(d) { return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(START[0], START[1], START[2])) / 864e5); }
function pos(d) { var n = Math.max(0, dayNum(d)), wk = Math.floor(n / 7); return { wk: wk, w: mod(wk + shift, W.length), dow: n % 7 }; }
function dateKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function dm(d) { return d.getDate() + ' ' + MON[d.getMonth()]; }

/* ── числа ── */
function num(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
function plural(n, f) {
  if (typeof f === 'string') return f;
  if (n % 1) return f[1];
  var a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? f[0] : (a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]);
}
function fmt(g, u) {
  var big = u === 'мл' ? ' л' : ' кг';
  return g >= 1000 ? num(g / 1000) + big : Math.round(g) + ' ' + (u || 'г');
}
function recQty(x) {
  var p = P[x[0]], g = x[1];
  if (!g) return x[2] || 'по вкусу';
  var s = fmt(g, p.u);
  if (p.pc) {
    var n = g / p.pc, nn = n < 3 ? Math.round(n * 2) / 2 : Math.round(n);
    if (nn > 0) s = num(nn) + ' ' + plural(nn, p.pu || 'шт') + ' · ' + s;
  }
  return s;
}
function shopQty(id, g) {
  var p = P[id];
  if (!g) return '';
  var pc = p.spc || p.pc;
  if (pc) {
    var n = Math.max(1, Math.ceil(g / pc - 0.08));
    return n + ' ' + plural(n, p.spu || p.pu || 'шт');
  }
  var step = g < 200 ? 10 : 50;
  return fmt(Math.ceil(g / step) * step, p.u);
}

/* ── расчёты по данным ── */
function nut(r) {
  var k = 0, pr = 0;
  r.ing.forEach(function (x) { var p = P[x[0]]; if (p && x[1]) { k += p.k * x[1] / 100; pr += p.p * x[1] / 100; } });
  var s = r.sv || 2;
  return { k: Math.round(k / s / 10) * 10, p: Math.round(pr / s) };
}
/* Вес готовой порции: сырые продукты + вода из рецепта, минус ~10% на уварку и потери мяса.
   Ориентир с точностью ±15%: один раз взвесить и дальше накладывать на глаз. */
var WATER = {
  oat_blueberry:300, oat_cranberry:300, oat_apple:300, oat_pear:300, millet_pumpkin:300, buckwheat_egg:280, w4_sun:240,
  pea_soup:1800, barley_beef:700, lohikeitto:1200, chicken_cabbage:150, borscht:1600, buckwheat_turkey:750, rassolnik:1400,
  lazy_golubtsy:400, fish_marinade:150, lentil_soup:1700, minestrone:1200, bulgur_turkey:500, ginger_soup:1800, beef_rice:750,
  tomato_egg_soup:1000, chicken_soba:550, fish_canton:550
};
var WASTE = { mackerel:0.6 };
function plate(id) {
  var r = R[id], g = 0;
  r.ing.forEach(function (x) { if (x[1]) g += x[1] * (WASTE[x[0]] || 1); });
  g += WATER[id] || 0;
  if (!/^без /.test(r.prog)) g *= 0.9;
  return Math.round(g / (r.sv || 2) / 10) * 10;
}
function dailyK(who) { var k = 0; DAILY.forEach(function (x) { k += P[x.id].k * x[who] / 100; }); return k; }
function dayK(day, who) {
  var k = dailyK(who);
  ['b','l','d','s'].forEach(function (m) { k += nut(R[day[m]]).k; });
  return Math.round(k / 50) * 50;
}
function avgK(who) {
  var s = 0, n = 0;
  W.forEach(function (w) { w.days.forEach(function (d) { s += dayK(d, who); n++; }); });
  return Math.round(s / n / 50) * 50;
}
function cookedOn(wk, dow, id) {
  for (var d = dow; d >= 0; d--) if (wk.cook[d] && wk.cook[d].indexOf(id) >= 0) return d;
  return -1;
}
function shopTotals(wk) {
  var t = {};
  function add(ing) { ing.forEach(function (x) { t[x[0]] = (t[x[0]] || 0) + (x[1] || 0); }); }
  Object.keys(wk.cook).forEach(function (k) { wk.cook[k].forEach(function (id) { add(R[id].ing); }); });
  wk.days.forEach(function (d) { ['b','l','d','s'].forEach(function (m) { var r = R[d[m]]; if (r && !r.batch) add(r.ing); }); });
  DAILY.forEach(function (x) { t[x.id] = (t[x.id] || 0) + (x.he + x.she) * 7; });
  return t;
}
function prepFor(d) {
  var p = pos(d), ids = W[p.w].cook[p.dow] || [], out = [];
  ids.forEach(function (id) { if (R[id].prep) out.push(R[id].prep); });
  return out;
}

/* ── состояние ── */
var S = { tab: 'today', date: today(), week: pos(today()).wk, rec: null, shop: 'buy', filter: 'all', scroll: 0 };
var view = document.getElementById('view'), tabsEl = document.getElementById('tabs'), wkEl = document.getElementById('wk');
var CHEV_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
var CHEV_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
var TICK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

function recRow(id, label, extra) {
  var r = R[id], n = nut(r);
  return '<button class="item" data-a="rec" data-id="' + id + '"><span>' +
    (label ? '<span class="k">' + label + '</span>' : '') +
    '<span class="t">' + r.n + '</span>' +
    '<span class="m">≈ ' + plate(id) + ' г на тарелку · ' + n.k + ' ккал' + (extra ? ' · ' + extra : '') + '</span></span><span class="chev" aria-hidden="true">›</span></button>';
}

/* ── Сегодня ── */
function vToday() {
  var real = today(), pre = dayNum(real) < 0 && +S.date === +real;
  var d = pre ? startDate() : S.date, p = pos(d), wk = W[p.w], day = wk.days[p.dow];
  var isToday = !pre && +d === +real, h = '';
  if (pre) {
    var eve = dayNum(real) === -1, pp = prepFor(d);
    h += '<div class="sec"><div class="label">Сегодня</div>' +
         '<h1 class="h-day">' + DAYN[real.getDay()] + ', ' + dm(real) + '</h1>' +
         '<p class="sub">Меню начинается ' + (eve ? 'завтра, ' : '') + 'в воскресенье, ' + dm(d) + '.</p></div>';
    h += '<div class="note"><b>' + (eve ? 'Сегодня' : 'До старта') + ':</b> купите продукты по списку на первую неделю.' +
         (pp.length ? ' <b>Вечером' + (eve ? '' : ' накануне старта') + ':</b> ' + pp.join('; ') + '.' : '') +
         '<div class="btns" style="margin-top:10px"><button class="btn small" data-a="tab" data-id="shop">Открыть список покупок</button></div></div>';
    h += '<div class="sec"><div class="label">' + (eve ? 'Завтра' : 'Первый день') + ' · неделя 1</div>' +
         '<h2 class="h-next">' + DAYN[d.getDay()] + ', ' + dm(d) + ' · ' + wk.n + ' кухня</h2></div>';
  } else {
    h += '<div class="sec"><div class="label">' + (isToday ? 'Сегодня' : 'День ' + (p.dow + 1) + ' из 7') + '</div>' +
         '<h1 class="h-day">' + DAYN[d.getDay()] + ', ' + dm(d) + '</h1>' +
         '<p class="sub">Неделя ' + (p.wk + 1) + ' · ' + wk.n + ' кухня</p></div>';
  }
  var ids = wk.cook[p.dow];
  if (ids) {
    h += '<div class="cook"><div class="label">День готовки · нажмите на блюдо, чтобы открыть рецепт</div>' +
         '<p class="sub" style="color:inherit">' + wk.plan[p.dow] + '</p>';
    ids.forEach(function (id) {
      h += '<button class="cook-item" data-a="rec" data-id="' + id + '"><span><span class="t">' + R[id].n + '</span>' +
           '<span class="sub">' + R[id].prog + ' · ' + R[id].total + ', из них руками ' + R[id].hands + '</span></span>' +
           '<span class="cook-go">Рецепт ›</span></button>';
    });
    h += '</div>';
  }
  var tp = pre ? [] : prepFor(addDays(d, 1));
  if (tp.length) h += '<div class="note"><b>Вечером, на завтра:</b> ' + tp.join('; ') + '.</div>';

  function meal(m, label) {
    var id = day[m], r = R[id], extra = '';
    if (r.batch) {
      var c = cookedOn(wk, p.dow, id);
      extra = c === p.dow ? '<span class="tag fresh">готовим сегодня</span>' : '<span class="tag kept">готово с ' + DGEN[c] + '</span>';
    } else extra = r.total;
    if (r.fish) extra += ' <span class="tag fish">рыба</span>';
    return recRow(id, label, extra);
  }
  h += '<div class="sec"><div class="label">Еда на день</div><div class="list">' +
       meal('b', 'Завтрак') + meal('l', 'Обед') +
       '<div class="item"><span><span class="k">Перекус</span><span class="t">Орехи, два фрукта, йогурт с ягодами</span>' +
       '<span class="m">Орехи: ему 60 г (30 г грецких, 15 г миндаля, 15 г фундука), ей 30 г. Фрукты: яблоко и апельсин. Йогурт без лактозы 150 г, ягоды из морозилки прогрейте до кипения. Ему ещё стакан томатного сока. К супу — ржаной хлеб: ему два ломтика, ей один</span></span></div>' +
       meal('d', 'Ужин') + recRow(day.s, 'К ужину', R[day.s].total) +
       '</div><div class="note"><b>Сколько класть.</b> Тарелки у вас одинаковые: вес порции указан у каждого блюда. Кастрюлю делите на равные части. ' +
       'Один раз взвесьте порцию на кухонных весах, дальше накладывайте той же тарелкой или половником на глаз. ' +
       'Ему калорий больше за счёт орехов, хлеба и томатного сока: за день выходит около ' + num(dayK(day, 'he')) + ' ккал ему и ' + num(dayK(day, 'she')) + ' ккал ей. ' +
       'Если порция велика, можно класть меньше.</div></div>';

  var cd = pre ? real : d, mth = cd.getMonth(), winter = mth >= 9 || mth <= 3, key = 'chk_' + dateKey(cd), st = store.get(key, {});  h += '<div class="sec"><div class="label">Добавки' + (pre ? ' · сегодня' : '') + '</div><p class="sub">Отмечайте, когда выпили. Завтра список начнётся заново.</p><div class="list">';
  CHECK.forEach(function (c) {
    if (c.season && !winter) return;
    h += '<button class="chk" role="checkbox" aria-checked="' + (st[c.id] ? 'true' : 'false') + '" data-a="chk" data-id="' + c.id + '">' +
         '<span class="box">' + TICK + '</span><span><span class="t">' + c.t + '</span>' + (c.m ? '<br><span class="m">' + c.m + '</span>' : '') + '</span>' +
         '<span class="who">' + c.who + '</span></button>';
  });
  h += '</div></div>';

  h += '<div class="btns">' + (dayNum(d) > 0 ? '<button class="btn ghost small" data-a="day" data-id="-1">← Вчера</button>' : '') +
       (!isToday && !pre ? '<button class="btn ghost small" data-a="day" data-id="0">Сегодня</button>' : '') +
       '<button class="btn ghost small" data-a="day" data-id="1">Завтра →</button></div>';
  return h;
}

/* ── Неделя ── */
function vWeek() {
  var wk = W[mod(S.week + shift, W.length)], first = addDays(startDate(), S.week * 7), real = today(), h = '';
  h += '<div class="sec"><div class="label">Неделя ' + (S.week + 1) + ' · ' + dm(first) + ' – ' + dm(addDays(first, 6)) + '</div>' +
       '<h1 class="h-day">' + wk.n + ' кухня</h1><p class="sub">' + wk.sub + '. ' + wk.intro + '</p></div>';
  h += '<div class="note"><b>Готовим три раза:</b> в воскресенье, среду и пятницу. Завтраки и салаты — по 5–15 минут в день.</div>';
  h += '<div class="list">';
  wk.days.forEach(function (day, i) {
    var d = addDays(first, i), now = +d === +real;
    h += '<button class="day' + (now ? ' now' : '') + '" data-a="date" data-id="' + dayNum(d) + '"><span><span class="d1">' + DSH[i] + '</span><br><span class="d2">' + dm(d) + '</span>' +
         (wk.cook[i] ? '<br><span class="tag fresh" style="margin-top:4px">готовка</span>' : '') + '</span><ul>' +
         '<li><span>завтрак</span>' + R[day.b].n + '</li><li><span>обед</span>' + R[day.l].n + '</li><li><span>ужин</span>' + R[day.d].n + '</li></ul></button>';
  });
  h += '</div>';
  h += '<div class="sec"><div class="label">Хочется другую кухню на этой неделе</div><div class="chips">';
  W.forEach(function (w, i) {
    h += '<button class="chip" aria-pressed="' + (w === wk ? 'true' : 'false') + '" data-a="cuisine" data-id="' + i + '">' + w.n + '</button>';
  });
  h += '</div><p class="sub">Следующие недели сдвинутся по кругу. Список покупок пересчитается.</p></div>';
  return h;
}

/* ── Покупки ── */
/* Поиск на сайтах сетей. Магнит проверен; Пятёрочка и Лента — по адресам из архивных копий сайтов. */
var STORES = [
  ['Магнит', function (q) { return 'https://magnit.ru/search?term=' + encodeURIComponent(q); }],
  ['Пятёрочка', function (q) { return 'https://5ka.ru/search/?text=' + encodeURIComponent(q); }],
  ['Лента', function (q) { return 'https://lenta.com/search/' + encodeURIComponent(q) + '/'; }]
];
var QUERY = {
  eggs:'яйца куриные С1', herring:'сельдь филе слабосоленая', chicken_thigh:'филе бедра цыпленка', turkey_thigh:'филе бедра индейки',
  turkey_mince:'фарш индейки', pink_salmon:'горбуша филе', trout:'форель филе', cod:'треска филе', pollock:'минтай филе',
  mackerel:'скумбрия свежемороженая', beef:'говядина лопатка', beet_cooked:'свекла отварная', yogurt_lf:'йогурт безлактозный',
  milk_lf:'молоко безлактозное', salmon_can:'горбуша натуральная консервы', tuna_can:'тунец в собственном соку',
  soba:'лапша гречневая', rice_brown:'рис бурый', radish_green:'редька зеленая', berry_mix:'ягоды замороженные',
  cranberry:'клюква замороженная', blueberry:'черника замороженная', pickles:'огурцы соленые', rye_bread:'хлеб ржаной',
  wg_bread:'хлеб цельнозерновой', oats:'овсяные хлопья', orange:'апельсины', beans_red:'фасоль красная консервированная',
  beans_white:'фасоль белая консервированная', oil_olive:'масло оливковое extra virgin', salt:'соль йодированная'
};
function searchTerm(id) {
  if (QUERY[id]) return QUERY[id];
  return P[id].n.split(',')[0].split(' или ')[0].replace(/\(.*?\)/g, '').replace(/[\d.,–%]+/g, '').replace(/\s+/g, ' ').trim();
}
function rowQty(id, g, staple) {
  return staple ? (g ? '≈ ' + fmt(Math.ceil(g / 10) * 10, P[id].u) : 'щепотка') : shopQty(id, g);
}
function shopText() {
  var wk = W[mod(S.week + shift, W.length)], t = shopTotals(wk), st = store.get('shop_' + S.week, {}), staple = S.shop === 'stock';
  var lines = ['Северный стол · неделя ' + (S.week + 1) + ' · ' + wk.n + ' кухня · на двоих',
               staple ? 'Запас: крупы, орехи, специи' : 'Купить на неделю', ''];
  var n = 0;
  CATS.forEach(function (c) {
    var rows = Object.keys(t).filter(function (id) { return P[id].c === c[0] && !!P[id].st === staple && !st[id]; });
    if (!rows.length) return;
    rows.sort(function (a, b) { return P[a].n.localeCompare(P[b].n, 'ru'); });
    lines.push(c[1] + ':');
    rows.forEach(function (id) { lines.push('— ' + P[id].n + ': ' + rowQty(id, t[id], staple)); n++; });
    lines.push('');
  });
  return n ? lines.join('\n').trim() : '';
}
var toastTimer;
function toast(msg) {
  var el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.hidden = true; }, 2500);
}
function copyText(text, okMsg) {
  function fallback() {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    toast(ok ? okMsg : 'Не удалось скопировать: браузер запретил доступ к буферу обмена');
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
  } else fallback();
}
function vShop() {
  var wk = W[mod(S.week + shift, W.length)], t = shopTotals(wk), key = 'shop_' + S.week, st = store.get(key, {});
  var staple = S.shop === 'stock', ids = Object.keys(t).filter(function (id) { return !!P[id].st === staple; });
  var done = ids.filter(function (id) { return st[id]; }).length, h = '';
  h += '<div class="sec"><div class="label">Неделя ' + (S.week + 1) + ' · ' + wk.n + ' кухня · на двоих</div>' +
       '<h1 class="h-day">' + (staple ? 'Запас дома' : 'Купить на неделю') + '</h1></div>';
  h += '<div class="chips"><button class="chip" aria-pressed="' + (!staple) + '" data-a="shoptab" data-id="buy">Свежее на неделю</button>' +
       '<button class="chip" aria-pressed="' + staple + '" data-a="shoptab" data-id="stock">Запас: крупы, орехи, специи</button></div>';
  h += '<p class="sub">' + (staple
        ? 'Покупается раз в месяц, выгоднее на Ozon. Указано, сколько уйдёт за эту неделю, — отметьте то, чего дома хватает.'
        : 'Всё есть в «Пятёрочке», «Магните» и «Ленте». Количество посчитано по рецептам недели и округлено вверх. Под товаром: «Копировать» — для поиска в приложении сети, остальные кнопки открывают поиск на сайте.') + '</p>';
  h += '<div class="btns"><button class="btn small" data-a="copy">Скопировать список</button>' +
       (done ? '<button class="btn ghost small" data-a="shopreset">Снять отметки</button>' : '') + '</div>';
  h += '<div class="sec"><span class="sub">Отмечено ' + done + ' из ' + ids.length + '. Копируется то, что ещё не отмечено.</span>' +
       '<div class="progress"><i style="width:' + (ids.length ? Math.round(done / ids.length * 100) : 0) + '%"></i></div></div>';
  CATS.forEach(function (c) {
    var rows = ids.filter(function (id) { return P[id].c === c[0]; });
    if (!rows.length) return;
    rows.sort(function (a, b) { return P[a].n.localeCompare(P[b].n, 'ru'); });
    h += '<div class="sec"><div class="label">' + c[1] + '</div><div class="list">';
    rows.forEach(function (id) {
      var p = P[id], g = t[id], q = rowQty(id, g, staple), term = searchTerm(id);
      var sub = [];
      if (!staple && (p.spc || p.pc) && g >= 300) sub.push('≈ ' + fmt(Math.ceil(g / 50) * 50, p.u));
      if (p.h) sub.push(p.h);
      h += '<div class="shoprow"><button class="chk" role="checkbox" aria-checked="' + (st[id] ? 'true' : 'false') + '" data-a="shop" data-id="' + id + '">' +
           '<span class="box">' + TICK + '</span><span><span class="t">' + p.n + '</span>' + (sub.length ? '<br><span class="m">' + sub.join(' · ') + '</span>' : '') + '</span>' +
           '<span class="q">' + q + '</span></button><div class="find">' +
           '<button data-a="copyname" data-id="' + id + '" aria-label="Скопировать «' + term + '» для поиска в приложении">Копировать</button>';
      STORES.forEach(function (s) {
        h += '<a href="' + s[1](term) + '" target="_blank" rel="noopener" aria-label="Найти «' + term + '» на сайте сети ' + s[0] + '">' + s[0] + '</a>';
      });
      h += '</div></div>';
    });
    h += '</div></div>';
  });
  return h;
}

/* ── Рецепты ── */
function vRecipes() {
  var h = '<div class="sec"><div class="label">' + Object.keys(R).length + ' блюд на четыре недели</div><h1 class="h-day">Рецепты</h1></div><div class="chips">';
  KINDS.forEach(function (k) { h += '<button class="chip" aria-pressed="' + (S.filter === k[0]) + '" data-a="filter" data-id="' + k[0] + '">' + k[1] + '</button>'; });
  h += '</div>';
  KINDS.slice(1).forEach(function (k) {
    if (k[0] === 'fish') return;
    if (S.filter !== 'all' && S.filter !== 'fish' && S.filter !== k[0]) return;
    var ids = Object.keys(R).filter(function (id) { return R[id].k === k[0] && (S.filter !== 'fish' || R[id].fish); });
    if (!ids.length) return;
    h += '<div class="sec"><div class="label">' + k[1] + '</div><div class="list">';
    ids.forEach(function (id) { h += recRow(id, '', R[id].total); });
    h += '</div></div>';
  });
  return h;
}

function vRecipe(id) {
  var r = R[id], n = nut(r), h = '';
  h += '<button class="back" data-a="back">' + '‹ Назад</button>';
  h += '<div class="sec"><h1 class="h-rec">' + r.n + '</h1><p class="sub">≈ ' + n.k + ' ккал и ' + n.p + ' г белка на порцию' + (r.fish ? ' · рыбное блюдо' : '') + '</p></div>';
  h += '<div class="prog"><small>Мультиварка REDMOND RMC-M92S</small>' + r.prog + '</div>';
  h += '<div class="facts">' +
       '<div class="fact"><div class="label">Всего</div><div class="v">' + r.total + '</div></div>' +
       '<div class="fact"><div class="label">Руками</div><div class="v">' + r.hands + '</div></div>' +
       '<div class="fact"><div class="label">Выход</div><div class="v">' + (r.batch
            ? r.sv + ' порций по ≈ ' + plate(id) + ' г: на двоих на ' + (r.sv / 2) + (r.sv / 2 < 5 ? ' раза' : ' раз')
            : '2 порции по ≈ ' + plate(id) + ' г: каждому половина') + '</div></div>' +
       '<div class="fact"><div class="label">Хранение</div><div class="v">' + (r.keep || 'готовим и сразу едим') + '</div></div></div>';
  if (r.prep) h += '<div class="note"><b>Накануне:</b> ' + r.prep + '.</div>';
  if (r.her) h += '<div class="note"><b>Для неё:</b> ' + r.her + '</div>';
  h += '<div class="sec"><div class="label">Продукты' + (r.batch ? ' на всю кастрюлю' : ' на двоих') + '</div><div class="list">';
  r.ing.forEach(function (x) { h += '<div class="ing"><span>' + P[x[0]].n + '</span><span class="q">' + recQty(x) + '</span></div>'; });
  h += '</div></div>';
  h += '<div class="sec"><div class="label">Как готовить</div><ol class="steps prose">';
  r.steps.forEach(function (s) { h += '<li><span>' + s + '</span></li>'; });
  h += '</ol></div>';
  if (r.tip) h += '<div class="note"><b>Совет:</b> ' + r.tip + '</div>';
  if (r.why) h += '<div class="sec"><div class="label">Зачем это в рационе</div><p class="prose">' + r.why + '</p></div>';
  return h;
}

/* ── Почему ── */
function vWhy() {
  var he = avgK('he'), she = avgK('she'), h = '';
  h += '<div class="sec"><div class="label">Доказательная база</div><h1 class="h-day">Почему рацион такой</h1>' +
       '<p class="sub">Каждое правило — со ссылкой на исследование или клиническое руководство и с пометкой, насколько оно надёжно.</p></div>';
  h += '<div class="sec"><div class="label">Как устроен рацион</div><div class="list">' +
       '<div class="ev"><div class="t">Основа</div><div class="d">Северный рацион с чертами средиземноморского: овощи, цельное зерно, бобовые, рыба три–пять раз в неделю, птица, орехи, растительное масло. Красное мясо — одно блюдо в неделю, колбас и сладких напитков нет.</div></div>' +
       '<div class="ev"><div class="t">Калории</div><div class="d">В среднем около ' + num(he) + ' ккал в день ему и около ' + num(she) + ' ккал ей. Порции блюд одинаковые; у него сверху двойная порция орехов, лишний ломтик хлеба и томатный сок. Если вес меняется не так, как нужно, проще всего добавить или убрать хлеб, орехи и масло в салате.</div></div>' +
       '<div class="ev"><div class="t">Добавки — только три</div><div class="d">Ей фолиевая кислота и калия йодид, обоим витамин D с октября по апрель. Остальное приходит с едой.</div></div>' +
       '<div class="ev"><div class="t">Анализы, которые уточнят рацион</div><div class="d">Ей: ТТГ, ферритин, 25(OH)D. Ему: 25(OH)D. Результаты покажите врачу.</div></div>' +
       '</div></div>';
  h += '<div class="legend"><span><span class="gr A">A</span>рандомизированные исследования или клинические рекомендации</span>' +
       '<span><span class="gr B">B</span>устойчивая связь в больших наблюдениях</span>' +
       '<span><span class="gr C">C</span>слабые или противоречивые данные</span>' +
       '<span><span class="gr D">D</span>проверено и не работает</span></div>';
  SCI.forEach(function (sec) {
    h += '<div class="sec"><div class="label">' + sec.t + '</div><div class="list">';
    sec.items.forEach(function (it) {
      h += '<div class="ev"><div class="t"><span class="gr ' + it.g + '">' + it.g + '</span>' + it.c + '</div><div class="d">' + it.d + '</div><div class="refs">';
      it.r.forEach(function (r) {
        var url = /^http/.test(r[1]) ? r[1] : 'https://pubmed.ncbi.nlm.nih.gov/' + r[1] + '/';
        h += '<a href="' + url + '" target="_blank" rel="noopener">' + r[0] + '</a>';
      });
      h += '</div></div>';
    });
    h += '</div></div>';
  });
  h += '<p class="sub">Приложение не заменяет врача. Дозы добавок согласуйте с репродуктологом и эндокринологом.</p>';
  return h;
}

/* ── отрисовка ── */
function render() {
  var body = S.rec ? vRecipe(S.rec) : S.tab === 'today' ? vToday() : S.tab === 'week' ? vWeek() : S.tab === 'shop' ? vShop() : S.tab === 'recipes' ? vRecipes() : vWhy();
  view.innerHTML = '<div class="stack">' + body + '</div>';
  var th = '';
  TABS.forEach(function (t) {
    th += '<button class="tab"' + (S.tab === t[0] ? ' aria-current="page"' : '') + ' data-a="tab" data-id="' + t[0] + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + t[2] + '</svg>' + t[1] + '</button>';
  });
  tabsEl.innerHTML = th;
  if ((S.tab === 'week' || S.tab === 'shop') && !S.rec) {
    wkEl.innerHTML = '<button class="ico" data-a="wk" data-id="-1" aria-label="Предыдущая неделя"' + (S.week <= 0 ? ' disabled style="opacity:.3"' : '') + '>' + CHEV_L + '</button>' +
      '<b>Неделя ' + (S.week + 1) + '</b><button class="ico" data-a="wk" data-id="1" aria-label="Следующая неделя">' + CHEV_R + '</button>';
  } else wkEl.innerHTML = '';
}
function go(tab) {
  S.tab = tab; S.rec = null;
  if (tab === 'week' || tab === 'shop') S.week = pos(S.date).wk;
  try { if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab); } catch (e) {}
  render(); window.scrollTo(0, 0);
}
function toggle(key, id) { var st = store.get(key, {}); if (st[id]) delete st[id]; else st[id] = 1; store.set(key, st); }

document.addEventListener('click', function (e) {
  var el = e.target.closest ? e.target.closest('[data-a]') : null;
  if (!el || el.disabled) return;
  var a = el.getAttribute('data-a'), id = el.getAttribute('data-id');
  if (a === 'tab') go(id);
  else if (a === 'rec') { S.scroll = window.scrollY; S.rec = id; render(); window.scrollTo(0, 0); }
  else if (a === 'back') { S.rec = null; render(); window.scrollTo(0, S.scroll); }
  else if (a === 'day') { S.date = id === '0' ? today() : addDays(S.date, +id); render(); window.scrollTo(0, 0); }
  else if (a === 'date') { S.date = addDays(startDate(), +id); S.tab = 'today'; render(); window.scrollTo(0, 0); }
  else if (a === 'wk') { S.week = Math.max(0, S.week + (+id)); render(); window.scrollTo(0, 0); }
  else if (a === 'chk') { toggle('chk_' + dateKey(S.date), id); render(); }
  else if (a === 'shop') { toggle('shop_' + S.week, id); render(); }
  else if (a === 'shoptab') { S.shop = id; render(); }
  else if (a === 'shopreset') { store.set('shop_' + S.week, {}); render(); }
  else if (a === 'copy') { var txt = shopText(); if (txt) copyText(txt, 'Список скопирован'); else toast('Всё уже отмечено, копировать нечего'); }
  else if (a === 'copyname') { var nm = searchTerm(id); copyText(nm, '«' + nm + '» скопировано. Вставьте в поиск приложения'); }
  else if (a === 'filter') { S.filter = id; render(); }
  else if (a === 'cuisine') { shift = mod(+id - S.week, W.length); store.set('shift', shift); render(); }
});
function fromHash() {
  var t = (location.hash || '').slice(1);
  if (TABS.some(function (x) { return x[0] === t; }) && (t !== S.tab || S.rec)) { S.tab = t; S.rec = null; render(); }
}
window.addEventListener('hashchange', fromHash);
var h0 = (location.hash || '').slice(1);
if (TABS.some(function (x) { return x[0] === h0; })) S.tab = h0;
render();
})();
