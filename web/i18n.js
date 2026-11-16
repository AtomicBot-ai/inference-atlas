/* Inference Atlas localization. Ships offline: no translation API or network request. */
(()=>{'use strict';
const L={
en:{
 nav:['MAP','FAMILIES','DIRECTORY','HYPE','EVIDENCE','FINDINGS','METHOD'],
 hero:'An independent field guide to inference engineering: engines, compilers, accelerators and ideas shaping local and self-hosted AI. Not a winners’ ranking — a map of technology, evidence and community attention.',
 map:'Three independent, editorial axes organize the landscape. Each point is a real project or research prototype. Change lens to reveal a different question — not merely a new color.',
 taxonomy:'One engine may span several directions. The family describes its primary role, not every supported feature.',
 directory:'Browse all projects. Filter by family, sort by attention, family or GitHub stars; open any dossier in the 3D map.',
 signals:'Community attention and independent evidence, separated from marketing claims. Dated public-data snapshot.',
 benchmarks:'Reported results from original studies. Every figure has a source, hardware, baseline and evidence type — not a universal speed leaderboard.',
 findings:'Where inference engineering has advanced, which trade-offs remain, and what the three market studies actually found.',
 method:'Classification and provenance: what is measured, what is editorial and what is not yet known.',
 filter:'FILTER / EXPLORE', search:'SEARCH PROJECTS', families:'TECHNOLOGY FAMILIES', all:'ALL', allPlatforms:'ALL PLATFORMS',onlyBench:'WITH BENCHMARKS',axisNote:'Coordinates encode categories, not model embeddings or objective rankings.',
 allFamilies:'ALL FAMILIES',sortName:'NAME / A → Z',sortLayer:'STACK LEVEL',sortAttention:'ATTENTION / EDITORIAL',sortFamily:'FAMILY / A → Z',sortStars:'GITHUB STARS / HIGH → LOW',sortStarsAsc:'GITHUB STARS / LOW → HIGH',sortVelocity:'STARS VELOCITY / 30 DAYS', noData:'NOT VERIFIED',stars:'GITHUB STARS',source:'SOURCE',current:'VISIBLE',selected:'SELECTED',selectNode:'SELECT A NODE TO INSPECT',noMatch:'NO PROJECTS MATCH',
 targets:'EXECUTION TARGETS',signature:'TECHNICAL SIGNATURE',position:'POSITION IN THE MAP',published:'PUBLISHED BENCHMARKS',github:'GITHUB SIGNALS',community:'COMMUNITY & REPRODUCTIONS', projectSource:'PROJECT / PRIMARY SOURCE',noBench:'No benchmark record in this atlas. This does not mean the project has no results.',
 attention:'ATTENTION',bench:'BENCHMARKS',family:'FAMILY',category:'TECHNOLOGY FAMILY',profile:'DOSSIER',outside:'External source',quality:'QUALITATIVE LABEL',
 hypeExpl:'A star is awareness, not adoption. Metrics below have source links and sampling limits; missing data is not zero.',
 stars7:'7-DAY STARS',stars30:'30-DAY STARS',commits30:'30-DAY COMMITS',prAuthors:'EXTERNAL PR AUTHORS',release90:'90-DAY RELEASES',capped:'AT LEAST', sampled:'SAMPLED',reprod:'INDEPENDENT / COMMUNITY',noHistory:'No verified star history',noActivity:'No verified activity sample',viewDetails:'INSPECT DOSSIER',snapshot:'SIGNALS SNAPSHOT',socialNote:'Linked examples of discussions and reproductions, not total mention counts.',
 metricNote:'Commits: latest 50 maximum (≥50 if capped). External PR authors: newest 40 closed PRs, merged within 30 days, non-member association; lower bound. Releases: latest 6 maximum in 90 days. Stars: GitHub point-in-time. Velocity: third-party observed dated history; unavailable ≠ zero.',
 pressTerm:'Hover or focus a highlighted term for a definition. Click or tap to open it.',more:'LEARN MORE',hide:'CLOSE', termHeading:'PLAIN-LANGUAGE GLOSSARY',termLead:'Click on any underlined technical term to see a short explanation.',
 axesTech:['HARDWARE PORTABILITY → SPECIALIZATION','KERNEL → PRODUCT','DEVICE → CLUSTER'],axesHype:['GITHUB STARS (LOG SCALE)','EDITORIAL ATTENTION','TECHNOLOGY FAMILY'],axesEvidence:['BENCH RECORDS (COUNT)','STACK LEVEL','DEVICE → CLUSTER'],
 mapModes:['TECHNOLOGY MAP','ATTENTION / STARS','BENCHMARK EVIDENCE'],introMode:['POSITION BY TECH STACK','POSITION BY PUBLIC SIGNAL','POSITION BY ATTRIBUTED STUDIES'],labels:['ESTABLISHED','RISING','EMERGING','NICHE'],
 cardSummary:['Local model inference/runtime','Request batching and production serving','MoE and memory hierarchy','NPU / ASIC accelerator','Graph compiler or model lowering','Specialized kernels or quantization','KV cache and distributed execution','Edge, mobile or browser inference','Multimodal generation or recognition'], tech:'Technologies', platforms:'Platforms',openSource:'OPEN SOURCE', seeMore:'VIEW FINDINGS', noDetails:'No verified source linked yet.', noteTag:'Summarized from classified attributes; consult the original repository for exact support.',
 bottomNote:'Research is a snapshot, not a certification. Independent tests may disagree with vendor benchmarks.'
},
ru:{
 nav:['3D КАРТА','СЕМЕЙСТВА','КАТАЛОГ','ХАЙП','БЕНЧМАРКИ','ВЫВОДЫ','МЕТОД'],
 hero:'Независимый атлас inference-инженерии: движки, компиляторы, ускорители и идеи для локального и серверного AI. Не рейтинг победителей — карта технологий, доказательств и внимания сообщества.',
 map:'Три независимые редакционные оси. Каждая точка — реальный проект или исследовательский прототип. Режимы меняют сам вопрос и расположение точек, а не только цвет.',
 taxonomy:'Один движок может пересекать несколько направлений. Семейство описывает основную роль, а не все функции.',
 directory:'Все проекты: фильтры по семейству и сортировка по вниманию, семейству и GitHub stars. Из каталога открывается карточка на 3D-карте.',
 signals:'Внимание сообщества и независимые проверки отдельно от рекламных обещаний. Разовый срез публичных данных.',
 benchmarks:'Опубликованные результаты исходных исследований. Каждая цифра связана с источником, железом и условиями; это не универсальный рейтинг скорости.',
 findings:'Куда двигались технологии инференса, какие компромиссы остаются и что действительно выяснилось в трёх исследованиях.',
 method:'Классификация и источники: что измерено, что оценено редакционно и чего мы пока не знаем.',
 filter:'ФИЛЬТРЫ / ИССЛЕДОВАТЬ',search:'ПОИСК ПРОЕКТОВ',families:'ТЕХНОЛОГИЧЕСКИЕ СЕМЕЙСТВА',all:'ВСЕ',allPlatforms:'ВСЕ ПЛАТФОРМЫ',onlyBench:'ЕСТЬ БЕНЧМАРКИ',axisNote:'Координаты — редакционная классификация, не эмбеддинги и не объективный рейтинг.',
 allFamilies:'ВСЕ СЕМЕЙСТВА',sortName:'ИМЯ / А → Я',sortLayer:'УРОВЕНЬ СТЕКА',sortAttention:'ВНИМАНИЕ / ОЦЕНКА',sortFamily:'СЕМЕЙСТВО / А → Я',sortStars:'GITHUB STARS / ПО УБЫВАНИЮ',sortStarsAsc:'GITHUB STARS / ПО ВОЗРАСТАНИЮ',sortVelocity:'ПРИРОСТ STARS / 30 ДНЕЙ',noData:'НЕ ПРОВЕРЕНО',stars:'ЗВЁЗДЫ GITHUB',source:'ИСТОЧНИК',current:'ВИДИМО',selected:'ВЫБРАН',selectNode:'ВЫБЕРИ УЗЕЛ ДЛЯ СПРАВКИ',noMatch:'НЕТ СОВПАДЕНИЙ',
 targets:'ПЛАТФОРМЫ',signature:'ТЕХНИЧЕСКИЕ ОСОБЕННОСТИ',position:'ПОЛОЖЕНИЕ НА КАРТЕ',published:'ОПУБЛИКОВАННЫЕ БЕНЧМАРКИ',github:'СИГНАЛЫ GITHUB',community:'ОБСУЖДЕНИЯ И ПРОВЕРКИ',projectSource:'ИСХОДНЫЙ ПРОЕКТ',noBench:'В атласе нет бенчмарка для этого проекта. Это не означает, что у него нет результатов.',
 attention:'ВНИМАНИЕ',bench:'БЕНЧМАРКИ',family:'СЕМЕЙСТВО',category:'КАТЕГОРИЯ',profile:'КАРТОЧКА',outside:'Внешний источник',quality:'РЕДАКЦИОННАЯ ОЦЕНКА',
 hypeExpl:'Звёзды означают известность, а не использование. У метрик есть ссылки и границы выборки; отсутствие числа не равно нулю.',
 stars7:'ЗВЁЗДЫ / 7 ДНЕЙ',stars30:'ЗВЁЗДЫ / 30 ДНЕЙ',commits30:'КОММИТЫ / 30 ДНЕЙ',prAuthors:'ВНЕШНИЕ АВТОРЫ PR',release90:'РЕЛИЗЫ / 90 ДНЕЙ',capped:'НЕ МЕНЬШЕ',sampled:'ВЫБОРКА',reprod:'НЕЗАВИСИМЫЕ ПРОВЕРКИ',noHistory:'Нет проверенной истории звёзд',noActivity:'Нет проверенной выборки активности',viewDetails:'ОТКРЫТЬ КАРТОЧКУ',snapshot:'СНИМОК МЕТРИК',socialNote:'Подборка обсуждений и проверок, а не полный подсчёт упоминаний.',
 metricNote:'Коммиты: максимум 50 последних за 30 дней (≥50, если выборка заполнена). Внешние авторы: максимум 40 последних закрытых PR; подсчёт уникальных авторов объединённых за 30 дней PR не из команды. Релизы: максимум 6 за 90 дней. Звёзды: точечный срез GitHub. Прирост: датированная история стороннего трекера; отсутствие ≠ ноль.',
 pressTerm:'Наведи курсор на термин или выдели его клавиатурой. Нажми на термин, чтобы открыть определение.',more:'ПОДРОБНЕЕ',hide:'ЗАКРЫТЬ',termHeading:'СЛОВАРЬ ПРОСТЫМИ СЛОВАМИ',termLead:'Нажми на любой выделенный технический термин — увидишь короткое объяснение.',
 axesTech:['УНИВЕРСАЛЬНОСТЬ → СПЕЦИАЛИЗАЦИЯ','KERNEL → ПРОДУКТ','УСТРОЙСТВО → КЛАСТЕР'],axesHype:['ЗВЁЗДЫ GITHUB (ЛОГАРИФМ)','РЕДАКЦИОННЫЙ ХАЙП','ТЕХНОЛОГИЧЕСКОЕ СЕМЕЙСТВО'],axesEvidence:['КОЛИЧЕСТВО БЕНЧМАРКОВ','УРОВЕНЬ СТЕКА','УСТРОЙСТВО → КЛАСТЕР'],
 mapModes:['КАРТА ТЕХНОЛОГИЙ','ХАЙП / STARS','БЕНЧМАРКИ'],introMode:['КООРДИНАТЫ ПО ТЕХНОЛОГИИ','КООРДИНАТЫ ПО СИГНАЛАМ','КООРДИНАТЫ ПО ПУБЛИКАЦИЯМ'],labels:['ЗРЕЛЫЙ','НА ВЗЛЁТЕ','НОВЫЙ','НИШЕВЫЙ'],
 cardSummary:['Локальный запуск моделей','Серверный инференс и запросы','MoE и управление памятью','Ускорители NPU / ASIC','Компиляция графов моделей','Оптимизированные ядра и квантование','KV cache и распределённое исполнение','Edge, мобильный или браузерный AI','Мультимодальная генерация и распознавание'], tech:'Технологии',platforms:'Платформы',openSource:'ОТКРЫТЫЙ КОД',seeMore:'СМОТРЕТЬ ВЫВОДЫ', noDetails:'Проверенный источник пока не указан.', noteTag:'Краткая справка по классификации: детали поддержки проверяй в репозитории.',
 bottomNote:'Исследовательский срез, не сертификация. Независимые тесты могут противоречить бенчмаркам авторов.'
},
fr:{
 nav:['CARTE 3D','FAMILLES','ANNUAIRE','POPULARITÉ','TESTS','CONSTATS','MÉTHODE'],
 hero:'Un atlas indépendant des moteurs, compilateurs, accélérateurs et innovations de l’inférence IA locale et auto-hébergée. Pas un classement : une carte des technologies, des preuves et de l’intérêt des communautés.',
 map:'Trois axes éditoriaux indépendants. Chaque point représente un projet réel. Chaque mode change la disposition des points, pas seulement leur couleur.',
 taxonomy:'Un moteur peut couvrir plusieurs domaines. Sa famille décrit son rôle principal, pas toutes ses fonctions.',
 directory:'Tous les projets : filtrage par famille et tri par popularité, famille ou étoiles GitHub. Ouvrez leur fiche dans la carte 3D.',
 signals:'Intérêt des communautés et vérifications indépendantes, distincts des promesses commerciales. Instantané ponctuel de données publiques.',
 benchmarks:'Résultats publiés et sourcés avec matériel et conditions. Il ne s’agit pas d’un classement universel des vitesses.',
 findings:'Ce qui progresse en inférence, les compromis encore ouverts et les conclusions des trois études.',
 method:'Classification et provenance : données mesurées, jugements éditoriaux et limites connues.',
 filter:'FILTRER / EXPLORER',search:'CHERCHER UN PROJET',families:'FAMILLES TECHNOLOGIQUES',all:'TOUTES',allPlatforms:'TOUTES LES PLATEFORMES',onlyBench:'AVEC BENCHMARKS',axisNote:'Les coordonnées sont des catégories éditoriales, non un classement objectif.',
 allFamilies:'TOUTES LES FAMILLES',sortName:'NOM / A → Z',sortLayer:'NIVEAU DU STACK',sortAttention:'ATTENTION / ÉDITORIAL',sortFamily:'FAMILLE / A → Z',sortStars:'ÉTOILES GITHUB / DÉCROISSANT',sortStarsAsc:'ÉTOILES GITHUB / CROISSANT',sortVelocity:'CROISSANCE STARS / 30 JOURS',noData:'NON VÉRIFIÉ',stars:'ÉTOILES GITHUB',source:'SOURCE',current:'VISIBLES',selected:'SÉLECTIONNÉ',selectNode:'CHOISIR UN POINT',noMatch:'AUCUN RÉSULTAT',
 targets:'PLATEFORMES',signature:'TECHNOLOGIES PRINCIPALES',position:'POSITION SUR LA CARTE',published:'BENCHMARKS PUBLIÉS',github:'SIGNAUX GITHUB',community:'COMMUNAUTÉ ET RÉPLICATIONS',projectSource:'SOURCE DU PROJET',noBench:'Aucun benchmark recensé ici, ce qui ne prouve pas son absence.',
 attention:'ATTENTION',bench:'TESTS',family:'FAMILLE',category:'CATÉGORIE',profile:'FICHE',outside:'Source externe',quality:'APPRÉCIATION QUALITATIVE',
 hypeExpl:'Les étoiles indiquent la visibilité, pas l’adoption. Sources et limites des échantillons sont explicites ; donnée absente ≠ zéro.',
 stars7:'ÉTOILES / 7 JOURS',stars30:'ÉTOILES / 30 JOURS',commits30:'COMMITS / 30 JOURS',prAuthors:'AUTEURS PR EXTERNES',release90:'VERSIONS / 90 JOURS',capped:'AU MOINS',sampled:'ÉCHANTILLON',reprod:'TESTS INDÉPENDANTS',noHistory:'Pas d’historique vérifié',noActivity:'Pas d’activité vérifiée',viewDetails:'OUVRIR LA FICHE',snapshot:'INSTANTANÉ',socialNote:'Liens choisis, pas un décompte exhaustif des mentions.',
 metricNote:'Commits : 50 derniers au maximum sur 30 jours (≥50 si plafond atteint). Auteurs externes : au plus 40 dernières PR fermées, fusionnées en 30 jours et associées à un non-membre. Versions : 6 dernières au maximum sur 90 jours. Étoiles : instantané GitHub. Croissance : historique daté d’un tiers ; absence ≠ zéro.',
 pressTerm:'Survolez ou sélectionnez un terme au clavier. Cliquez ou appuyez pour ouvrir sa définition.',more:'EN SAVOIR PLUS',hide:'FERMER',termHeading:'GLOSSAIRE SIMPLE',termLead:'Cliquez sur les termes techniques soulignés pour les comprendre.',
 axesTech:['PORTABILITÉ → SPÉCIALISATION','KERNEL → PRODUIT','APPAREIL → CLUSTER'],axesHype:['ÉTOILES GITHUB (LOG)','ATTENTION ÉDITORIALE','FAMILLE TECHNOLOGIQUE'],axesEvidence:['NOMBRE DE TESTS','NIVEAU DU STACK','APPAREIL → CLUSTER'],
 mapModes:['CARTE TECHNOLOGIQUE','ATTENTION / STARS','PREUVES DE BENCHMARK'],introMode:['POSITION TECHNOLOGIQUE','POSITION DES SIGNAUX','POSITION DES PREUVES'],labels:['ÉTABLI','EN FORTE CROISSANCE','ÉMERGENT','DE NICHE'],
 cardSummary:['Exécution locale de modèles','Inférence et requêtes en production','MoE et hiérarchie mémoire','Accélération NPU / ASIC','Compilation de graphes','Kernels et quantification','Cache KV et exécution distribuée','IA mobile, edge et navigateur','Génération et compréhension multimodales'], tech:'Technologies',platforms:'Plateformes',openSource:'CODE OUVERT',seeMore:'VOIR LES CONSTATS',noDetails:'Aucune source vérifiée.',noteTag:'Résumé des attributs classifiés. Consultez le dépôt pour les détails.',
 bottomNote:'Instantané de recherche, pas certification. Des essais indépendants peuvent contredire les mesures publiées.'
},
es:{
 nav:['MAPA 3D','FAMILIAS','DIRECTORIO','POPULARIDAD','PRUEBAS','HALLAZGOS','MÉTODO'],
 hero:'Un atlas independiente de motores, compiladores, aceleradores e ideas que impulsan la inferencia de IA local y autoalojada. No es una clasificación de ganadores: es un mapa de tecnología, evidencia y atención.',
 map:'Tres ejes editoriales independientes. Cada punto es un proyecto real. Los modos cambian la posición, no solo el color.',
 taxonomy:'Un motor puede abarcar varias áreas. La familia representa su función principal, no todas sus características.',
 directory:'Todos los proyectos: filtra por familia y ordena por atención, familia o estrellas GitHub. Abre cualquier ficha en el mapa 3D.',
 signals:'Atención de la comunidad y pruebas independientes separadas de las promesas comerciales. Captura puntual de datos públicos.',
 benchmarks:'Resultados publicados con fuente, hardware y condiciones. No es una clasificación universal de velocidad.',
 findings:'En qué ha avanzado la inferencia, qué problemas siguen abiertos y qué concluyeron los tres estudios.',
 method:'Clasificación y procedencia: datos medidos, criterios editoriales y limitaciones.',
 filter:'FILTRAR / EXPLORAR',search:'BUSCAR PROYECTOS',families:'FAMILIAS TECNOLÓGICAS',all:'TODAS',allPlatforms:'TODAS LAS PLATAFORMAS',onlyBench:'CON BENCHMARKS',axisNote:'Las coordenadas son categorías editoriales, no una clasificación objetiva.',
 allFamilies:'TODAS LAS FAMILIAS',sortName:'NOMBRE / A → Z',sortLayer:'NIVEL DE STACK',sortAttention:'ATENCIÓN / EDITORIAL',sortFamily:'FAMILIA / A → Z',sortStars:'ESTRELLAS GITHUB / DESC.',sortStarsAsc:'ESTRELLAS GITHUB / ASC.',sortVelocity:'CRECIMIENTO / 30 DÍAS',noData:'NO VERIFICADO',stars:'ESTRELLAS GITHUB',source:'FUENTE',current:'VISIBLES',selected:'SELECCIONADO',selectNode:'SELECCIONA UN PUNTO',noMatch:'SIN RESULTADOS',
 targets:'PLATAFORMAS',signature:'TECNOLOGÍAS PRINCIPALES',position:'POSICIÓN EN EL MAPA',published:'BENCHMARKS PUBLICADOS',github:'SEÑALES DE GITHUB',community:'COMUNIDAD Y RÉPLICAS',projectSource:'FUENTE DEL PROYECTO',noBench:'No hay benchmark registrado aquí; no significa que no exista.',
 attention:'ATENCIÓN',bench:'PRUEBAS',family:'FAMILIA',category:'CATEGORÍA',profile:'FICHA',outside:'Fuente externa',quality:'CRITERIO CUALITATIVO',
 hypeExpl:'Las estrellas miden notoriedad, no adopción. Las cifras tienen fuentes y límites de muestreo; ausencia ≠ cero.',
 stars7:'ESTRELLAS / 7 DÍAS',stars30:'ESTRELLAS / 30 DÍAS',commits30:'COMMITS / 30 DÍAS',prAuthors:'AUTORES DE PR EXTERNOS',release90:'VERSIONES / 90 DÍAS',capped:'AL MENOS',sampled:'MUESTRA',reprod:'PRUEBAS INDEPENDIENTES',noHistory:'Sin historial verificado',noActivity:'Sin muestra de actividad',viewDetails:'ABRIR FICHA',snapshot:'CAPTURA ÚNICA',socialNote:'Ejemplos de debates y pruebas, no recuento total de menciones.',
 metricNote:'Commits: últimos 50 como máximo en 30 días (≥50 si se alcanza el límite). Autores externos: últimas 40 PR cerradas, fusionadas en 30 días, asociación ajena al equipo. Versiones: últimas 6 en 90 días. Estrellas: captura GitHub. Velocidad: historial fechado de un tercero; ausencia ≠ cero.',
 pressTerm:'Pasa el cursor por un término o enfócalo con el teclado. Pulsa para abrir la definición.',more:'VER MÁS',hide:'CERRAR',termHeading:'GLOSARIO SENCILLO',termLead:'Pulsa un término técnico subrayado para ver su explicación.',
 axesTech:['PORTABILIDAD → ESPECIALIZACIÓN','KERNEL → PRODUCTO','DISPOSITIVO → CLÚSTER'],axesHype:['ESTRELLAS GITHUB (LOG)','ATENCIÓN EDITORIAL','FAMILIA TECNOLÓGICA'],axesEvidence:['NÚMERO DE BENCHMARKS','NIVEL DE STACK','DISPOSITIVO → CLÚSTER'],
 mapModes:['MAPA TECNOLÓGICO','ATENCIÓN / STARS','EVIDENCIA DE PRUEBAS'],introMode:['POSICIÓN TECNOLÓGICA','POSICIÓN DE SEÑALES','POSICIÓN DE PRUEBAS'],labels:['CONSOLIDADO','EN AUGE','EMERGENTE','DE NICHO'],
 cardSummary:['Ejecución local de modelos','Inferencia y solicitudes en producción','MoE y jerarquía de memoria','Aceleración NPU / ASIC','Compilación de grafos','Kernels y cuantización','Caché KV y ejecución distribuida','IA móvil, edge y navegador','Generación y comprensión multimodal'], tech:'Tecnologías',platforms:'Plataformas',openSource:'CÓDIGO ABIERTO',seeMore:'VER HALLAZGOS',noDetails:'Sin fuente verificada.',noteTag:'Resumen de atributos clasificados. Consulta el repositorio para los detalles.',
 bottomNote:'Instantánea de investigación, no certificación. Las pruebas independientes pueden discrepar de los benchmarks de proveedores.'
},
de:{
 nav:['3D-KARTE','FAMILIEN','VERZEICHNIS','HYPE','BENCHMARKS','ERKENNTNISSE','METHODE'],
 hero:'Ein unabhängiger Atlas der Inferenz-Engines, Compiler, Beschleuniger und Ideen für lokale und selbst gehostete KI. Kein Sieger-Ranking: eine Karte der Technologien, Belege und öffentlichen Aufmerksamkeit.',
 map:'Drei unabhängige redaktionelle Achsen. Jeder Punkt steht für ein echtes Projekt. Die Ansichten verändern die Anordnung und nicht nur die Farbe.',
 taxonomy:'Eine Engine kann mehrere Gebiete abdecken. Die Familie beschreibt ihre Hauptrolle, nicht sämtliche Funktionen.',
 directory:'Alle Projekte: nach Familie filtern und nach Aufmerksamkeit, Familie oder GitHub-Sternen sortieren. Details über die 3D-Karte öffnen.',
 signals:'Community-Interesse und unabhängige Tests getrennt von Marketingversprechen. Einmalige Momentaufnahme öffentlicher Daten.',
 benchmarks:'Veröffentlichte Ergebnisse mit Quelle, Hardware und Bedingungen. Keine universelle Geschwindigkeitsrangliste.',
 findings:'Was sich bei Inferenz-Technologien entwickelt, welche Zielkonflikte bleiben und was drei Studien tatsächlich zeigen.',
 method:'Klassifikation und Quellen: Messwerte, redaktionelle Einschätzungen und bekannte Lücken.',
 filter:'FILTERN / ERKUNDEN',search:'PROJEKTE SUCHEN',families:'TECHNOLOGIEFAMILIEN',all:'ALLE',allPlatforms:'ALLE PLATTFORMEN',onlyBench:'MIT BENCHMARKS',axisNote:'Koordinaten sind redaktionelle Kategorien, kein objektives Ranking.',
 allFamilies:'ALLE FAMILIEN',sortName:'NAME / A → Z',sortLayer:'STACK-EBENE',sortAttention:'AUFMERKSAMKEIT / REDAKTIONELL',sortFamily:'FAMILIE / A → Z',sortStars:'GITHUB-STERNE / ABSTEIGEND',sortStarsAsc:'GITHUB-STERNE / AUFSTEIGEND',sortVelocity:'STERN-WACHSTUM / 30 TAGE',noData:'NICHT VERIFIZIERT',stars:'GITHUB-STERNE',source:'QUELLE',current:'SICHTBAR',selected:'AUSGEWÄHLT',selectNode:'PUNKT FÜR DETAILS WÄHLEN',noMatch:'KEINE TREFFER',
 targets:'PLATTFORMEN',signature:'TECHNISCHE MERKMALE',position:'POSITION IN DER KARTE',published:'VERÖFFENTLICHTE BENCHMARKS',github:'GITHUB-SIGNALE',community:'COMMUNITY & REPRODUKTIONEN',projectSource:'PROJEKTQUELLE',noBench:'Kein Benchmark hier erfasst; das heißt nicht, dass es keine gibt.',
 attention:'AUFMERKSAMKEIT',bench:'BENCHMARKS',family:'FAMILIE',category:'KATEGORIE',profile:'PROFIL',outside:'Externe Quelle',quality:'QUALITATIVE EINORDNUNG',
 hypeExpl:'Sterne zeigen Bekanntheit, nicht Nutzung. Zahlen haben Quellen und Stichprobengrenzen; fehlende Werte sind nicht null.',
 stars7:'STERNE / 7 TAGE',stars30:'STERNE / 30 TAGE',commits30:'COMMITS / 30 TAGE',prAuthors:'EXTERNE PR-AUTOREN',release90:'RELEASES / 90 TAGE',capped:'MINDESTENS',sampled:'STICHPROBE',reprod:'UNABHÄNGIGE TESTS',noHistory:'Kein verifizierter Verlauf',noActivity:'Keine verifizierte Aktivität',viewDetails:'PROFIL ÖFFNEN',snapshot:'MOMENTAUFNAHME',socialNote:'Ausgewählte Diskussionen und Nachprüfungen, keine vollständigen Erwähnungszahlen.',
 metricNote:'Commits: maximal die letzten 50 in 30 Tagen (≥50 bei Erreichen der Grenze). Externe PR-Autoren: maximal die letzten 40 geschlossenen PRs, vor höchstens 30 Tagen gemergt, mit Nicht-Team-Zuordnung. Releases: maximal die letzten 6 in 90 Tagen. Sterne: GitHub-Momentaufnahme. Wachstum: datierte Historie Dritter; fehlend ≠ null.',
 pressTerm:'Bewege den Mauszeiger über einen Begriff oder wähle ihn per Tastatur aus. Klicke oder tippe für die Definition.',more:'MEHR ERFAHREN',hide:'SCHLIESSEN',termHeading:'FACHWÖRTER EINFACH ERKLÄRT',termLead:'Unterstrichene Begriffe anklicken für eine kurze Erklärung.',
 axesTech:['PORTABILITÄT → SPEZIALISIERUNG','KERNEL → PRODUKT','GERÄT → CLUSTER'],axesHype:['GITHUB-STERNE (LOG)','REDAKTIONELLE AUFMERKSAMKEIT','TECHNOLOGIEFAMILIE'],axesEvidence:['ANZAHL BENCHMARKS','STACK-EBENE','GERÄT → CLUSTER'],
 mapModes:['TECHNOLOGIEKARTE','AUFMERKSAMKEIT / STARS','BENCHMARK-BELEGE'],introMode:['TECHNOLOGISCHE POSITION','SIGNALPOSITION','BELEGPOSITION'],labels:['ETABLIERT','IM AUFSCHWUNG','NEU','NISCHE'],
 cardSummary:['Lokale Modellausführung','Produktionsbetrieb und Anfragen','MoE und Speicherhierarchie','NPU-/ASIC-Beschleuniger','Graph-Compiler','Kernels und Quantisierung','KV-Cache und verteilte Ausführung','Mobile, Edge und Browser-KI','Multimodale Erzeugung und Erkennung'], tech:'Technologien',platforms:'Plattformen',openSource:'OPEN SOURCE',seeMore:'ERKENNTNISSE ANSEHEN',noDetails:'Noch keine verifizierte Quelle.',noteTag:'Zusammenfassung der klassifizierten Eigenschaften. Details im Repository prüfen.',
 bottomNote:'Forschungsmomentaufnahme, keine Zertifizierung. Unabhängige Tests können Anbieterbenchmarks widersprechen.'
}};
const FAMILY={en:['Local runtimes','Production serving','MoE and memory','NPU and ASIC','Compilers','Kernels and quant','KV and distribution','Edge and browser','Multimodal'],ru:['Локальные runtimes','Серверный serving','MoE и память','NPU и ASIC','Компиляторы','Kernels и quant','KV и распределение','Edge и браузер','Мультимодальные'],fr:['Moteurs locaux','Services de production','MoE et mémoire','NPU et ASIC','Compilateurs','Kernels et quant.','KV et distribution','Edge et navigateur','Multimodal'],es:['Motores locales','Servicio en producción','MoE y memoria','NPU y ASIC','Compiladores','Kernels y cuant.','KV y distribución','Edge y navegador','Multimodal'],de:['Lokale Runtimes','Produktions-Serving','MoE und Speicher','NPU und ASIC','Compiler','Kernels und Quant.','KV und Verteilung','Edge und Browser','Multimodal']};
const KEYS=['local','serving','moe','npu','compiler','kernel','kv','edge','multimodal'];
let savedLang=null;try{savedLang=window.localStorage.getItem('inference-atlas-lang')}catch(e){}let lang=Object.hasOwn(L,savedLang)?savedLang:'en';
const watchers=new Set();
const api={get lang(){return lang},t(k){return L[lang][k]??L.en[k]??k},get keys(){return KEYS},cat(k){const ix=KEYS.indexOf(k);return ix>=0?FAMILY[lang][ix]:k},describe(p){if(lang==='ru')return p.description;let i=KEYS.indexOf(p.category),name=api.t('cardSummary')[i]||'Inference project';let tech=p.tags.slice(0,3).join(' · '),platforms=p.platforms.slice(0,4).join(' / ');return name+'. '+api.t('tech')+': '+tech+'. '+api.t('platforms')+': '+platforms+'.'},on(fn){watchers.add(fn);return()=>watchers.delete(fn)},setLang(v){if(!Object.hasOwn(L,v))return;lang=v;try{window.localStorage.setItem('inference-atlas-lang',lang)}catch(e){}document.documentElement.lang=lang;api.static();watchers.forEach(fn=>fn());},static(){document.documentElement.lang=lang;document.querySelectorAll('[data-i18n]').forEach(el=>{const val=api.t(el.dataset.i18n);if(val!=null&&typeof val==='string')el.textContent=val});document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{el.placeholder=api.t(el.dataset.i18nPlaceholder)});
   let nav=document.querySelectorAll('.bar-nav a');nav.forEach((a,i)=>{if(api.t('nav')[i])a.textContent=api.t('nav')[i]});
   const pairs=[['.hero .lede','hero'],['#map .underhead','map'],['#taxonomy .underhead','taxonomy'],['#directory .underhead','directory'],['#signals .underhead','signals'],['#benchmarks .underhead','benchmarks'],['#insights .underhead','findings'],['#method .underhead','method'],['.signal-intro p:not(.micro-label)','hypeExpl'],['.filter-footer span','axisNote']];
   pairs.forEach(([selector,k])=>{let el=document.querySelector(selector);if(el)el.textContent=api.t(k)});
   let s=document.querySelector('#language-select');if(s)s.value=lang;
 }};
window.I18N=api;
window.addEventListener('DOMContentLoaded',()=>{api.static();document.querySelector('#language-select')?.addEventListener('change',e=>api.setLang(e.target.value))});
})();
