/* Неделя начинается в воскресенье: закупка и первая готовка. Дни: 0 — Вс … 6 — Сб.
   cook — что готовим в этот день (по порядку), days — завтрак b, обед l, ужин d, салат к ужину s. */
const START = [2026, 10, 29]; // воскресенье, 29 ноября 2026 — первый день первой недели

const WEEKS = [
{id:'nordic',n:'Северная',sub:'Финляндия и Скандинавия',
 intro:'Рожь, перловка, горох, корнеплоды, капуста и рыба три раза за неделю.',
 cook:{0:['pea_soup','barley_beef'],3:['chicken_cabbage','lohikeitto'],5:['cod_steam']},
 plan:{0:'Днём поставьте суп: 15 минут руками, остальное время мультиварка работает сама. Перелейте его в кастрюлю, сполосните чашу и ближе к ужину готовьте перловку с говядиной.',
       3:'Сначала курица с капустой — она на ужин. Пока ужинаете, варится уха на два следующих обеда.',
       5:'Одно блюдо на два ужина. Рыбу и овощи закладываем в одну чашу.'},
 days:[
  {b:'oat_blueberry',l:'w1_sun',d:'barley_beef',s:'beet_prune'},
  {b:'eggs_rye',l:'pea_soup',d:'barley_beef',s:'carrot_apple'},
  {b:'oat_blueberry',l:'pea_soup',d:'barley_beef',s:'kraut_cran'},
  {b:'salmon_toast',l:'pea_soup',d:'chicken_cabbage',s:'beet_prune'},
  {b:'oat_blueberry',l:'lohikeitto',d:'chicken_cabbage',s:'carrot_apple'},
  {b:'eggs_rye',l:'lohikeitto',d:'cod_steam',s:'kraut_cran'},
  {b:'oat_blueberry',l:'chicken_cabbage',d:'cod_steam',s:'carrot_apple'}]},

{id:'russian',n:'Русский Север',sub:'Поморская и домашняя кухня',
 intro:'Борщ, гречка, рассольник, рыба под маринадом, квашеная капуста.',
 cook:{0:['borscht','buckwheat_turkey'],3:['lazy_golubtsy','rassolnik'],5:['fish_marinade']},
 plan:{0:'Днём сварите борщ, к ужину — гречку с индейкой. Перловку для рассольника в среду замочите во вторник вечером.',
       3:'Сначала ленивые голубцы на ужин, потом рассольник на два обеда.',
       5:'Сначала на пару готовится картофель, потом в той же чаше рыба под маринадом.'},
 days:[
  {b:'millet_pumpkin',l:'w2_sun',d:'buckwheat_turkey',s:'tomato_cucumber'},
  {b:'oat_cranberry',l:'borscht',d:'buckwheat_turkey',s:'radish_carrot'},
  {b:'eggs_rye',l:'borscht',d:'buckwheat_turkey',s:'kraut_cran'},
  {b:'salmon_toast',l:'borscht',d:'lazy_golubtsy',s:'tomato_cucumber'},
  {b:'millet_pumpkin',l:'rassolnik',d:'lazy_golubtsy',s:'radish_carrot'},
  {b:'buckwheat_egg',l:'rassolnik',d:'fish_marinade',s:'kraut_cran'},
  {b:'oat_cranberry',l:'lazy_golubtsy',d:'fish_marinade',s:'tomato_cucumber'}]},

{id:'med',n:'Средиземноморская',sub:'Италия и Греция из наших продуктов',
 intro:'Чечевица, фасоль, томаты, оливковое масло, булгур и скумбрия.',
 cook:{0:['lentil_soup','cacciatore'],3:['bulgur_turkey','minestrone'],5:['mackerel_steam']},
 plan:{0:'Суп из чечевицы готовится меньше часа, курица с фасолью — чуть больше. Можно сделать оба подряд вечером.',
       3:'Сначала булгур с индейкой на ужин, потом минестроне на два обеда.',
       5:'Скумбрия готовится на пару над картофелем и фасолью, всё в одной чаше.'},
 days:[
  {b:'omelet_tomato',l:'w3_sun',d:'cacciatore',s:'leaf_orange'},
  {b:'oat_apple',l:'lentil_soup',d:'cacciatore',s:'carrot_garlic'},
  {b:'avocado_egg',l:'lentil_soup',d:'cacciatore',s:'greek_olive'},
  {b:'oat_apple',l:'lentil_soup',d:'bulgur_turkey',s:'leaf_orange'},
  {b:'omelet_tomato',l:'minestrone',d:'bulgur_turkey',s:'carrot_garlic'},
  {b:'oat_apple',l:'minestrone',d:'mackerel_steam',s:'greek_olive'},
  {b:'salmon_toast',l:'bulgur_turkey',d:'mackerel_steam',s:'leaf_orange'}]},

{id:'asia',n:'Азиатская',sub:'Домашний Китай без крахмальных супов',
 intro:'Прозрачные супы, много овощей, рис, гречневая лапша, рыба на пару с имбирём.',
 cook:{0:['ginger_soup','beef_rice'],3:['chicken_soba','tomato_egg_soup'],5:['fish_canton']},
 plan:{0:'Суп закладывается за 15 минут и варится сам. Потом рис с говядиной — в той же чаше.',
       3:'Сначала курица с лапшой на ужин, потом быстрый томатно-яичный суп на два обеда.',
       5:'Рис варится внизу, рыба готовится над ним на пару — одна программа на всё.'},
 days:[
  {b:'eggs_rye',l:'w4_sun',d:'beef_rice',s:'smashed_cucumber'},
  {b:'oat_pear',l:'ginger_soup',d:'beef_rice',s:'napa_carrot'},
  {b:'buckwheat_egg',l:'ginger_soup',d:'beef_rice',s:'carrot_spicy'},
  {b:'oat_pear',l:'ginger_soup',d:'chicken_soba',s:'smashed_cucumber'},
  {b:'eggs_rye',l:'tomato_egg_soup',d:'chicken_soba',s:'carrot_spicy'},
  {b:'oat_pear',l:'tomato_egg_soup',d:'fish_canton',s:'napa_carrot'},
  {b:'salmon_toast',l:'chicken_soba',d:'fish_canton',s:'smashed_cucumber'}]}
];

