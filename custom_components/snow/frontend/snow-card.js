/*
 * Snow cards: the avalanche risk, the fresh snow and the snow depth of a French massif.
 * Served by the snow integration (https://github.com/juju35/ha-snow).
 */
const SNOW_CARD_VERSION = '1.1.0';

// UI strings, one entry per language (the names of the entities and of their states are Home Assistant's).
const STRINGS = {
  en: { title: 'Snow', none: 'Add the Snow integration first', risk: 'Risk {n} of 5', bulletin: 'Avalanche bulletin: {d}', off_season: 'Off season', season_over: 'No avalanche bulletin at this time of the year', loading: 'No bulletin yet', r1: 'Low risk', r2: 'Moderate risk', r3: 'Considerable risk', r4: 'High risk', r5: 'Very high risk', above: '{r} above {a}', below: '{n} below', depth: 'Snow depth', slopes: 'Dangerous slopes', compass: 'N,E,S,W', fresh: 'Fresh snow, cm per day', fresh_sub: 'at {a} · lighter: the forecast', fresh_24: '+{n} cm in 24 h', full: 'Full bulletin', skiers: 'Triggered by a skier', natural: 'Natural avalanches', quality: 'Quality of the snow', stability: 'Stability of the snow', wind_top: 'Wind at {a}', wind_text: '{d}, up to {s}', line_north: 'Continuous snow, north', line_south: 'Continuous snow, south', next_day: '{d}: {r}', valid: 'Bulletin valid until {d}', official: 'This is an aid: read the official bulletin before going out', ed_device: 'Massif', no_current: 'No current bulletin', expand: 'Show the full card', collapse: 'Back to the compact view', ed_title: 'Title', ed_animations: 'Animations', ed_illustration_theme: 'Illustration', ed_auto: 'Automatic (follows the theme)', ed_day: 'Day', ed_night: 'Night' },
  fr: { title: 'Neige', none: 'Ajoutez d\'abord l\'intégration Snow', risk: 'Risque {n} sur 5', bulletin: 'Avalanche : bulletin de {d}', off_season: 'Hors saison', season_over: 'Pas de bulletin d\'avalanche à cette période de l\'année', loading: 'Pas encore de bulletin', r1: 'Risque faible', r2: 'Risque limité', r3: 'Risque marqué', r4: 'Risque fort', r5: 'Risque très fort', above: '{r} au-dessus de {a}', below: '{n} en dessous', depth: 'Hauteur de neige', slopes: 'Pentes dangereuses', compass: 'N,E,S,O', fresh: 'Neige fraîche, cm par jour', fresh_sub: 'à {a} · en clair, la prévision', fresh_24: '+{n} cm en 24 h', full: 'Bulletin complet', skiers: 'Déclenchement par un skieur', natural: 'Départs naturels', quality: 'Qualité de la neige', stability: 'Stabilité du manteau', wind_top: 'Vent à {a}', wind_text: '{d}, jusqu\'à {s}', line_north: 'Neige continue, versant nord', line_south: 'Neige continue, versant sud', next_day: '{d} : {r}', valid: 'Bulletin valable jusqu\'à {d}', official: 'Ceci est une aide : lisez le bulletin officiel avant de sortir', ed_device: 'Massif', no_current: 'Pas de bulletin à jour', expand: 'Afficher la carte complète', collapse: 'Revenir à la vue compacte', ed_title: 'Titre', ed_animations: 'Animations', ed_illustration_theme: 'Illustration', ed_auto: 'Automatique (suit le thème)', ed_day: 'Jour', ed_night: 'Nuit' },
  de: { title: 'Schnee', none: 'Fügen Sie zuerst die Integration Snow hinzu', risk: 'Stufe {n} von 5', bulletin: 'Lawinenbericht: {d}', off_season: 'Außerhalb der Saison', season_over: 'Zu dieser Jahreszeit gibt es keinen Lawinenbericht', loading: 'Noch kein Bericht', r1: 'Geringe Gefahr', r2: 'Mäßige Gefahr', r3: 'Erhebliche Gefahr', r4: 'Große Gefahr', r5: 'Sehr große Gefahr', above: '{r} oberhalb {a}', below: '{n} darunter', depth: 'Schneehöhe', slopes: 'Gefährliche Hänge', compass: 'N,O,S,W', fresh: 'Neuschnee, cm pro Tag', fresh_sub: 'auf {a} · heller: die Vorhersage', fresh_24: '+{n} cm in 24 h', full: 'Ganzer Bericht', skiers: 'Auslösung durch Skifahrer', natural: 'Spontane Lawinen', quality: 'Schneequalität', stability: 'Stabilität der Schneedecke', wind_top: 'Wind auf {a}', wind_text: '{d}, bis {s}', line_north: 'Geschlossene Schneedecke, Nord', line_south: 'Geschlossene Schneedecke, Süd', next_day: '{d}: {r}', valid: 'Bericht gültig bis {d}', official: 'Nur eine Hilfe: vor der Tour den offiziellen Bericht lesen', ed_device: 'Massiv', no_current: 'Kein aktueller Bericht', expand: 'Vollständige Karte anzeigen', collapse: 'Zurück zur kompakten Ansicht', ed_title: 'Titel', ed_animations: 'Animationen', ed_illustration_theme: 'Illustration', ed_auto: 'Automatisch (folgt dem Design)', ed_day: 'Tag', ed_night: 'Nacht' },
  es: { title: 'Nieve', none: 'Añada primero la integración Snow', risk: 'Riesgo {n} de 5', bulletin: 'Boletín de aludes: {d}', off_season: 'Fuera de temporada', season_over: 'No hay boletín de aludes en esta época del año', loading: 'Aún no hay boletín', r1: 'Riesgo débil', r2: 'Riesgo limitado', r3: 'Riesgo notable', r4: 'Riesgo fuerte', r5: 'Riesgo muy fuerte', above: '{r} por encima de {a}', below: '{n} por debajo', depth: 'Espesor de nieve', slopes: 'Pendientes peligrosas', compass: 'N,E,S,O', fresh: 'Nieve reciente, cm al día', fresh_sub: 'a {a} · en claro, la previsión', fresh_24: '+{n} cm en 24 h', full: 'Boletín completo', skiers: 'Provocado por un esquiador', natural: 'Aludes naturales', quality: 'Calidad de la nieve', stability: 'Estabilidad del manto', wind_top: 'Viento a {a}', wind_text: '{d}, hasta {s}', line_north: 'Nieve continua, norte', line_south: 'Nieve continua, sur', next_day: '{d}: {r}', valid: 'Boletín válido hasta {d}', official: 'Es una ayuda: lea el boletín oficial antes de salir', ed_device: 'Macizo', no_current: 'Sin boletín actual', expand: 'Mostrar la tarjeta completa', collapse: 'Volver a la vista compacta', ed_title: 'Título', ed_animations: 'Animaciones', ed_illustration_theme: 'Ilustración', ed_auto: 'Automática (sigue el tema)', ed_day: 'Día', ed_night: 'Noche' },
  it: { title: 'Neve', none: 'Aggiungi prima l\'integrazione Snow', risk: 'Pericolo {n} su 5', bulletin: 'Bollettino valanghe: {d}', off_season: 'Fuori stagione', season_over: 'Nessun bollettino valanghe in questo periodo dell\'anno', loading: 'Ancora nessun bollettino', r1: 'Pericolo debole', r2: 'Pericolo moderato', r3: 'Pericolo marcato', r4: 'Pericolo forte', r5: 'Pericolo molto forte', above: '{r} sopra {a}', below: '{n} sotto', depth: 'Altezza della neve', slopes: 'Pendii pericolosi', compass: 'N,E,S,O', fresh: 'Neve fresca, cm al giorno', fresh_sub: 'a {a} · più chiaro: la previsione', fresh_24: '+{n} cm in 24 h', full: 'Bollettino completo', skiers: 'Distacco da uno sciatore', natural: 'Valanghe spontanee', quality: 'Qualità della neve', stability: 'Stabilità del manto', wind_top: 'Vento a {a}', wind_text: '{d}, fino a {s}', line_north: 'Neve continua, nord', line_south: 'Neve continua, sud', next_day: '{d}: {r}', valid: 'Bollettino valido fino a {d}', official: 'È un aiuto: leggi il bollettino ufficiale prima di uscire', ed_device: 'Massiccio', no_current: 'Nessun bollettino aggiornato', expand: 'Mostra la scheda completa', collapse: 'Torna alla vista compatta', ed_title: 'Titolo', ed_animations: 'Animazioni', ed_illustration_theme: 'Illustrazione', ed_auto: 'Automatica (segue il tema)', ed_day: 'Giorno', ed_night: 'Notte' },
  nl: { title: 'Sneeuw', none: 'Voeg eerst de integratie Snow toe', risk: 'Gevaar {n} van 5', bulletin: 'Lawinebulletin: {d}', off_season: 'Buiten het seizoen', season_over: 'Geen lawinebulletin in deze tijd van het jaar', loading: 'Nog geen bulletin', r1: 'Gering gevaar', r2: 'Matig gevaar', r3: 'Aanzienlijk gevaar', r4: 'Groot gevaar', r5: 'Zeer groot gevaar', above: '{r} boven {a}', below: '{n} eronder', depth: 'Sneeuwhoogte', slopes: 'Gevaarlijke hellingen', compass: 'N,O,Z,W', fresh: 'Verse sneeuw, cm per dag', fresh_sub: 'op {a} · lichter: de verwachting', fresh_24: '+{n} cm in 24 u', full: 'Volledig bulletin', skiers: 'Losgemaakt door een skiër', natural: 'Spontane lawines', quality: 'Kwaliteit van de sneeuw', stability: 'Stabiliteit van de sneeuw', wind_top: 'Wind op {a}', wind_text: '{d}, tot {s}', line_north: 'Aaneengesloten sneeuw, noord', line_south: 'Aaneengesloten sneeuw, zuid', next_day: '{d}: {r}', valid: 'Bulletin geldig tot {d}', official: 'Dit is een hulpmiddel: lees het officiële bulletin voor vertrek', ed_device: 'Massief', no_current: 'Geen actueel bulletin', expand: 'Volledige kaart tonen', collapse: 'Terug naar de compacte weergave', ed_title: 'Titel', ed_animations: 'Animaties', ed_illustration_theme: 'Illustratie', ed_auto: 'Automatisch (volgt het thema)', ed_day: 'Dag', ed_night: 'Nacht' },
  pt: { title: 'Neve', none: 'Adicione primeiro a integração Snow', risk: 'Risco {n} de 5', bulletin: 'Boletim de avalanches: {d}', off_season: 'Fora de época', season_over: 'Não há boletim de avalanches nesta altura do ano', loading: 'Ainda sem boletim', r1: 'Risco fraco', r2: 'Risco limitado', r3: 'Risco considerável', r4: 'Risco forte', r5: 'Risco muito forte', above: '{r} acima de {a}', below: '{n} abaixo', depth: 'Altura da neve', slopes: 'Encostas perigosas', compass: 'N,E,S,O', fresh: 'Neve fresca, cm por dia', fresh_sub: 'a {a} · mais claro: a previsão', fresh_24: '+{n} cm em 24 h', full: 'Boletim completo', skiers: 'Provocada por um esquiador', natural: 'Avalanches naturais', quality: 'Qualidade da neve', stability: 'Estabilidade do manto', wind_top: 'Vento a {a}', wind_text: '{d}, até {s}', line_north: 'Neve contínua, norte', line_south: 'Neve contínua, sul', next_day: '{d}: {r}', valid: 'Boletim válido até {d}', official: 'Isto é uma ajuda: leia o boletim oficial antes de sair', ed_device: 'Maciço', no_current: 'Sem boletim atual', expand: 'Mostrar o cartão completo', collapse: 'Voltar à vista compacta', ed_title: 'Título', ed_animations: 'Animações', ed_illustration_theme: 'Ilustração', ed_auto: 'Automática (segue o tema)', ed_day: 'Dia', ed_night: 'Noite' },
  pl: { title: 'Śnieg', none: 'Najpierw dodaj integrację Snow', risk: 'Stopień {n} z 5', bulletin: 'Komunikat lawinowy: {d}', off_season: 'Poza sezonem', season_over: 'O tej porze roku nie ma komunikatu lawinowego', loading: 'Jeszcze brak komunikatu', r1: 'Zagrożenie małe', r2: 'Zagrożenie umiarkowane', r3: 'Zagrożenie znaczne', r4: 'Zagrożenie duże', r5: 'Zagrożenie bardzo duże', above: '{r} powyżej {a}', below: '{n} poniżej', depth: 'Grubość śniegu', slopes: 'Niebezpieczne stoki', compass: 'N,E,S,W', fresh: 'Świeży śnieg, cm na dzień', fresh_sub: 'na {a} · jaśniej: prognoza', fresh_24: '+{n} cm w 24 h', full: 'Pełny komunikat', skiers: 'Wyzwolenie przez narciarza', natural: 'Lawiny samoistne', quality: 'Jakość śniegu', stability: 'Stabilność pokrywy', wind_top: 'Wiatr na {a}', wind_text: '{d}, do {s}', line_north: 'Ciągła pokrywa, północ', line_south: 'Ciągła pokrywa, południe', next_day: '{d}: {r}', valid: 'Komunikat ważny do {d}', official: 'To tylko pomoc: przed wyjściem przeczytaj oficjalny komunikat', ed_device: 'Masyw', no_current: 'Brak aktualnego komunikatu', expand: 'Pokaż pełną kartę', collapse: 'Wróć do widoku kompaktowego', ed_title: 'Tytuł', ed_animations: 'Animacje', ed_illustration_theme: 'Ilustracja', ed_auto: 'Automatycznie (zgodnie z motywem)', ed_day: 'Dzień', ed_night: 'Noc' },
  sr: { title: 'Снег', none: 'Прво додајте интеграцију за снег', risk: 'Степен {n} од 5', bulletin: 'Билтен о лавинама: {d}', off_season: 'Ван сезоне', season_over: 'У ово доба године нема билтена о лавинама', loading: 'Још нема билтена', r1: 'Мала опасност', r2: 'Умерена опасност', r3: 'Знатна опасност', r4: 'Велика опасност', r5: 'Врло велика опасност', above: '{r} изнад {a}', below: '{n} испод', depth: 'Дубина снега', slopes: 'Опасне падине', compass: 'С,И,Ј,З', fresh: 'Нов снег, центиметара дневно', fresh_sub: 'на {a} · светлије: прогноза', fresh_24: '+{n} cm за 24 h', full: 'Цео билтен', skiers: 'Покреће их скијаш', natural: 'Природне лавине', quality: 'Квалитет снега', stability: 'Стабилност снега', wind_top: 'Ветар на {a}', wind_text: '{d}, до {s}', line_north: 'Непрекидан снег, север', line_south: 'Непрекидан снег, југ', next_day: '{d}: {r}', valid: 'Билтен важи до {d}', official: 'Ово је помоћ: пре поласка прочитајте званични билтен', ed_device: 'Масив', no_current: 'Нема важећег билтена', expand: 'Прикажи целу картицу', collapse: 'Назад на сажети приказ', ed_title: 'Наслов', ed_animations: 'Анимације', ed_illustration_theme: 'Илустрација', ed_auto: 'Аутоматски (прати тему)', ed_day: 'Дан', ed_night: 'Ноћ' },
  ro: { title: 'Zăpadă', none: 'Adăugați mai întâi integrarea Snow', risk: 'Risc {n} din 5', bulletin: 'Buletin de avalanșe: {d}', off_season: 'În afara sezonului', season_over: 'Nu există buletin de avalanșe în această perioadă a anului', loading: 'Încă niciun buletin', r1: 'Risc redus', r2: 'Risc moderat', r3: 'Risc însemnat', r4: 'Risc mare', r5: 'Risc foarte mare', above: '{r} peste {a}', below: '{n} dedesubt', depth: 'Grosimea zăpezii', slopes: 'Pante periculoase', compass: 'N,E,S,V', fresh: 'Zăpadă proaspătă, cm pe zi', fresh_sub: 'la {a} · mai deschis: prognoza', fresh_24: '+{n} cm în 24 h', full: 'Buletin complet', skiers: 'Declanșată de un schior', natural: 'Avalanșe spontane', quality: 'Calitatea zăpezii', stability: 'Stabilitatea zăpezii', wind_top: 'Vânt la {a}', wind_text: '{d}, până la {s}', line_north: 'Zăpadă continuă, nord', line_south: 'Zăpadă continuă, sud', next_day: '{d}: {r}', valid: 'Buletin valabil până {d}', official: 'Este un ajutor: citiți buletinul oficial înainte de plecare', ed_device: 'Masiv', no_current: 'Niciun buletin actual', expand: 'Afișează cardul complet', collapse: 'Înapoi la vederea compactă', ed_title: 'Titlu', ed_animations: 'Animații', ed_illustration_theme: 'Ilustrație', ed_auto: 'Automat (urmează tema)', ed_day: 'Zi', ed_night: 'Noapte' },
  da: { title: 'Sne', none: 'Tilføj først integrationen Snow', risk: 'Fare {n} af 5', bulletin: 'Lavinebulletin: {d}', off_season: 'Uden for sæsonen', season_over: 'Ingen lavinebulletin på denne tid af året', loading: 'Endnu ingen bulletin', r1: 'Lille fare', r2: 'Moderat fare', r3: 'Betydelig fare', r4: 'Stor fare', r5: 'Meget stor fare', above: '{r} over {a}', below: '{n} under', depth: 'Snedybde', slopes: 'Farlige skråninger', compass: 'N,Ø,S,V', fresh: 'Nysne, cm pr. dag', fresh_sub: 'i {a} · lysere: prognosen', fresh_24: '+{n} cm på 24 t', full: 'Hele bulletinen', skiers: 'Udløst af en skiløber', natural: 'Naturlige laviner', quality: 'Sneens kvalitet', stability: 'Sneens stabilitet', wind_top: 'Vind i {a}', wind_text: '{d}, op til {s}', line_north: 'Sammenhængende sne, nord', line_south: 'Sammenhængende sne, syd', next_day: '{d}: {r}', valid: 'Bulletin gyldig til {d}', official: 'Dette er en hjælp: læs den officielle bulletin før turen', ed_device: 'Massiv', no_current: 'Ingen aktuel bulletin', expand: 'Vis hele kortet', collapse: 'Tilbage til den kompakte visning', ed_title: 'Titel', ed_animations: 'Animationer', ed_illustration_theme: 'Illustration', ed_auto: 'Automatisk (følger temaet)', ed_day: 'Dag', ed_night: 'Nat' },
  sv: { title: 'Snö', none: 'Lägg först till integrationen Snow', risk: 'Fara {n} av 5', bulletin: 'Lavinbulletin: {d}', off_season: 'Utanför säsongen', season_over: 'Ingen lavinbulletin vid den här tiden på året', loading: 'Ingen bulletin ännu', r1: 'Liten fara', r2: 'Måttlig fara', r3: 'Betydande fara', r4: 'Stor fara', r5: 'Mycket stor fara', above: '{r} över {a}', below: '{n} under', depth: 'Snödjup', slopes: 'Farliga sluttningar', compass: 'N,Ö,S,V', fresh: 'Nysnö, cm per dag', fresh_sub: 'på {a} · ljusare: prognosen', fresh_24: '+{n} cm på 24 h', full: 'Hela bulletinen', skiers: 'Utlöst av en skidåkare', natural: 'Naturliga laviner', quality: 'Snöns kvalitet', stability: 'Snötäckets stabilitet', wind_top: 'Vind på {a}', wind_text: '{d}, upp till {s}', line_north: 'Sammanhängande snö, norr', line_south: 'Sammanhängande snö, söder', next_day: '{d}: {r}', valid: 'Bulletinen gäller till {d}', official: 'Detta är ett stöd: läs den officiella bulletinen före turen', ed_device: 'Massiv', no_current: 'Ingen aktuell bulletin', expand: 'Visa hela kortet', collapse: 'Tillbaka till den kompakta vyn', ed_title: 'Titel', ed_animations: 'Animationer', ed_illustration_theme: 'Illustration', ed_auto: 'Automatiskt (följer temat)', ed_day: 'Dag', ed_night: 'Natt' },
  bg: { title: 'Сняг', none: 'Първо добавете интеграцията Snow', risk: 'Степен {n} от 5', bulletin: 'Лавинен бюлетин: {d}', off_season: 'Извън сезона', season_over: 'По това време на годината няма лавинен бюлетин', loading: 'Още няма бюлетин', r1: 'Ниска опасност', r2: 'Умерена опасност', r3: 'Значителна опасност', r4: 'Висока опасност', r5: 'Много висока опасност', above: '{r} над {a}', below: '{n} отдолу', depth: 'Дебелина на снега', slopes: 'Опасни склонове', compass: 'С,И,Ю,З', fresh: 'Нов сняг, см на ден', fresh_sub: 'на {a} · по-светло: прогнозата', fresh_24: '+{n} см за 24 ч', full: 'Целият бюлетин', skiers: 'Предизвикани от скиор', natural: 'Естествени лавини', quality: 'Качество на снега', stability: 'Стабилност на снега', wind_top: 'Вятър на {a}', wind_text: '{d}, до {s}', line_north: 'Непрекъснат сняг, север', line_south: 'Непрекъснат сняг, юг', next_day: '{d}: {r}', valid: 'Бюлетинът важи до {d}', official: 'Това е помощ: прочетете официалния бюлетин преди излизане', ed_device: 'Масив', no_current: 'Няма актуален бюлетин', expand: 'Покажи цялата карта', collapse: 'Обратно към компактния изглед', ed_title: 'Заглавие', ed_animations: 'Анимации', ed_illustration_theme: 'Илюстрация', ed_auto: 'Автоматично (според темата)', ed_day: 'Ден', ed_night: 'Нощ' },
  ru: { title: 'Снег', none: 'Сначала добавьте интеграцию Snow', risk: 'Уровень {n} из 5', bulletin: 'Лавинный бюллетень: {d}', off_season: 'Вне сезона', season_over: 'В это время года лавинного бюллетеня нет', loading: 'Бюллетеня пока нет', r1: 'Низкая опасность', r2: 'Умеренная опасность', r3: 'Значительная опасность', r4: 'Высокая опасность', r5: 'Очень высокая опасность', above: '{r} выше {a}', below: '{n} ниже', depth: 'Высота снега', slopes: 'Опасные склоны', compass: 'С,В,Ю,З', fresh: 'Свежий снег, см в день', fresh_sub: 'на {a} · светлее: прогноз', fresh_24: '+{n} см за 24 ч', full: 'Весь бюллетень', skiers: 'Сход из-за лыжника', natural: 'Самопроизвольные лавины', quality: 'Качество снега', stability: 'Устойчивость снега', wind_top: 'Ветер на {a}', wind_text: '{d}, до {s}', line_north: 'Сплошной снег, север', line_south: 'Сплошной снег, юг', next_day: '{d}: {r}', valid: 'Бюллетень действует до {d}', official: 'Это лишь помощь: перед выходом прочтите официальный бюллетень', ed_device: 'Массив', no_current: 'Нет актуального бюллетеня', expand: 'Показать полную карточку', collapse: 'Вернуться к компактному виду', ed_title: 'Заголовок', ed_animations: 'Анимации', ed_illustration_theme: 'Иллюстрация', ed_auto: 'Автоматически (по теме)', ed_day: 'День', ed_night: 'Ночь' },
  uk: { title: 'Сніг', none: 'Спершу додайте інтеграцію Snow', risk: 'Рівень {n} з 5', bulletin: 'Лавинний бюлетень: {d}', off_season: 'Поза сезоном', season_over: 'О цій порі року лавинного бюлетеня немає', loading: 'Бюлетеня ще немає', r1: 'Низька небезпека', r2: 'Помірна небезпека', r3: 'Значна небезпека', r4: 'Висока небезпека', r5: 'Дуже висока небезпека', above: '{r} вище {a}', below: '{n} нижче', depth: 'Висота снігу', slopes: 'Небезпечні схили', compass: 'Пн,Сх,Пд,Зх', fresh: 'Свіжий сніг, см на день', fresh_sub: 'на {a} · світліше: прогноз', fresh_24: '+{n} см за 24 год', full: 'Увесь бюлетень', skiers: 'Спричинені лижником', natural: 'Природні лавини', quality: 'Якість снігу', stability: 'Стійкість снігу', wind_top: 'Вітер на {a}', wind_text: '{d}, до {s}', line_north: 'Суцільний сніг, північ', line_south: 'Суцільний сніг, південь', next_day: '{d}: {r}', valid: 'Бюлетень діє до {d}', official: 'Це лише допомога: перед виходом прочитайте офіційний бюлетень', ed_device: 'Масив', no_current: 'Немає актуального бюлетеня', expand: 'Показати повну картку', collapse: 'Повернутися до компактного вигляду', ed_title: 'Заголовок', ed_animations: 'Анімації', ed_illustration_theme: 'Ілюстрація', ed_auto: 'Автоматично (за темою)', ed_day: 'День', ed_night: 'Ніч' },
  hu: { title: 'Hó', none: 'Előbb adja hozzá a Snow integrációt', risk: '{n}. fokozat az 5-ből', bulletin: 'Lavinajelentés: {d}', off_season: 'Szezonon kívül', season_over: 'Az évnek ebben a szakában nincs lavinajelentés', loading: 'Még nincs jelentés', r1: 'Alacsony veszély', r2: 'Mérsékelt veszély', r3: 'Jelentős veszély', r4: 'Nagy veszély', r5: 'Nagyon nagy veszély', above: '{r} {a} felett', below: 'alatta {n}', depth: 'Hóvastagság', slopes: 'Veszélyes lejtők', compass: 'É,K,D,Ny', fresh: 'Friss hó, cm naponta', fresh_sub: '{a} magasan · világosabb: előrejelzés', fresh_24: '+{n} cm 24 óra alatt', full: 'Teljes jelentés', skiers: 'Síelő által kiváltott', natural: 'Természetes lavinák', quality: 'A hó minősége', stability: 'A hótakaró stabilitása', wind_top: 'Szél {a} magasan', wind_text: '{d}, legfeljebb {s}', line_north: 'Összefüggő hó, észak', line_south: 'Összefüggő hó, dél', next_day: '{d}: {r}', valid: 'A jelentés érvényes: {d}', official: 'Ez csak segítség: indulás előtt olvassa el a hivatalos jelentést', ed_device: 'Hegység', no_current: 'Nincs érvényes jelentés', expand: 'A teljes kártya megjelenítése', collapse: 'Vissza a kompakt nézethez', ed_title: 'Cím', ed_animations: 'Animációk', ed_illustration_theme: 'Illusztráció', ed_auto: 'Automatikus (a témát követi)', ed_day: 'Nappal', ed_night: 'Éjszaka' },
  sk: { title: 'Sneh', none: 'Najprv pridajte integráciu Snow', risk: 'Stupeň {n} z 5', bulletin: 'Lavínový bulletin: {d}', off_season: 'Mimo sezóny', season_over: 'V tomto období roka nie je lavínový bulletin', loading: 'Zatiaľ žiadny bulletin', r1: 'Malé nebezpečenstvo', r2: 'Mierne nebezpečenstvo', r3: 'Zvýšené nebezpečenstvo', r4: 'Vysoké nebezpečenstvo', r5: 'Veľmi vysoké nebezpečenstvo', above: '{r} nad {a}', below: '{n} nižšie', depth: 'Výška snehu', slopes: 'Nebezpečné svahy', compass: 'S,V,J,Z', fresh: 'Nový sneh, cm za deň', fresh_sub: 'v {a} · svetlejšie: predpoveď', fresh_24: '+{n} cm za 24 h', full: 'Celý bulletin', skiers: 'Uvoľnenie lyžiarom', natural: 'Samovoľné lavíny', quality: 'Kvalita snehu', stability: 'Stabilita snehu', wind_top: 'Vietor v {a}', wind_text: '{d}, až {s}', line_north: 'Súvislý sneh, sever', line_south: 'Súvislý sneh, juh', next_day: '{d}: {r}', valid: 'Bulletin platí do {d}', official: 'Je to len pomôcka: pred túrou si prečítajte oficiálny bulletin', ed_device: 'Masív', no_current: 'Žiadny aktuálny bulletin', expand: 'Zobraziť celú kartu', collapse: 'Späť na kompaktné zobrazenie', ed_title: 'Názov', ed_animations: 'Animácie', ed_illustration_theme: 'Ilustrácia', ed_auto: 'Automaticky (podľa motívu)', ed_day: 'Deň', ed_night: 'Noc' },
  cs: { title: 'Sníh', none: 'Nejprve přidejte integraci Snow', risk: 'Stupeň {n} z 5', bulletin: 'Lavinový bulletin: {d}', off_season: 'Mimo sezónu', season_over: 'V tomto období roku není lavinový bulletin', loading: 'Zatím žádný bulletin', r1: 'Nízké nebezpečí', r2: 'Mírné nebezpečí', r3: 'Značné nebezpečí', r4: 'Vysoké nebezpečí', r5: 'Velmi vysoké nebezpečí', above: '{r} nad {a}', below: '{n} níže', depth: 'Výška sněhu', slopes: 'Nebezpečné svahy', compass: 'S,V,J,Z', fresh: 'Nový sníh, cm za den', fresh_sub: 'v {a} · světlejší: předpověď', fresh_24: '+{n} cm za 24 h', full: 'Celý bulletin', skiers: 'Uvolnění lyžařem', natural: 'Samovolné laviny', quality: 'Kvalita sněhu', stability: 'Stabilita sněhu', wind_top: 'Vítr v {a}', wind_text: '{d}, až {s}', line_north: 'Souvislý sníh, sever', line_south: 'Souvislý sníh, jih', next_day: '{d}: {r}', valid: 'Bulletin platí do {d}', official: 'Je to jen pomůcka: před túrou si přečtěte oficiální bulletin', ed_device: 'Masiv', no_current: 'Žádný aktuální bulletin', expand: 'Zobrazit celou kartu', collapse: 'Zpět na kompaktní zobrazení', ed_title: 'Název', ed_animations: 'Animace', ed_illustration_theme: 'Ilustrace', ed_auto: 'Automaticky (podle motivu)', ed_day: 'Den', ed_night: 'Noc' },
  sl: { title: 'Sneg', none: 'Najprej dodajte integracijo Snow', risk: 'Stopnja {n} od 5', bulletin: 'Bilten o plazovih: {d}', off_season: 'Zunaj sezone', season_over: 'V tem letnem času ni biltena o plazovih', loading: 'Biltena še ni', r1: 'Majhna nevarnost', r2: 'Zmerna nevarnost', r3: 'Znatna nevarnost', r4: 'Velika nevarnost', r5: 'Zelo velika nevarnost', above: '{r} nad {a}', below: '{n} spodaj', depth: 'Višina snega', slopes: 'Nevarna pobočja', compass: 'S,V,J,Z', fresh: 'Nov sneg, cm na dan', fresh_sub: 'na {a} · svetleje: napoved', fresh_24: '+{n} cm v 24 h', full: 'Celoten bilten', skiers: 'Sproži jih smučar', natural: 'Naravni plazovi', quality: 'Kakovost snega', stability: 'Stabilnost snega', wind_top: 'Veter na {a}', wind_text: '{d}, do {s}', line_north: 'Sklenjen sneg, sever', line_south: 'Sklenjen sneg, jug', next_day: '{d}: {r}', valid: 'Bilten velja do {d}', official: 'To je le pomoč: pred turo preberite uradni bilten', ed_device: 'Masiv', no_current: 'Ni veljavnega biltena', expand: 'Prikaži celotno kartico', collapse: 'Nazaj na strnjen pogled', ed_title: 'Naslov', ed_animations: 'Animacije', ed_illustration_theme: 'Ilustracija', ed_auto: 'Samodejno (po temi)', ed_day: 'Dan', ed_night: 'Noč' },
  lv: { title: 'Sniegs', none: 'Vispirms pievienojiet integrāciju Snow', risk: '{n}. pakāpe no 5', bulletin: 'Lavīnu biļetens: {d}', off_season: 'Ārpus sezonas', season_over: 'Šajā gadalaikā nav lavīnu biļetena', loading: 'Vēl nav biļetena', r1: 'Zema bīstamība', r2: 'Mērena bīstamība', r3: 'Ievērojama bīstamība', r4: 'Augsta bīstamība', r5: 'Ļoti augsta bīstamība', above: '{r} virs {a}', below: '{n} zemāk', depth: 'Sniega biezums', slopes: 'Bīstamas nogāzes', compass: 'Z,A,D,R', fresh: 'Svaigs sniegs, cm dienā', fresh_sub: '{a} augstumā · gaišāk: prognoze', fresh_24: '+{n} cm 24 h', full: 'Viss biļetens', skiers: 'Izraisa slēpotājs', natural: 'Dabiskas lavīnas', quality: 'Sniega kvalitāte', stability: 'Sniega stabilitāte', wind_top: 'Vējš {a} augstumā', wind_text: '{d}, līdz {s}', line_north: 'Vienlaidu sniegs, ziemeļi', line_south: 'Vienlaidu sniegs, dienvidi', next_day: '{d}: {r}', valid: 'Biļetens derīgs līdz {d}', official: 'Tas ir palīgs: pirms došanās izlasiet oficiālo biļetenu', ed_device: 'Masīvs', no_current: 'Nav aktuāla biļetena', expand: 'Rādīt pilnu karti', collapse: 'Atpakaļ uz kompakto skatu', ed_title: 'Virsraksts', ed_animations: 'Animācijas', ed_illustration_theme: 'Ilustrācija', ed_auto: 'Automātiski (pēc tēmas)', ed_day: 'Diena', ed_night: 'Nakts' },
  el: { title: 'Χιόνι', none: 'Προσθέστε πρώτα την ενσωμάτωση Snow', risk: 'Βαθμός {n} από 5', bulletin: 'Δελτίο χιονοστιβάδων: {d}', off_season: 'Εκτός εποχής', season_over: 'Δεν υπάρχει δελτίο χιονοστιβάδων αυτή την εποχή', loading: 'Δεν υπάρχει ακόμη δελτίο', r1: 'Χαμηλός κίνδυνος', r2: 'Μέτριος κίνδυνος', r3: 'Σημαντικός κίνδυνος', r4: 'Υψηλός κίνδυνος', r5: 'Πολύ υψηλός κίνδυνος', above: '{r} πάνω από {a}', below: '{n} χαμηλότερα', depth: 'Ύψος χιονιού', slopes: 'Επικίνδυνες πλαγιές', compass: 'Β,Α,Ν,Δ', fresh: 'Φρέσκο χιόνι, cm ανά ημέρα', fresh_sub: 'στα {a} · πιο ανοιχτό: η πρόγνωση', fresh_24: '+{n} cm σε 24 ώρες', full: 'Πλήρες δελτίο', skiers: 'Από σκιέρ', natural: 'Φυσικές χιονοστιβάδες', quality: 'Ποιότητα του χιονιού', stability: 'Σταθερότητα του χιονιού', wind_top: 'Άνεμος στα {a}', wind_text: '{d}, έως {s}', line_north: 'Συνεχές χιόνι, βορράς', line_south: 'Συνεχές χιόνι, νότος', next_day: '{d}: {r}', valid: 'Το δελτίο ισχύει έως {d}', official: 'Είναι βοήθημα: διαβάστε το επίσημο δελτίο πριν βγείτε', ed_device: 'Όγκος', no_current: 'Δεν υπάρχει ενημερωμένο δελτίο', expand: 'Εμφάνιση πλήρους κάρτας', collapse: 'Επιστροφή στη συμπαγή προβολή', ed_title: 'Τίτλος', ed_animations: 'Κινούμενα σχέδια', ed_illustration_theme: 'Εικονογράφηση', ed_auto: 'Αυτόματα (σύμφωνα με το θέμα)', ed_day: 'Ημέρα', ed_night: 'Νύχτα' },
  'sr-Latn': { title: 'Sneg', none: 'Prvo dodajte integraciju za sneg', risk: 'Stepen {n} od 5', bulletin: 'Bilten o lavinama: {d}', off_season: 'Van sezone', season_over: 'U ovo doba godine nema biltena o lavinama', loading: 'Još nema biltena', r1: 'Mala opasnost', r2: 'Umerena opasnost', r3: 'Znatna opasnost', r4: 'Velika opasnost', r5: 'Vrlo velika opasnost', above: '{r} iznad {a}', below: '{n} ispod', depth: 'Dubina snega', slopes: 'Opasne padine', compass: 'S,I,J,Z', fresh: 'Nov sneg, centimetara dnevno', fresh_sub: 'na {a} · svetlije: prognoza', fresh_24: '+{n} cm za 24 h', full: 'Ceo bilten', skiers: 'Pokreće ih skijaš', natural: 'Prirodne lavine', quality: 'Kvalitet snega', stability: 'Stabilnost snega', wind_top: 'Vetar na {a}', wind_text: '{d}, do {s}', line_north: 'Neprekidan sneg, sever', line_south: 'Neprekidan sneg, jug', next_day: '{d}: {r}', valid: 'Bilten važi do {d}', official: 'Ovo je pomoć: pre polaska pročitajte zvanični bilten', ed_device: 'Masiv', no_current: 'Nema važećeg biltena', expand: 'Prikaži celu karticu', collapse: 'Nazad na sažeti prikaz', ed_title: 'Naslov', ed_animations: 'Animacije', ed_illustration_theme: 'Ilustracija', ed_auto: 'Automatski (prati temu)', ed_day: 'Dan', ed_night: 'Noć' },
  'pt-BR': { title: 'Neve', none: 'Adicione primeiro a integração Snow', risk: 'Risco {n} de 5', bulletin: 'Boletim de avalanches: {d}', off_season: 'Fora de época', season_over: 'Não há boletim de avalanches nesta altura do ano', loading: 'Ainda sem boletim', r1: 'Risco fraco', r2: 'Risco limitado', r3: 'Risco considerável', r4: 'Risco forte', r5: 'Risco muito forte', above: '{r} acima de {a}', below: '{n} abaixo', depth: 'Altura da neve', slopes: 'Encostas perigosas', compass: 'N,E,S,O', fresh: 'Neve fresca, cm por dia', fresh_sub: 'a {a} · mais claro: a previsão', fresh_24: '+{n} cm em 24 h', full: 'Boletim completo', skiers: 'Provocada por um esquiador', natural: 'Avalanches naturais', quality: 'Qualidade da neve', stability: 'Estabilidade do manto', wind_top: 'Vento a {a}', wind_text: '{d}, até {s}', line_north: 'Neve contínua, norte', line_south: 'Neve contínua, sul', next_day: '{d}: {r}', valid: 'Boletim válido até {d}', official: 'Isto é uma ajuda: leia o boletim oficial antes de sair', ed_device: 'Maciço', no_current: 'Sem boletim atual', expand: 'Mostrar o cartão completo', collapse: 'Voltar à vista compacta', ed_title: 'Título', ed_animations: 'Animações', ed_illustration_theme: 'Ilustração', ed_auto: 'Automática (segue o tema)', ed_day: 'Dia', ed_night: 'Noite' },
};
const DOMAIN = 'snow';
const BADGE = 'snowflake';
const LANGUAGES = Object.keys(STRINGS);