/* Каждый день сверх блюд: граммы на человека. */
const DAILY = [
  {id:'walnut',he:30,she:15},{id:'almond',he:15,she:8},{id:'hazelnut',he:15,she:7},
  {id:'apple',he:160,she:160},{id:'orange',he:160,she:160},
  {id:'yogurt_lf',he:150,she:150},{id:'berry_mix',he:50,she:50},
  {id:'rye_bread',he:80,she:40},
  {id:'tomato_juice',he:200,she:0}
];

/* Ежедневные отметки. season — показывать только с октября по апрель. */
const CHECK = [
  {id:'folic',who:'она',t:'Фолиевая кислота 400–800 мкг',m:'каждый день, начиная сейчас и до 12-й недели беременности'},
  {id:'iod',who:'она',t:'Калия йодид 150–200 мкг',m:'после анализа на ТТГ; при болезни щитовидной железы — по решению эндокринолога'},
  {id:'vitd',who:'оба',t:'Витамин D 600–1000 МЕ',m:'с октября по апрель; ей — и дальше при беременности',season:1},
  {id:'nuts_he',who:'он',t:'Орехи 60 г',m:'30 г грецких, 15 г миндаля, 15 г фундука'},
  {id:'nuts_she',who:'она',t:'Орехи 30 г',m:'небольшая горсть той же смеси'},
  {id:'fruit',who:'оба',t:'Два фрукта, один из них цитрус',m:'яблоко и апельсин или два мандарина'},
  {id:'yogurt',who:'оба',t:'Йогурт без лактозы с ягодами',m:'150 г йогурта и 50 г ягод; замороженные ягоды прогрейте 2 минуты до кипения'},
  {id:'juice',who:'он',t:'Стакан томатного сока',m:'по желанию'}
];