function cardLanguage(hass) {
  const language = hass?.locale?.language || hass?.language || 'en';
  const base = language.split('-')[0];
  return STRINGS[language] ? language : LANGUAGES.includes(base) ? base : 'en';
}

function tr(hass, key, vars = {}) {
  const text = STRINGS[cardLanguage(hass)][key] ?? STRINGS.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const icon = (name) => `<ha-icon icon="mdi:${name}"></ha-icon>`;

// ── Numbers and dates ────────────────────────────────────────────────────────
// Bare "pt" is Brazilian for Intl, European Portuguese for Home Assistant.
const locale = (hass) => (cardLanguage(hass) === 'pt' ? 'pt-PT' : cardLanguage(hass));

function fmt(hass, value, digits = 0) {
  return new Intl.NumberFormat(locale(hass), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

function zone(hass) {
  return hass?.locale?.time_zone === 'local' ? undefined : hass?.config?.time_zone;
}

function day(hass, value, options = { day: 'numeric', month: 'long' }) {
  // A bare day has no time zone to convert.
  const bare = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(bare ? `${value}T12:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? String(value ?? '') : new Intl.DateTimeFormat(locale(hass), { ...options, timeZone: bare ? 'UTC' : zone(hass) }).format(date);
}


// ── Pieces ───────────────────────────────────────────────────────────────────
const tag = (text, level = 'na') => `<span class="pl ${level}"><span>${esc(text)}</span></span>`;
const disc = (name, level = 'na', dot = false) => `<span class="ci ${level}">${icon(name)}${dot ? '<b></b>' : ''}</span>`;
const act = (name, arg = '') => `data-act="${name}" data-arg="${esc(arg)}" data-k="${esc(`${name}-${arg}`)}"`;


// ── What the integration knows ───────────────────────────────────────────────
const DEFAULTS = { illustration_theme: 'auto', animations: true };
const editorFields = () => [{ name: 'device', selector: { device: { integration: DOMAIN } } }];
// The European avalanche danger scale: its colours are the same everywhere.
const DANGER = ['#8d9399', '#c7e86a', '#ffe22e', '#ff9a1f', '#e5342b', '#8d1d18'];
const LEVELS = ['na', 'ok', 'ok', 'wa', 'al', 'al'];
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

const metres = (hass, value) => `${fmt(hass, value)} m`;
const heading = (hass, code) => {
  const names = tr(hass, 'compass').split(',');
  return [...String(code || '')].map((letter) => names['NESW'.indexOf(letter)] ?? '').join('');
};
const riskTile = (n, size) => `<span class="rk" style="--s:${size}px;background:${DANGER[n] || DANGER[0]};color:${n > 3 ? '#fff' : '#1d1d1d'}">${n || '?'}</span>`;

function cardModel(hass, config) {
  const places = {};
  for (const e of Object.values(hass.entities || {})) if (e.platform === DOMAIN && e.translation_key && e.device_id) (places[e.device_id] ??= {})[e.translation_key] = e.entity_id;
  const device = places[config.device] ? config.device : config.device ? '' : Object.keys(places)[0];
  const own = places[device] || {};
  const b = hass.states?.[own.risk]?.attributes || {};
  const ready = b.season !== undefined && hass.states[own.risk].state !== 'unavailable';
  const days = b.fresh?.days || [];
  const issued = String(b.issued || '').slice(0, 10);
  const measured = days.filter((d) => d.date <= issued).at(-1);
  // An expired bulletin is not shown, even between two readings: an old risk is not a risk.
  const current = b.season && b.current !== false && !(Date.parse(b.valid_until) < Date.now());
  const low = Math.max(b.low || 0, b.low_later || 0);
  const high = Math.max(b.high || 0, b.high_later || 0);
  return {
    ids: Object.values(own),
    empty: !own.risk,
    ready,
    current,
    low,
    high,
    b,
    days,
    issued,
    snowed: measured?.max || 0,
    // Where the highest risk is: above the limit, below it, or everywhere.
    where: high && low && b.altitude && high > low,
    level: current ? LEVELS[b.risk] || 'na' : 'na',
    flags: current && measured?.max ? ['snow'] : [],
    title: hass.devices?.[device]?.name_by_user || hass.devices?.[device]?.name,
    status: !ready ? tr(hass, 'loading') : !b.season ? tr(hass, 'off_season') : !current ? tr(hass, 'no_current') : tr(hass, 'risk', { n: b.risk || '?' }),
    sub: current && b.issued ? tr(hass, 'bulletin', { d: day(hass, b.issued, { weekday: 'short', hour: 'numeric', minute: '2-digit' }) }) : '',
  };
}

const headline = (hass, m) => {
  const name = m.b.risk ? tr(hass, `r${m.b.risk}`) : tr(hass, 'risk', { n: '?' });
  return m.where ? tr(hass, 'above', { r: name, a: metres(hass, m.b.altitude) }) : name;
};

// A zone's risk, and what it becomes during the day: « 2→3 ».
const through = (now, later) => (later && later !== now ? `${now || '?'}→${later}` : `${now || '?'}`);

/** The mountain cut in two, north slopes on the left: the risk by altitude, the snow at each level. */
function mountain(hass, m) {
  const { b } = m;
  const snow = b.snow || {};
  const levels = snow.levels || [];
  const top = Math.max(b.top || 0, ...levels.map((l) => l[0] + 200), (b.altitude || 0) + 200, 1500);
  const bottom = Math.min(b.bottom ?? 500, 1000);
  const linear = (altitude) => 230 - ((altitude - bottom) / (top - bottom)) * 190;
  const split = b.altitude && m.high;
  // The limit and the snow line are moved a little when needed, so that the number of each zone always has its place.
  const limit = split ? Math.max(108, Math.min(180, linear(b.altitude))) : 40;
  const under = split && snow.north < b.altitude;
  const ground = snow.north ? Math.max(split && !under ? 72 : limit + 36, Math.min(split && !under ? limit : 222, linear(snow.north))) : 230;
  const knots = [[top, 40], split && [b.altitude, limit], snow.north && [snow.north, ground], [bottom, 230]].filter(Boolean).sort((p, q) => q[0] - p[0]);
  const y = (altitude) => {
    const i = Math.max(1, knots.findIndex((k) => k[0] <= altitude));
    const [[a1, y1], [a2, y2]] = [knots[i - 1], knots[i]];
    return Math.max(40, Math.min(230, a1 === a2 ? y1 : y1 + ((a1 - altitude) / (a1 - a2)) * (y2 - y1)));
  };
  const zone = (from, to, risk) => (to - from > 0 ? `<rect y="${from.toFixed(1)}" width="496" height="${(to - from).toFixed(1)}" fill="${DANGER[risk] || DANGER[0]}"/>` : '');
  const number = (from, to, risk) => (to - from > 28 ? `<g transform="translate(231 ${((from + to) / 2).toFixed(1)})"><rect x="${risk.length > 1 ? -30 : -17}" y="-14" width="${risk.length > 1 ? 60 : 34}" height="28" rx="7" fill="#fff"/><text y="6.500" font-size="19" font-weight="700" text-anchor="middle" fill="#1d1d1d">${risk}</text></g>` : '');
  const line = (at, text) => `<path d="M8 ${at.toFixed(1)}H488" stroke="var(--tx)" stroke-opacity=".55" stroke-dasharray="4 4"/><text x="10" y="${(at - 6).toFixed(1)}" class="o" font-size="12" font-weight="500">${esc(text)}</text>`;
  const lines = [split && line(limit, metres(hass, b.altitude)), snow.north && (!split || Math.abs(ground - limit) > 16) && line(ground, metres(hass, snow.north))].filter(Boolean).join('');
  const [north, , south] = tr(hass, 'compass').split(',');
  const depth = (value) => (Number.isFinite(value) ? fmt(hass, value) : '–');
  const depths = levels.map(([altitude, n, s]) => `<text x="488" y="${(y(altitude) + 4).toFixed(1)}" class="o" font-size="13" text-anchor="end"><tspan class="u">${esc(metres(hass, altitude))}</tspan>  <tspan font-weight="700">${esc(`${north} ${depth(n)} · ${south} ${depth(s)} cm`)}</tspan></text>`).join('');
  const label = m.where ? `${headline(hass, m)}, ${tr(hass, 'below', { n: through(b.low, b.low_later) })}` : headline(hass, m);
  return `<div class="mt"><svg role="img" aria-label="${esc(label)}" viewBox="0 0 496 230"><defs><clipPath id="mtn"><path d="M0 230L70 176L118 190L236 40L300 112L336 92L420 190L496 214V230Z"/></clipPath></defs>
    <rect width="496" height="230" fill="#7db7e0" fill-opacity=".2"/><g clip-path="url(#mtn)">${zone(split ? limit : 0, ground, m.low || b.risk)}${split ? zone(0, Math.min(limit, ground), m.high) : ''}<rect y="${ground.toFixed(1)}" width="496" height="230" fill="#7ea56c"/><path d="M236 40L300 112L336 92L420 190L496 214V230H236Z" fill="#000" fill-opacity=".1"/><path d="M236 40L214 68L228 76L238 66L252 78L262 69Z" fill="#fff"/></g>
    ${lines}${split ? number(72, limit, through(b.high, b.high_later)) + number(limit, ground, through(b.low, b.low_later)) : number(80, ground, through(b.low || b.risk, b.low_later))}${depths}${levels.length ? `<text x="488" y="22" font-size="12" fill="var(--mu)" text-anchor="end">${esc(tr(hass, 'depth'))}</text>` : ''}</svg></div>`;
}

/** The slopes to avoid, on a compass rose. */
function rose(hass, slopes) {
  const at = (r, degrees) => [58 + r * Math.cos((degrees * Math.PI) / 180), 58 + r * Math.sin((degrees * Math.PI) / 180)].map((v) => v.toFixed(1)).join(' ');
  const parts = COMPASS.map((code, i) => {
    const a = i * 45 - 90;
    const [x, y] = at(48, a).split(' ').map(Number);
    const text = i % 2 ? '' : `<text x="${x}" y="${y + 4}" font-size="11" font-weight="500" fill="var(--tx)" text-anchor="middle">${esc(heading(hass, code))}</text>`;
    return `<path d="M58 58L${at(38, a - 22.5)}A38 38 0 0 1 ${at(38, a + 22.5)}Z" fill="${slopes.includes(code) ? '#e06a00' : 'var(--trk)'}" stroke="var(--tl)" stroke-width="1.500"/>${text}`;
  });
  const label = `${tr(hass, 'slopes')}: ${slopes.map((code) => heading(hass, code)).join(', ') || '–'}`;
  return `<svg role="img" aria-label="${esc(label)}" width="116" height="116" viewBox="0 0 116 116">${parts.join('')}</svg>`;
}

const nextText = (hass, next) => tr(hass, 'next_day', { d: day(hass, next.date, { weekday: 'long' }), r: next.risk });

function freshBars(hass, m) {
  const most = Math.max(20, ...m.days.map((d) => d.max || 0));
  const step = 484 / m.days.length;
  const bars = m.days.map((d, i) => {
    const x = (i + 0.5) * step;
    const h = Math.max(2, ((d.max || 0) / most) * 54);
    const text = d.max === null ? '–' : d.min !== null && d.min !== d.max ? `${d.min}–${d.max}` : d.max;
    return `<rect x="${(x - 23).toFixed(1)}" y="${(78 - h).toFixed(1)}" width="46" height="${h.toFixed(1)}" rx="4" fill="#1e88e5" fill-opacity="${d.date <= m.issued ? 1 : 0.45}"/><text x="${x.toFixed(1)}" y="${(73 - h).toFixed(1)}" font-size="12" font-weight="700" fill="var(--tx)" text-anchor="middle">${esc(text)}</text><text x="${x.toFixed(1)}" y="94" font-size="11" fill="var(--mu)" text-anchor="middle">${esc(day(hass, d.date, { weekday: 'short' }))}</text>`;
  });
  return `<div class="tl"><div class="row sb wrap" style="gap:0 8px"><span class="nm">${esc(tr(hass, 'fresh'))}</span>${m.b.fresh.altitude ? `<span class="sm">${esc(tr(hass, 'fresh_sub', { a: metres(hass, m.b.fresh.altitude) }))}</span>` : ''}</div><svg role="img" aria-label="${esc(tr(hass, 'fresh'))}" viewBox="0 0 484 98" style="display:block;width:100%;margin-top:4px">${bars.join('')}</svg></div>`;
}

const official = (hass) => `<a href="https://meteofrance.com/meteo-montagne" target="_blank" rel="noreferrer">${esc(tr(hass, 'official'))}</a>`;

function bulletin(hass, m) {
  const { b } = m;
  const scale = [1, 2, 3, 4, 5].map((n) => `<span class="${n === b.risk ? 'on' : ''}" style="background:${DANGER[n]};color:${n > 3 ? '#fff' : '#1d1d1d'}">${n}</span>`).join('');
  const line = (name, level, title, text) => (text ? `<div class="row ${level}" style="gap:12px;align-items:flex-start">${disc(name, level)}<div class="col gr" style="gap:2px"><span class="nm">${esc(title)}</span><span class="sm tx">${esc(text)}</span></div></div>` : '');
  const wind = b.wind;
  const line2 = (name, value) => (value ? `<div class="tl col"><span class="sm">${esc(name)}</span><span class="bg">${esc(metres(hass, value))}</span></div>` : '');
  const lines = [
    line('ski', m.level, tr(hass, 'skiers'), b.skiers),
    line('terrain', m.level, tr(hass, 'natural'), b.natural),
    line('layers-outline', 'in', tr(hass, 'stability'), b.stability),
    line('snowflake', 'in', tr(hass, 'quality'), b.quality),
    wind ? line('weather-windy', 'na', tr(hass, 'wind_top', { a: metres(hass, wind.altitude) }), tr(hass, 'wind_text', { d: heading(hass, wind.direction), s: `${fmt(hass, wind.speed)} km/h` })) : '',
  ].join('');
  return `<div class="bod"><button class="lk" ${act('back')}>${icon('chevron-left')}${esc(tr(hass, 'full'))}</button>
    <div class="tl col" style="gap:10px"><div class="row sb"><span class="nm">${esc(headline(hass, m))}</span>${m.where ? `<span class="sm">${esc(tr(hass, 'below', { n: through(b.low, b.low_later) }))}</span>` : ''}</div><div class="scale">${scale}</div>${b.comment ? `<span class="sm">${esc(b.comment)}</span>` : ''}</div>
    ${lines ? `<div class="tl col" style="gap:14px;padding:14px">${lines}</div>` : ''}
    <div class="g2">${line2(tr(hass, 'line_north'), b.snow?.north)}${line2(tr(hass, 'line_south'), b.snow?.south)}</div>
    ${b.next?.risk ? `<div class="tl row" style="gap:12px">${riskTile(b.next.risk, 40)}<div class="col gr"><span class="nm">${esc(nextText(hass, { ...b.next, r: b.next.risk }))}</span><span class="sm">${esc([b.next.text, b.next.comment].filter(Boolean).join(' · '))}</span></div></div>` : ''}
    <span class="sm" style="padding:0 2px">${b.valid_until ? `${esc(tr(hass, 'valid', { d: day(hass, b.valid_until, { weekday: 'long', hour: 'numeric', minute: '2-digit' }) }))}. ` : ''}${official(hass)}</span></div>`;
}

function cardBody(hass, m, _config, ui) {
  const { b } = m;
  if (!m.ready || !b.season) return `<div class="bod"><div class="hint">${esc(tr(hass, m.ready ? 'season_over' : 'loading'))}${b.message ? `<br><span class="sm">${esc(b.message)}</span>` : ''}</div></div>`;
  if (!m.current) return `<div class="bod"><div class="hint">${esc(tr(hass, 'no_current'))}. ${official(hass)}</div></div>`;
  if (ui.open) return bulletin(hass, m);
  const tags = [b.next?.risk && tag(nextText(hass, b.next), LEVELS[b.next.risk]), m.snowed && tag(tr(hass, 'fresh_24', { n: m.snowed }), 'in')].filter(Boolean).join('');
  return `<div class="bod">${mountain(hass, m)}
    <div class="sl"><div class="tl" style="display:grid;place-items:center;padding:6px">${rose(hass, b.slopes || [])}</div><button class="tl col" ${act('open', 'bulletin')} style="gap:6px"><span class="row"><span class="nm gr">${esc(b.headline || headline(hass, m))}</span>${icon('chevron-right')}</span><span class="sm">${esc(b.skiers || b.comment)}</span>${tags ? `<span class="row wrap">${tags}</span>` : ''}</button></div>
    ${m.days.length ? freshBars(hass, m) : ''}</div>`;
}

function miniBody(hass, m) {
  const { b } = m;
  if (!m.ready || !m.current) return '';
  return `<div class="mi">${riskTile(b.risk, 26)}<span class="nm gr">${esc(headline(hass, m))}</span>${m.snowed ? tag(`+${m.snowed} cm`, 'in') : ''}</div>`;
}

function cardAct() {}

const MORE_STYLES = `
  .rk { flex: none; display: grid; place-items: center; width: var(--s); height: var(--s); border-radius: 8px; font-size: calc(var(--s) * .55); font-weight: 700; }
  .mt { border-radius: 10px; overflow: hidden; background: var(--tl); } .mt svg { display: block; width: 100%; }
  .o { fill: var(--tx); stroke: var(--tl); stroke-width: 4px; paint-order: stroke; } .u { font-size: 11px; }
  .sl { display: grid; grid-template-columns: 136px minmax(0, 1fr); gap: 8px; } .sl button { display: flex; flex-direction: column; } .tx { white-space: pre-line; }
  .scale { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; align-items: center; } .scale span { height: 30px; border-radius: 6px; display: grid; place-items: center; font-size: 14px; font-weight: 700; opacity: .55; }
  .scale .on { height: 44px; font-size: 22px; opacity: 1; box-shadow: 0 0 0 2.5px var(--tx); } .bod a { color: inherit; }
  .scene .flakes { display: none; } .f-snow .scene .flakes { display: inline; animation: fall 8s linear infinite; } @keyframes fall { to { transform: translateY(78px); } }
  @container (max-width: 340px) { .sl { grid-template-columns: minmax(0, 1fr); } .o { font-size: 17px; } .u { display: none; } }
`;

// ── Illustration ─────────────────────────────────────────────────────────────
// The header's scene in a 520 × 80 box and its strip of ground; `.n` shows at night only, `.d` by day only, and `.f-…` with
// a flag of the model (MORE_STYLES).
const SCENE = `<path d="M210 80L268 34L292 52L330 14L372 56L404 30L450 66L480 44L520 74V80Z" fill="#a5bdd4"/><path d="M330 14L313 30L322 34L330 28L340 36L347 31ZM268 34L256 43L264 45L270 41L280 43ZM404 30L392 41L402 42L408 38L418 41Z" fill="#fff"/><path d="M250 80L352 40L420 62L520 48V80Z" fill="#d7e6f2"/><path d="M280 80Q360 54 430 68T520 62V80Z" fill="#fff"/><path d="M300 78Q352 62 380 78" stroke="#c4d6e6" stroke-width="1.500" fill="none"/><path d="M262 58L516 10" stroke="#3f4f5f" stroke-width="1.300"/><path d="M398 80L400 30H406L408 80Z" fill="#6b7b89"/><rect x="393" y="28" width="20" height="4" rx="2" fill="#4c5b68"/><path d="M326 45.9V51.9" stroke="#3f4f5f" stroke-width="1.500"/><rect x="317" y="51.9" width="18" height="14" rx="4" fill="#e2483d"/><rect x="319" y="53.9" width="14" height="6" rx="1.500" fill="#e6f4fb"/><path d="M452 22.1V28.1" stroke="#3f4f5f" stroke-width="1.500"/><rect x="443" y="28.1" width="18" height="14" rx="4" fill="#f2b134"/><rect x="445" y="30.1" width="14" height="6" rx="1.500" fill="#e6f4fb"/><g transform="translate(290 80) scale(0.62)"><rect x="-1.5" y="-4" width="3" height="4" fill="#6d4c35"/><path d="M0-30L7-18H4L9-10H5L11-3H-11L-5-10H-9L-4-18H-7Z" fill="#2f6b4b"/><path d="M0-30L4-23Q0-21-4-23ZM5-17L9-10Q3-12 0-10Q-4-13-9-10L-5-17Q0-14 5-17Z" fill="#fff"/></g><g transform="translate(302 80) scale(0.8)"><rect x="-1.5" y="-4" width="3" height="4" fill="#6d4c35"/><path d="M0-30L7-18H4L9-10H5L11-3H-11L-5-10H-9L-4-18H-7Z" fill="#2f6b4b"/><path d="M0-30L4-23Q0-21-4-23ZM5-17L9-10Q3-12 0-10Q-4-13-9-10L-5-17Q0-14 5-17Z" fill="#fff"/></g><g transform="translate(425 80) scale(0.78)"><rect x="-1.5" y="-4" width="3" height="4" fill="#6d4c35"/><path d="M0-30L7-18H4L9-10H5L11-3H-11L-5-10H-9L-4-18H-7Z" fill="#2f6b4b"/><path d="M0-30L4-23Q0-21-4-23ZM5-17L9-10Q3-12 0-10Q-4-13-9-10L-5-17Q0-14 5-17Z" fill="#fff"/></g><g transform="translate(438 80) scale(1)"><rect x="-1.5" y="-4" width="3" height="4" fill="#6d4c35"/><path d="M0-30L7-18H4L9-10H5L11-3H-11L-5-10H-9L-4-18H-7Z" fill="#2f6b4b"/><path d="M0-30L4-23Q0-21-4-23ZM5-17L9-10Q3-12 0-10Q-4-13-9-10L-5-17Q0-14 5-17Z" fill="#fff"/></g><g transform="translate(508 80) scale(0.95)"><rect x="-1.5" y="-4" width="3" height="4" fill="#6d4c35"/><path d="M0-30L7-18H4L9-10H5L11-3H-11L-5-10H-9L-4-18H-7Z" fill="#2f6b4b"/><path d="M0-30L4-23Q0-21-4-23ZM5-17L9-10Q3-12 0-10Q-4-13-9-10L-5-17Q0-14 5-17Z" fill="#fff"/></g><g transform="translate(472 80)"><rect x="-19" y="-19" width="38" height="19" fill="#9a6a43"/><path d="M-19-14H19M-19-9H19M-19-4H19" stroke="#7d5232" stroke-width="1"/><rect x="-20" y="-6" width="40" height="6" fill="#a9afb4"/><path d="M-25-17L0-35L25-17L21-15L0-30L-21-15Z" fill="#6b4327"/><path d="M-26-18L0-38L26-18Q14-23 0-33Q-14-23-26-18Z" fill="#fff"/><rect x="-14" y="-16" width="8" height="8" fill="#ffdc86" stroke="#6b4327"/><rect x="6" y="-16" width="8" height="8" fill="#ffdc86" stroke="#6b4327"/><rect x="-4" y="-12" width="8" height="12" fill="#5b3a22"/><rect x="11" y="-37" width="5" height="10" fill="#8b9197"/></g><g transform="translate(362 70) rotate(12)"><path d="M-14 3H13Q16 3 17 0" stroke="#d23a2d" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M-3 2L2-3L-1-9" stroke="#22395a" stroke-width="3.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-1-9L4-15" stroke="#1e88e5" stroke-width="5" stroke-linecap="round"/><path d="M3-13L9-10M9-10L2 2" stroke="#33475c" stroke-width="1.300"/><circle cx="6" cy="-19" r="3.400" fill="#e5b48c"/><path d="M2.500-20A3.600 3.600 0 0 1 9.500-20Z" fill="#d23a2d"/></g><g class="flakes"><circle cx="236" cy="5" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="297" cy="42" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="358" cy="1" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="419" cy="38" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="480" cy="75" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="257" cy="34" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="318" cy="71" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="379" cy="30" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="440" cy="67" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="501" cy="26" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="278" cy="63" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="339" cy="22" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="400" cy="59" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="461" cy="18" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="238" cy="55" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="299" cy="14" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="360" cy="51" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="421" cy="10" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="482" cy="47" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="259" cy="6" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="320" cy="43" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="381" cy="2" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="442" cy="39" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="503" cy="76" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="280" cy="35" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="341" cy="72" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="402" cy="31" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="463" cy="68" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="240" cy="27" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="301" cy="64" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="362" cy="23" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="423" cy="60" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="484" cy="19" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="261" cy="56" r="1.0" fill="#fff" fill-opacity=".95"/><g transform="translate(0 -78)"><circle cx="236" cy="5" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="297" cy="42" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="358" cy="1" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="419" cy="38" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="480" cy="75" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="257" cy="34" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="318" cy="71" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="379" cy="30" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="440" cy="67" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="501" cy="26" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="278" cy="63" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="339" cy="22" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="400" cy="59" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="461" cy="18" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="238" cy="55" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="299" cy="14" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="360" cy="51" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="421" cy="10" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="482" cy="47" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="259" cy="6" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="320" cy="43" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="381" cy="2" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="442" cy="39" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="503" cy="76" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="280" cy="35" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="341" cy="72" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="402" cy="31" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="463" cy="68" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="240" cy="27" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="301" cy="64" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="362" cy="23" r="1.0" fill="#fff" fill-opacity=".95"/><circle cx="423" cy="60" r="1.45" fill="#fff" fill-opacity=".95"/><circle cx="484" cy="19" r="1.9" fill="#fff" fill-opacity=".95"/><circle cx="261" cy="56" r="1.0" fill="#fff" fill-opacity=".95"/></g></g>`;
const GROUND = `<rect y="80" width="520" height="10" fill="#f2f8fc"/><path d="M0 81Q20 77 40 81T80 81T120 81T160 81T200 81T240 81T280 81T320 81T360 81T400 81T440 81T480 81T520 81" fill="#f2f8fc" stroke="#c3d8e8" stroke-width="1"/><circle cx="9" cy="86" r="1" fill="#b5cfe2"/><circle cx="35" cy="87" r="1" fill="#b5cfe2"/><circle cx="61" cy="86" r="1" fill="#b5cfe2"/><circle cx="87" cy="87" r="1" fill="#b5cfe2"/><circle cx="113" cy="86" r="1" fill="#b5cfe2"/><circle cx="139" cy="87" r="1" fill="#b5cfe2"/><circle cx="165" cy="86" r="1" fill="#b5cfe2"/><circle cx="191" cy="87" r="1" fill="#b5cfe2"/><circle cx="217" cy="86" r="1" fill="#b5cfe2"/><circle cx="243" cy="87" r="1" fill="#b5cfe2"/><circle cx="269" cy="86" r="1" fill="#b5cfe2"/><circle cx="295" cy="87" r="1" fill="#b5cfe2"/><circle cx="321" cy="86" r="1" fill="#b5cfe2"/><circle cx="347" cy="87" r="1" fill="#b5cfe2"/><circle cx="373" cy="86" r="1" fill="#b5cfe2"/><circle cx="399" cy="87" r="1" fill="#b5cfe2"/><circle cx="425" cy="86" r="1" fill="#b5cfe2"/><circle cx="451" cy="87" r="1" fill="#b5cfe2"/><circle cx="477" cy="86" r="1" fill="#b5cfe2"/><circle cx="503" cy="87" r="1" fill="#b5cfe2"/>`;

// ── Header pill ──────────────────────────────────────────────────────────────
// The status pill's place, decided by measurement after each render and each new width (the same rule on every card): on
// the title row, right after the title, only when the whole title and the pill's whole label fit there; otherwise on its
// own line under the subtitle. When the label is still cut there, or the text leaves the banner, the pill keeps its dot
// alone (its label stays in title and aria-label).
const textWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const placePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute('data-wrap');
  head.removeAttribute('data-dot');
  const chip = row.querySelector(':scope > .bpill');
  const text = chip?.querySelector('.bpt');
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector('.title');
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? textWidth(name) + gap : 0;
  if (title + chip.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute('data-wrap', '');
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (textWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute('data-wrap');
    head.setAttribute('data-dot', '');
  }
};

// ── In-place redraw ──
// Home Assistant sets `hass` on every state change of the house. Rewriting the card's whole content then (innerHTML)
// replaces every node: <ha-icon> comes back empty until its own update, the animations start over, the scroll of an
// inner list goes back to the top, a hover or a focus is lost. rcMorph brings the nodes in place in line with the new
// markup instead: same node, text and attributes updated; an item is matched by its key (data-id, data-entity,
// data-key, data-area, data-scene, data-k), the rest by position and tag. What the card's script adds itself after
// drawing is kept: the nodes marked data-rc-own, left where it put them.
const rcIsOwn = (n) => n?.nodeType === 1 && n.hasAttribute("data-rc-own");
const RC_KEYS = ["data-id", "data-entity", "data-key", "data-area", "data-scene", "data-k"];
const rcKeyOf = (n) => {
  if (n.nodeType !== 1) return null;
  for (const k of RC_KEYS) {
    const v = n.getAttribute(k);
    if (v != null) return `${k}=${v}`;
  }
  return null;
};

// A listener of a drawn node. The card binds its nodes again after each drawing: a node kept in place first loses the
// listeners of the drawing before (rcUnbind), or one tap would run them all.
const rcOn = (el, type, listener, options) => {
  if (!el) return;
  (el.rcBound ??= []).push([type, listener, options]);
  el.addEventListener(type, listener, options);
};
const rcUnbind = (el) => {
  for (const bound of el.rcBound || []) el.removeEventListener(...bound);
  el.rcBound = undefined;
};

// A form control shows the value of the new markup, but a text being typed is left alone.
const rcSyncControl = (a, b) => {
  if (a.nodeName === "SELECT") {
    if (a.value !== b.value) a.value = b.value;
  } else if (a.nodeName === "INPUT" || a.nodeName === "TEXTAREA") {
    if (a.type === "checkbox" || a.type === "radio") a.checked = b.checked;
    else if (a.value !== b.value && (a.type === "range" || a.getRootNode().activeElement !== a)) a.value = b.value;
  }
};

const rcPatchNode = (a, b) => {
  if (a.nodeType !== 1) {
    if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue;
    return;
  }
  rcUnbind(a);
  for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  // A custom element drawn empty fills itself: what it holds is its own.
  if (b.childNodes.length || !a.localName.includes("-")) rcMorphChildren(a, b);
  rcSyncControl(a, b);
};

// A key only counts when it is unique among the siblings (three buttons of one device share its data-entity): the
// others are matched by position and tag.
const rcUniqueKeys = (nodes) => {
  const seen = new Map();
  const name = (n) => {
    const k = rcKeyOf(n);
    return k == null ? null : `${n.nodeName}|${k}`;
  };
  for (const n of nodes) seen.set(name(n), (seen.get(name(n)) ?? 0) + 1);
  return (n) => (seen.get(name(n)) === 1 ? name(n) : null);
};

const rcMorphChildren = (from, to) => {
  const old = [...from.childNodes].filter((n) => !rcIsOwn(n));
  const fresh = [...to.childNodes];
  const oldKey = rcUniqueKeys(old);
  const newKey = rcUniqueKeys(fresh);
  const keyed = new Map(old.map((n) => [oldKey(n), n]));
  const used = new Set();
  let cursor = 0;
  let prev = null;
  for (const n of fresh) {
    const k = newKey(n);
    let match = k == null ? null : keyed.get(k);
    if (k == null) {
      while (cursor < old.length && (used.has(old[cursor]) || oldKey(old[cursor]) != null)) cursor++;
      if (old[cursor]?.nodeName === n.nodeName) match = old[cursor++];
    }
    if (match) {
      used.add(match);
      rcPatchNode(match, n);
    } else match = n;
    // Where it goes: right after the previous node, the card's own nodes staying where they are.
    let ref = prev ? prev.nextSibling : from.firstChild;
    while (rcIsOwn(ref)) ref = ref.nextSibling;
    if (ref !== match) from.insertBefore(match, ref);
    prev = match;
  }
  for (const n of old) if (!used.has(n) && n.parentNode === from) n.remove();
};

// `el`'s content brought in line with `html`, in place (see above); a plain rewrite where there is no DOM to morph.
const rcMorph = (el, html) => {
  const next = document.createElement("template");
  if (!el.childNodes || !next.content) {
    el.innerHTML = html;
    return;
  }
  next.innerHTML = html;
  rcMorphChildren(el, next.content);
};

// ── Card ─────────────────────────────────────────────────────────────────────
class SnowCard extends HTMLElement {
  static mini = false;

  static getConfigElement() {
    return document.createElement('snow-card-editor');
  }

  static getStubConfig() {
    return {};
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // What is open in the card: nothing to start with.
    this._ui = {};
    this._onOutside = (event) => {
      if (event.composedPath().includes(this) || (!this._zoomed && !Object.keys(this._ui).length)) return;
      this._fold();
    };
    this._onKey = (event) => {
      if (event.key === 'Escape' && Object.keys(this._ui).length) this._show({});
    };
  }

  setConfig(config) {
    this._config = { ...config };
    this._draw();
  }

  set hass(hass) {
    const before = this._hass;
    this._hass = hass;
    // Home Assistant sends every state of the home: only the ones the card shows are looked at.
    const same = before && this._ids && ['entities', 'devices', 'themes', 'locale', 'language', 'config', 'user'].every((key) => before[key] === hass[key]);
    if (same && this._ids.every((id) => before.states?.[id] === hass.states?.[id])) return;
    this._render();
  }

  getCardSize() {
    return this._compact ? 3 : 9;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  connectedCallback() {
    document.addEventListener('click', this._onOutside);
    window.addEventListener?.('keydown', this._onKey);
    // The times shown ("in 9 days", "2 hours ago") move on.
    this._clock = setInterval(() => this._hass && this._render(), 60000);
    // The page's font can come after the first drawing: the title is wider with it, the pill is placed again.
    this._onFonts ??= () => this._fitPill();
    document.fonts?.addEventListener?.('loadingdone', this._onFonts);
    if (typeof ResizeObserver !== 'function') return;
    this._resize ??= new ResizeObserver((entries) => {
      const { width } = entries.at(-1).contentRect;
      if (width === this._width) return;
      this._width = width;
      cancelAnimationFrame(this._frame);
      this._frame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this._onOutside);
    window.removeEventListener?.('keydown', this._onKey);
    document.fonts?.removeEventListener?.('loadingdone', this._onFonts);
    clearInterval(this._clock);
    this._resize?.disconnect();
    this._width = undefined;
    this._fold();
  }

  get _compact() {
    return this.constructor.mini && !this._zoomed;
  }

  _fold() {
    this._zoomed = false;
    this._show({});
  }

  /** Opens something in the card (`{}`: nothing). */
  _show(ui) {
    this._ui = ui;
    this._draw();
  }

  _night() {
    const theme = this._config.illustration_theme;
    return theme === 'night' || (theme !== 'day' && Boolean(this._hass.themes?.darkMode));
  }

  // After a drawing: Home Assistant's ha-card draws itself a moment after it is created, nothing has a size before.
  _fitDrawn() {
    const drawn = this.shadowRoot.querySelector?.('ha-card')?.updateComplete;
    if (drawn?.then) drawn.then(() => this._fitPill());
    else this._fitPill();
  }

  _fitPill() {
    for (const banner of this.shadowRoot.querySelectorAll?.('.banner') || []) placePill(banner, banner.querySelector('.trow'), banner.querySelector('.gnd'));
  }

  _draw() {
    this._sig = null;
    this._render();
  }

  // Writes the card in place (see rcMorph): the nodes stay, so the page keeps its scroll position, the card its
  // animations and its focus.
  _fill(html) {
    rcMorph(this.shadowRoot, html);
  }

  _render() {
    // A form being filled is not drawn again under the fingers.
    if (!this._config || !this._hass || (this._ui.form && this._sig)) return;
    const hass = this._hass;
    const model = cardModel(hass, this._config);
    this._ids = model.ids;
    const night = this._night();
    const dark = Boolean(hass.themes?.darkMode);
    const body = this._compact ? miniBody(hass, model, this._config) : model.empty ? `<div class="bod"><div class="hint">${esc(tr(hass, 'none'))}</div></div>` : cardBody(hass, model, this._config, this._ui);
    const html = `<style>${STYLES}</style><ha-card class="${dark ? 'dk' : 'lt'}">${this._banner(model, night)}${body}</ha-card>`;
    if (html === this._sig) return;
    this._sig = html;
    const active = this.shadowRoot.activeElement?.dataset?.k;
    this._fill(html);
    this._bind(active);
    this._fitDrawn();
  }

  _banner(model, night) {
    const hass = this._hass;
    const name = this._config.title || model.title || tr(hass, 'title');
    const label = esc(tr(hass, this._zoomed ? 'collapse' : 'expand'));
    const zoom = this.constructor.mini ? `<button class="zoom" title="${label}" aria-label="${label}" aria-expanded="${Boolean(this._zoomed)}" data-k="zoom">${icon(this._zoomed ? 'arrow-collapse' : 'arrow-expand')}</button>` : '';
    return `<div class="banner ${model.level}${night ? ' night' : ''}${(model.flags || []).map((flag) => ` f-${flag}`).join('')}"><svg class="scene" viewBox="0 0 520 80" aria-hidden="true">${SCENE}</svg><svg class="gnd" viewBox="0 0 520 10" aria-hidden="true">${[0, -520, -1040].map((x) => `<g transform="translate(${x} -80)">${GROUND}</g>`).join('')}</svg>
      <div class="head"><div class="badge">${icon(BADGE)}</div><div class="tt"><div class="trow"><div class="title">${esc(name)}</div><span class="bpill" title="${esc(model.status)}" aria-label="${esc(model.status)}"><span class="bdot"></span><span class="bpt">${esc(model.status)}</span></span></div>${model.sub ? `<div class="subt" title="${esc(model.sub)}">${esc(model.sub)}</div>` : ''}</div></div>${zoom}</div>`;
  }

  _bind(active) {
    const root = this.shadowRoot;
    for (const el of root.querySelectorAll?.('[data-act]') || []) rcOn(el, 'click', (event) => this._act(el.dataset.act, el.dataset.arg, el, event));
    rcOn(root.querySelector?.('.zoom'), 'click', () => {
      this._zoomed = !this._zoomed;
      this._show({});
    });
    rcOn(root.querySelector?.('form'), 'submit', (event) => {
      event.preventDefault();
      this._act('submit', event.target.dataset.form, event.target, event);
    });
    if (active) root.querySelector?.(`[data-k="${CSS.escape(active)}"]`)?.focus({ preventScroll: true });
  }

  _act(name, arg, el, event) {
    if (name === 'more') this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: arg } }));
    else if (name === 'back') this._show({});
    else if (name === 'open') this._show(this._ui.open === arg ? {} : { open: arg });
    else cardAct(this, name, arg, el, event);
  }
}

class SnowMiniCard extends SnowCard {
  static mini = true;
}

// ── Editor ───────────────────────────────────────────────────────────────────
class SnowCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
  }

  _update() {
    const hass = this._hass;
    if (!hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (field) => tr(this._hass, `ed_${field.name}`);
      this._form.addEventListener('value-changed', (event) => {
        const config = { ...event.detail.value };
        // A minimal YAML: nothing empty, nothing left at its default.
        for (const [key, value] of Object.entries(config)) if (value === '' || value == null || DEFAULTS[key] === value) delete config[key];
        this.dispatchEvent(new CustomEvent('config-changed', { bubbles: true, composed: true, detail: { config } }));
      });
      this.appendChild(this._form);
    }
    const themes = ['auto', 'day', 'night'].map((value) => ({ value, label: tr(hass, `ed_${value}`) }));
    this._form.hass = hass;
    this._form.schema = [
      ...editorFields(hass),
      { name: 'title', selector: { text: {} } },
      { name: 'illustration_theme', selector: { select: { mode: 'dropdown', options: themes } } },
      { name: 'animations', selector: { boolean: {} } },
    ];
    this._form.data = { ...DEFAULTS, ...this._config };
  }
}

// ── Styles ───────────────────────────────────────────────────────────────────
const STYLES = `
  :host { display: block; min-width: 0; }
  :host::before { content: ""; display: grid; grid-template-columns: minmax(0, 400px); height: 0; }
  ha-card { overflow: hidden; container-type: inline-size; position: relative; --tl: var(--secondary-background-color, #f1f1f1); --tx: var(--primary-text-color, #212121); --mu: var(--secondary-text-color, #5c6166); --dv: var(--divider-color, rgba(127,127,127,.25)); --trk: color-mix(in srgb, var(--tx) 18%, transparent); color: var(--tx); }
  .lt { --okt: #1f6b2c; --wat: #805000; --alt: #a3241b; --int: #0b5c93; } .dk { --okt: #8fd79a; --wat: #ffcb6b; --alt: #ff9c92; --int: #8cc8f5; }
  .ok { --c: #43a047; --ct: var(--okt); } .wa { --c: #f59b00; --ct: var(--wat); } .al { --c: #db4437; --ct: var(--alt); } .in { --c: #1e88e5; --ct: var(--int); } .na { --c: #8d9399; --ct: var(--mu); }
  button { font: inherit; color: inherit; }
  .bod { padding: 12px; display: flex; flex-direction: column; gap: 8px; }
  .row { display: flex; align-items: center; gap: 8px; min-width: 0; } .wrap { flex-wrap: wrap; } .sb { justify-content: space-between; } .end { justify-content: flex-end; }
  .col { display: flex; flex-direction: column; min-width: 0; } .gr { flex: 1 1 auto; }
  .g2, .g3 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; } .g3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .tl { background: var(--tl); border-radius: 10px; padding: 10px; min-width: 0; box-sizing: border-box; }
  button.tl { all: unset; box-sizing: border-box; background: var(--tl); border-radius: 10px; padding: 10px; min-width: 0; cursor: pointer; }
  button.tl.row { display: flex; align-items: center; gap: 10px; width: 100%; }
  button.tl:hover { background: color-mix(in srgb, var(--c, #1e88e5) 10%, var(--tl)); }
  .tlo, button.tlo { box-shadow: inset 0 0 0 1.5px var(--c); background: color-mix(in srgb, var(--c) 9%, var(--tl)); }
  .ci { position: relative; flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 17%, transparent); color: var(--ct); --mdc-icon-size: 22px; }
  .ci > b { position: absolute; right: -1px; bottom: -1px; width: 10px; height: 10px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 2px var(--tl); }
  .nm { font-size: 14px; font-weight: 500; line-height: 18px; overflow-wrap: anywhere; } .sm { font-size: 12px; line-height: 16px; color: var(--mu); overflow-wrap: anywhere; }
  .bg { font-size: 22px; font-weight: 700; line-height: 26px; } .xl { font-size: 38px; font-weight: 700; line-height: 42px; }
  .ctx { color: var(--ct); } .sec { font-size: 12px; font-weight: 500; color: var(--mu); padding: 4px 2px 0; }
  .hint { border-radius: 10px; padding: 10px 12px; background: var(--tl); font-size: 13px; color: var(--mu); }
  .pl { flex: none; display: inline-flex; align-items: center; gap: 5px; box-sizing: border-box; max-width: 100%; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px; white-space: nowrap; background: color-mix(in srgb, var(--c) 16%, transparent); color: var(--ct); }
  .pl > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; } .pl i, .dt { flex: none; display: block; width: 7px; height: 7px; border-radius: 50%; background: var(--c); }
  .bt { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid color-mix(in srgb, var(--c) 60%, var(--dv)); background: none; color: var(--ct); border-radius: 18px; padding: 7px 13px; font-size: 13px; font-weight: 500; line-height: 16px; cursor: pointer; text-decoration: none; --mdc-icon-size: 16px; }
  .bt:hover { background: color-mix(in srgb, var(--c) 10%, transparent); }
  .lk { all: unset; display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 14px; font-weight: 500; --mdc-icon-size: 22px; }
  :is(button, a, input, select):focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 1px; }
  .chev { flex: none; color: var(--mu); --mdc-icon-size: 20px; }
  svg text { font-family: inherit; }
  .mi { padding: 10px 12px; display: flex; align-items: center; gap: 10px; min-width: 0; } .mi:empty { display: none; }
  /* Illustrated header: 90 px, a 10 px strip of ground at the bottom. */
  .banner { position: relative; height: 90px; overflow: hidden; background: linear-gradient(#a9d3f2, #e6f3fb); --bt: #10273b; --bs: #33495c; --ic: color-mix(in srgb, var(--c) 80%, #10273b); --sw: 240px; --sc: 1; }
  .banner.night { background: linear-gradient(#0b1530, #22365c); --bt: #fff; --bs: #d5dde6; --ic: color-mix(in srgb, var(--c) 60%, #fff); }
  .scene { position: absolute; right: 0; bottom: 10px; width: 520px; height: 80px; overflow: visible; transform: scale(var(--sc)); transform-origin: 100% 100%; }
  .gnd { position: absolute; right: 0; bottom: 0; width: 520px; height: 10px; overflow: visible; }
  .night :is(.scene, .gnd) { filter: brightness(.62) saturate(.9); }
  .banner .n { display: none; } .night .n { display: inline; } .night .d { display: none; }
  .head { position: relative; z-index: 1; height: 80px; box-sizing: border-box; display: flex; align-items: center; gap: 10px; padding: 0 var(--sw) 0 12px; }
  .badge { flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: var(--ic); background: rgba(255,255,255,.72); box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); --mdc-icon-size: 24px; }
  .night .badge { background: rgba(10,18,32,.5); box-shadow: inset 0 0 0 1px rgba(255,255,255,.18); }
  .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
  .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .title { flex: 0 1 auto; min-width: 0; font-size: 16px; font-weight: 500; line-height: 20px; color: var(--bt); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .subt { font-size: 12px; line-height: 16px; color: var(--bs); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bpill { flex: none; display: inline-flex; align-items: center; gap: 4px; box-sizing: border-box; overflow: hidden; white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px; background: rgba(255,255,255,.8); color: #10273b; }
  .night .bpill { background: rgba(8,18,38,.6); color: #fff; }
  .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
  .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  [data-wrap] .trow { display: contents; }
  [data-wrap] .bpill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
  [data-dot] .bpill { padding: 0; background: none; }
  [data-dot] .bpt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .zoom { all: unset; position: absolute; z-index: 2; top: 6px; right: 6px; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; color: #33506b; background: rgba(255,255,255,.78); --mdc-icon-size: 16px; }
  .night .zoom { color: #fff; background: rgba(8,18,38,.6); }
  @container (max-width: 500px) { .banner { --sw: 192px; --sc: .8; } }
  @container (max-width: 400px) { .banner { --sw: 150px; --sc: .62; } .xl { font-size: 30px; line-height: 34px; } }
  @container (max-width: 330px) { .banner { --sw: 104px; --sc: .43; } .g3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @container (max-width: 250px) { .banner { --sw: 8px; } .banner > .scene { display: none; } .g2, .g3 { grid-template-columns: minmax(0, 1fr); } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
${MORE_STYLES}`;

// ── Registration ─────────────────────────────────────────────────────────────
// `animations: false` stops everything that moves in one card: what the system's reduced motion setting does, for that card
// alone. Its style sheet stays on the card's shadow root whatever the card draws in it.
const PL_STILL = `
  :host, *, *::before, *::after { animation: none !important; transition: none !important; }
`;
let plStillSheet = null;
const plStill = (card) => {
  const root = card.shadowRoot;
  if (!root?.adoptedStyleSheets || !!card._plStill === root.adoptedStyleSheets.includes(plStillSheet)) return;
  if (!plStillSheet) {
    plStillSheet = new CSSStyleSheet();
    plStillSheet.replaceSync(PL_STILL);
  }
  const others = root.adoptedStyleSheets.filter((sheet) => sheet !== plStillSheet);
  root.adoptedStyleSheets = card._plStill ? [...others, plStillSheet] : others;
};

// ── Card picker: light previews ──────────────────────────────────────────────
// Home Assistant's card picker builds a live preview of every card registered with `preview: true`, all at once and
// with no lazy loading. A preview here is drawn only once it scrolls into view: the picker calls getStubConfig() right
// before it creates the preview, which marks the next instance of that card; once connected under <hui-card-picker>,
// that instance holds Home Assistant's state (no render, no history, no animation) until it is visible. Anywhere else
// (a dashboard, the card editor) the card behaves as before. Editors and other elements are defined unchanged.
function pickerDefine(tag, Card, options) {
  const isCard = !tag.endsWith('-editor') && (typeof Card.getStubConfig === 'function' || typeof Card.getConfigElement === 'function');
  if (!isCard || typeof IntersectionObserver !== 'function') return customElements.define(tag, Card, options);
  let marks = [];
  const lazy = class extends Card {
    static getStubConfig(...args) {
      marks.push(Date.now());
      return Card.getStubConfig ? Card.getStubConfig(...args) : {};
    }

    constructor() {
      super();
      const now = Date.now();
      marks = marks.filter((t) => now - t < 5000);
      if (marks.length) {
        marks.shift();
        this._plHold = true;
      }
    }

    setConfig(config) {
      this._plStill = config?.animations === false;
      super.setConfig(config);
      plStill(this);
    }

    // For a card that only makes its shadow root on its first drawing.
    attachShadow(init) {
      const root = super.attachShadow(init);
      plStill(this);
      return root;
    }

    set hass(hass) {
      if (this._plHold) this._plHass = hass;
      else super.hass = hass;
    }

    get hass() {
      return this._plHold ? this._plHass : super.hass;
    }

    connectedCallback() {
      if (!this._plHold) return super.connectedCallback?.();
      if (this.getRootNode()?.host?.localName !== 'hui-card-picker') return this._plRelease();
      if (this._plIo) return;
      // A custom element is inline until its styles arrive: a block of a card's height keeps the cells apart, so
      // that only the previews actually on screen intersect.
      this.style.display = 'block';
      this.style.minHeight = '120px';
      this._plIo = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && this._plRelease(), {
        rootMargin: '200px',
      });
      this._plIo.observe(this);
    }

    disconnectedCallback() {
      if (this._plHold) return;
      super.disconnectedCallback?.();
    }

    _plRelease() {
      this._plIo?.disconnect();
      this._plIo = null;
      this._plHold = false;
      this.style.display = '';
      this.style.minHeight = '';
      if (this._plHass !== undefined) super.hass = this._plHass;
      this._plHass = undefined;
      if (this.isConnected) super.connectedCallback?.();
    }
  };
  return customElements.define(tag, lazy, options);
}

function register(type, Card, name, description) {
  if (customElements.get(type)) return;
  pickerDefine(type, Card);
  window.customCards = window.customCards || [];
  window.customCards.push({ type, name, description, preview: true, documentationURL: 'https://github.com/juju35/ha-snow' });
}
register('snow-card', SnowCard, 'Snow Card', 'The avalanche risk of a massif on a cross-section of the mountain, the slopes, the fresh snow');
register('snow-mini-card', SnowMiniCard, 'Snow Mini Card', 'The avalanche risk of a massif, with a zoom to the full card');
if (!customElements.get('snow-card-editor')) customElements.define('snow-card-editor', SnowCardEditor);
console.info(`%c SNOW-CARD %c v${SNOW_CARD_VERSION} `, 'background:#1e6fb8;color:#fff;font-weight:700', '');
