/* Interface-wide extension: five-language labels, research methodology and category descriptions. */
(()=>{'use strict';
const I=window.I18N;if(!I)return;
const translations={
ru:{
 allAttention:'ЛЮБОЕ ВНИМАНИЕ',anyStars:'ЛЮБОЙ УРОВЕНЬ ★',stars100k:'★ 100 ТЫС.+',stars10k:'★ 10–100 ТЫС.',stars1k:'★ 1–10 ТЫС.',starsBelow1k:'★ МЕНЕЕ 1 ТЫС.',starsUnknown:'★ НЕТ ДАННЫХ',editorialSnapshot:'РЕДАКЦИОННЫЕ ОЦЕНКИ + ФАКТЫ',
 explore:'ИССЛЕДОВАТЬ КАРТУ ↗',examine:'ПРОВЕРИТЬ БЕНЧМАРКИ ↗',indexed:'ПРОЕКТОВ В КАТАЛОГЕ',familiesCount:'ТЕХНОЛОГИЧЕСКИХ СЕМЕЙСТВ',benchCount:'БЕНЧМАРКОВ С ИСТОЧНИКАМИ',
 viewIso:'ИЗОМЕТРИЯ',viewFront:'СТЕК',viewSide:'МАСШТАБ',viewTop:'СВЕРХУ',mapTech:'ТЕХКАРТА',mapHype:'ХАЙП + ★',mapEvidence:'ДОКАЗАТЕЛЬСТВА',reset:'СБРОСИТЬ РАКУРС',searchPlace:'Проект, технология, платформа…',mapCount:'ОБЪЕКТОВ В КАДРЕ',filterHardware:'ЖЕЛЕЗО / ПЛАТФОРМА',
 axisTechX:'Насколько движок привязан к конкретному чипу, формату или модели.',axisTechY:'Что он делает: от быстрых вычислительных операций до готового приложения.',axisTechZ:'На каких системах работает: от телефона и ноутбука до серверного кластера.',axisHypeX:'Логарифм количества GitHub stars; неизвестные значения расположены отдельно.',axisHypeY:'Редакционная заметность, а не измеренное число пользователей.',axisHypeZ:'Группировка по главной технологической роли.',axisEvidenceX:'Сколько измерений с первоисточниками есть в этом атласе; отсутствие ≠ отсутствие бенчмарков.',axisEvidenceY:'Уровень архитектурного стека.',axisEvidenceZ:'Типичное окружение исполнения.',
 familyHeading:'ДЕВЯТЬ ТЕХНОЛОГИЧЕСКИХ СЕМЕЙСТВ',directoryHeading:'КАТАЛОГ ПРОЕКТОВ',hypeHeading:'РАДАР ВНИМАНИЯ',benchmarkHeading:'ПРОВЕРЯЕМЫЕ БЕНЧМАРКИ',findingsHeading:'ВЫВОДЫ ИССЛЕДОВАНИЙ',methodHeading:'КАК ЧИТАТЬ ЭТУ КАРТУ',
 projectColumn:'ПРОЕКТ / КАРТОЧКА',familyColumn:'СЕМЕЙСТВО ↕',targetColumn:'ПЛАТФОРМЫ',techColumn:'ТЕХНОЛОГИИ',starsColumn:'GITHUB ★ ↕',attentionColumn:'ВНИМАНИЕ ↕',prev:'← НАЗАД',next:'ДАЛЕЕ →',records:'ЗАПИСЕЙ',sort:'СОРТИРОВКА',
 hypeIntroTitle:'ЗВЁЗДЫ — НЕ ИСПОЛЬЗОВАНИЕ.',hypeIntro:'Количество звёзд показывает интерес, а не число установок. Ниже отдельно показаны публичные данные GitHub, темпы роста там, где найдена история, и конкретные сторонние проверки. Пустое поле не означает ноль.',
 establishedDescription:'Заметный и устойчивый проект',risingDescription:'Быстро набирает внимание',emergingDescription:'Ранняя работа или новое направление',nicheDescription:'Важен для узкой задачи',
 familyObservation:'Инференс в 2026 году — конкуренция <b>архитектур планирования, памяти, компиляции и специализации</b>, а не только скорость токенов в секунду.',
 onlyPapers:'СТАТЬИ',onlyVendor:'ЗАМЕРЫ АВТОРОВ',allStudies:'ВСЕ ИССЛЕДОВАНИЯ',benchProject:'ПРОЕКТ',benchResult:'ЗАЯВЛЕННЫЙ РЕЗУЛЬТАТ',benchMetric:'МЕТРИКА / СРАВНЕНИЕ',benchSetup:'УСЛОВИЯ / ЖЕЛЕЗО',benchQuality:'ТИП',benchLink:'ИСТОЧНИК',
 methodLabels:['01 / МЕТОД','02 / ПЕРВОИСТОЧНИКИ','03 / ОБНОВЛЕНИЯ'],methodTitles:['НЕ УНИВЕРСАЛЬНЫЙ РЕЙТИНГ','ТРИ ИССЛЕДОВАНИЯ. ОДИН АТЛАС.','ОТ КАРТЫ К РАДАРУ.'],
 methodParagraphs:['3D-положение задаётся редакционной классификацией, а не скоростью или GitHub stars. Близкие точки имеют похожую роль в технологическом стеке, но не обязательно одинаковые возможности.','Часть внимания оценена качественно; проверяемые метрики GitHub представлены рядом. Бенчмарки авторов и независимые воспроизведения не смешиваются в один «рейтинг».','Одноразовый срез stars, коммитов, внешних PR, релизов и проверенных обсуждений. История собрана не для всех проектов: пустые значения остаются пустыми.'],
 sourceLabels:['МАСТЕР-ОТЧЁТ','GPU / NPU / ASIC','MoE / SSD OFFLOAD'],sourceSub:['Исследование рынка · TXT ↗','Железо, ускорители, компиляторы · MD ↗','Подробное исследование движков · MD ↗'],dataLink:'СКАЧАТЬ КАТАЛОГ ↗',metricsLink:'СКАЧАТЬ МЕТРИКИ ↗',
 categories:['Запускают модели на устройствах и обеспечивают генерацию ответа.','Оптимизируют параллельные запросы, очереди, ресурсы и серверные кластеры.','Управляют размещением весов и экспертов между памятью и диском.','Используют специализированные AI-ускорители и аппаратные SDK.','Преобразуют модель в более эффективную программу для конкретного железа.','Оптимизируют отдельные операции и низкоразрядное представление весов.','Хранят и передают контекст, распределяют вычисления между машинами.','Запускают модели в браузере, телефоне и на маломощных устройствах.','Обрабатывают текст вместе с изображениями, аудио и видео.']
},
en:{
 allAttention:'ALL ATTENTION LEVELS',anyStars:'ANY GITHUB STAR TIER',stars100k:'★ 100K+',stars10k:'★ 10K–100K',stars1k:'★ 1K–10K',starsBelow1k:'★ UNDER 1K',starsUnknown:'★ NOT VERIFIED',editorialSnapshot:'EDITORIAL + VERIFIED SNAPSHOT',
 explore:'EXPLORE THE MAP ↗',examine:'EXAMINE EVIDENCE ↗',indexed:'PROJECTS INDEXED',familiesCount:'TECHNOLOGY FAMILIES',benchCount:'SOURCE-LINKED BENCHMARKS',
 viewIso:'ISOMETRIC',viewFront:'STACK',viewSide:'DEPLOYMENT',viewTop:'TOP',mapTech:'TECH MAP',mapHype:'HYPE + ★',mapEvidence:'EVIDENCE',reset:'RESET VIEW',searchPlace:'Project, technology, platform…',mapCount:'VISIBLE OBJECTS',filterHardware:'HARDWARE / PLATFORM',
 axisTechX:'How dependent the project is on a particular chip, model or weight format.',axisTechY:'Its job: from individual compute operators to a ready-to-use application.',axisTechZ:'The target: from phones and laptops to multi-server clusters.',axisHypeX:'Logarithmic GitHub star count; unverified entries occupy a separate position.',axisHypeY:'Editorial awareness tiers, not measured user adoption.',axisHypeZ:'Grouped by primary technical role.',axisEvidenceX:'How many attributed benchmark records this atlas contains. Missing ≠ no benchmarks.',axisEvidenceY:'Its place in the technology stack.',axisEvidenceZ:'Typical target environment.',
 familyHeading:'NINE TECHNOLOGY FAMILIES',directoryHeading:'THE OBJECT DIRECTORY',hypeHeading:'THE HYPE RADAR',benchmarkHeading:'BENCHMARK EVIDENCE',findingsHeading:'RESEARCH FINDINGS',methodHeading:'HOW TO READ THIS MAP',
 projectColumn:'PROJECT / DOSSIER',familyColumn:'FAMILY ↕',targetColumn:'EXECUTION TARGETS',techColumn:'TECH SIGNALS',starsColumn:'GITHUB ★ ↕',attentionColumn:'ATTENTION ↕',prev:'← PREV',next:'NEXT →',records:'RECORDS',sort:'SORT',
 hypeIntroTitle:'STARS ARE NOT ADOPTION.',hypeIntro:'Stars reflect awareness, not installations. These cards separate verified GitHub metrics, historical growth where available, and actual community reproductions. Missing values are not zero.',
 establishedDescription:'Sustained broad interest',risingDescription:'Rapidly gaining attention',emergingDescription:'Early project or research direction',nicheDescription:'Important specialized work',
 familyObservation:'Inference engineering is now a competition in <b>scheduling, memory, compilation and specialization</b>, not merely tokens per second.',
 onlyPapers:'PAPERS',onlyVendor:'AUTHOR TESTS',allStudies:'ALL STUDIES',benchProject:'PROJECT',benchResult:'REPORTED RESULT',benchMetric:'METRIC / COMPARISON',benchSetup:'CONDITIONS / HARDWARE',benchQuality:'EVIDENCE',benchLink:'SOURCE',
 methodLabels:['01 / METHODOLOGY','02 / SOURCES','03 / UPDATES'],methodTitles:['NO UNIVERSAL LEADERBOARD','THREE STUDIES. ONE ATLAS.','FROM MAP TO RADAR.'],
 methodParagraphs:['3D positions encode editorial technology categories, not speed or GitHub stars. Nearby points occupy similar parts of the stack, not necessarily identical capabilities.','Some attention signals are qualitative. Verified GitHub measurements are shown separately. Vendor benchmark numbers and independent reproductions are not merged into one ranking.','Dated snapshot of stars, commits, external PRs, releases, and confirmed discussions. Historical data is incomplete; missing values are left blank.'],
 sourceLabels:['MASTER LANDSCAPE REPORT','GPU / NPU / ASIC','MoE / SSD OFFLOAD'],sourceSub:['Market overview · TXT ↗','Hardware and compiler study · MD ↗','Detailed engine review · MD ↗'],dataLink:'DOWNLOAD PROJECT DATA ↗',metricsLink:'DOWNLOAD METRICS ↗',
 categories:['Run models on personal hardware and generate responses.','Schedule concurrent requests, memory and infrastructure across servers.','Place expert weights across SSD, RAM, GPU memory and compute devices.','Use specialized accelerators and silicon-specific inference SDKs.','Lower model graphs into efficient programs for specific hardware.','Optimize individual operators and compact numeric representations.','Store and move context and distribute execution across nodes.','Run models in browsers, phones and energy-constrained devices.','Handle text alongside images, speech and video.']
},
fr:{
 allAttention:'TOUS LES NIVEAUX D’ATTENTION',anyStars:'TOUS LES NIVEAUX ★',stars100k:'★ 100K+',stars10k:'★ 10K–100K',stars1k:'★ 1K–10K',starsBelow1k:'★ MOINS DE 1K',starsUnknown:'★ NON VÉRIFIÉ',editorialSnapshot:'ÉDITORIAL + MESURES',
 explore:'EXPLORER LA CARTE ↗',examine:'VOIR LES PREUVES ↗',indexed:'PROJETS INDEXÉS',familiesCount:'FAMILLES TECHNIQUES',benchCount:'TESTS SOURCÉS',
 viewIso:'ISOMÉTRIQUE',viewFront:'PILE',viewSide:'DÉPLOIEMENT',viewTop:'DESSUS',mapTech:'CARTE TECH.',mapHype:'INTÉRÊT + ★',mapEvidence:'PREUVES',reset:'RÉINITIALISER LA VUE',searchPlace:'Projet, technologie, plateforme…',mapCount:'OBJETS VISIBLES',filterHardware:'MATÉRIEL / PLATEFORME',
 axisTechX:'Dépendance à une puce, un modèle ou un format de poids spécifique.',axisTechY:'Du calcul élémentaire à une application prête à l’emploi.',axisTechZ:'Des téléphones et ordinateurs aux clusters de serveurs.',axisHypeX:'Étoiles GitHub à l’échelle logarithmique ; valeurs inconnues séparées.',axisHypeY:'Classement éditorial de la visibilité, pas des utilisateurs réels.',axisHypeZ:'Regroupement par rôle technique principal.',axisEvidenceX:'Nombre de tests sourcés présents dans cet atlas ; absence ≠ aucun test.',axisEvidenceY:'Niveau dans la pile technologique.',axisEvidenceZ:'Environnement visé.',
 familyHeading:'NEUF FAMILLES TECHNOLOGIQUES',directoryHeading:'LE RÉPERTOIRE DES PROJETS',hypeHeading:'LE RADAR DE POPULARITÉ',benchmarkHeading:'PREUVES DES BENCHMARKS',findingsHeading:'CONCLUSIONS DE L’ÉTUDE',methodHeading:'COMMENT LIRE CETTE CARTE',
 projectColumn:'PROJET / FICHE',familyColumn:'FAMILLE ↕',targetColumn:'MATÉRIEL CIBLE',techColumn:'TECHNOLOGIES',starsColumn:'GITHUB ★ ↕',attentionColumn:'ATTENTION ↕',prev:'← PRÉC.',next:'SUIV. →',records:'ENREGISTREMENTS',sort:'TRIER',
 hypeIntroTitle:'LES ÉTOILES NE SONT PAS DES USAGES.',hypeIntro:'Les étoiles montrent la notoriété, pas le nombre d’installations. Les cartes séparent les mesures GitHub, l’historique lorsqu’il existe, et les reproductions communautaires. Absence ≠ zéro.',
 establishedDescription:'Intérêt large et durable',risingDescription:'Intérêt en hausse rapide',emergingDescription:'Projet précoce ou piste de recherche',nicheDescription:'Travail spécialisé important',
 familyObservation:'L’inférence moderne se joue sur <b>l’ordonnancement, la mémoire, la compilation et la spécialisation</b>, pas seulement les tokens par seconde.',
 onlyPapers:'ARTICLES',onlyVendor:'TESTS AUTEURS',allStudies:'TOUTES LES ÉTUDES',benchProject:'PROJET',benchResult:'RÉSULTAT ANNONCÉ',benchMetric:'MESURE / COMPARAISON',benchSetup:'CONDITIONS / MATÉRIEL',benchQuality:'PREUVE',benchLink:'SOURCE',
 methodLabels:['01 / MÉTHODE','02 / SOURCES','03 / MISE À JOUR'],methodTitles:['PAS DE CLASSEMENT UNIQUE','TROIS ÉTUDES. UN ATLAS.','DE LA CARTE AU RADAR.'],
 methodParagraphs:['Les coordonnées 3D représentent des catégories éditoriales, et non une vitesse ou des étoiles GitHub. La proximité indique un rôle technique similaire, pas une supériorité.','Certains signaux de notoriété sont qualitatifs. Les données GitHub vérifiées sont indiquées à part. Les tests des éditeurs ne sont pas fusionnés avec les reproductions indépendantes.','Instantané ponctuel des étoiles, commits, PR externes, versions et discussions vérifiées. Les historiques manquants restent inconnus.'],
 sourceLabels:['RAPPORT GLOBAL','GPU / NPU / ASIC','MoE / SSD OFFLOAD'],sourceSub:['Cartographie du marché · TXT ↗','Matériel et compilateurs · MD ↗','Analyse technique détaillée · MD ↗'],dataLink:'TÉLÉCHARGER LES DONNÉES ↗',metricsLink:'TÉLÉCHARGER LES MESURES ↗',
 categories:['Exécutent des modèles sur les ordinateurs personnels.','Ordonnancent les requêtes et les ressources de production.','Déplacent les poids entre SSD, RAM et mémoire GPU.','Exécutent l’IA sur du matériel spécialisé et ses SDK.','Compilent les modèles pour un matériel donné.','Optimisent les opérateurs et les représentations numériques.','Conservent le contexte et répartissent les calculs.','Exécutent les modèles sur mobiles, edge et navigateurs.','Traitent textes, images, sons et vidéos.']
},
es:{
 allAttention:'TODOS LOS NIVELES DE INTERÉS',anyStars:'CUALQUIER NIVEL ★',stars100k:'★ 100K+',stars10k:'★ 10K–100K',stars1k:'★ 1K–10K',starsBelow1k:'★ MENOS DE 1K',starsUnknown:'★ SIN VERIFICAR',editorialSnapshot:'EDITORIAL + MÉTRICAS',
 explore:'EXPLORAR EL MAPA ↗',examine:'VER EVIDENCIA ↗',indexed:'PROYECTOS INDEXADOS',familiesCount:'FAMILIAS TECNOLÓGICAS',benchCount:'PRUEBAS CON FUENTE',
 viewIso:'ISOMÉTRICA',viewFront:'PILA',viewSide:'DESPLIEGUE',viewTop:'SUPERIOR',mapTech:'MAPA TEC.',mapHype:'INTERÉS + ★',mapEvidence:'EVIDENCIA',reset:'REINICIAR VISTA',searchPlace:'Proyecto, tecnología, plataforma…',mapCount:'OBJETOS VISIBLES',filterHardware:'HARDWARE / PLATAFORMA',
 axisTechX:'Dependencia de un chip, modelo o formato de pesos concreto.',axisTechY:'Desde operaciones aisladas hasta aplicaciones completas.',axisTechZ:'Desde móviles hasta clústeres de servidores.',axisHypeX:'Estrellas de GitHub en escala logarítmica; datos desconocidos separados.',axisHypeY:'Nivel editorial de visibilidad, no número de usuarios.',axisHypeZ:'Agrupación por rol técnico principal.',axisEvidenceX:'Pruebas con fuente en este atlas; ausencia no significa que no existan.',axisEvidenceY:'Nivel de la arquitectura.',axisEvidenceZ:'Entorno de ejecución típico.',
 familyHeading:'NUEVE FAMILIAS TECNOLÓGICAS',directoryHeading:'DIRECTORIO DE PROYECTOS',hypeHeading:'RADAR DE POPULARIDAD',benchmarkHeading:'EVIDENCIA DE RENDIMIENTO',findingsHeading:'HALLAZGOS DE LA INVESTIGACIÓN',methodHeading:'CÓMO LEER ESTE MAPA',
 projectColumn:'PROYECTO / FICHA',familyColumn:'FAMILIA ↕',targetColumn:'PLATAFORMAS',techColumn:'SEÑALES TÉCNICAS',starsColumn:'GITHUB ★ ↕',attentionColumn:'INTERÉS ↕',prev:'← ANTERIOR',next:'SIGUIENTE →',records:'REGISTROS',sort:'ORDENAR',
 hypeIntroTitle:'ESTRELLAS NO SON USUARIOS.',hypeIntro:'Las estrellas indican notoriedad, no instalaciones. Las fichas separan cifras GitHub verificadas, crecimiento cuando hay historial y pruebas de la comunidad. Ausencia no significa cero.',
 establishedDescription:'Interés amplio y estable',risingDescription:'Atención en rápido aumento',emergingDescription:'Proyecto inicial o investigación',nicheDescription:'Trabajo especializado importante',
 familyObservation:'La inferencia moderna compite en <b>planificación, memoria, compilación y especialización</b>, no solo en tokens por segundo.',
 onlyPapers:'ARTÍCULOS',onlyVendor:'PRUEBAS DE AUTORES',allStudies:'TODOS LOS ESTUDIOS',benchProject:'PROYECTO',benchResult:'RESULTADO PUBLICADO',benchMetric:'MÉTRICA / COMPARACIÓN',benchSetup:'CONDICIONES / HARDWARE',benchQuality:'TIPO',benchLink:'FUENTE',
 methodLabels:['01 / MÉTODO','02 / FUENTES','03 / ACTUALIZACIONES'],methodTitles:['NO ES UN RANKING UNIVERSAL','TRES ESTUDIOS. UN ATLAS.','DEL MAPA AL RADAR.'],
 methodParagraphs:['Las coordenadas 3D representan categorías editoriales, no velocidad ni estrellas GitHub. La cercanía indica un papel similar, no necesariamente una capacidad equivalente.','Parte del interés se evalúa cualitativamente. Las métricas GitHub verificadas aparecen aparte. Los resultados de proveedores no se mezclan con reproducciones independientes.','Captura puntual de estrellas, commits, PR externas, versiones y debates verificados. Los históricos incompletos permanecen vacíos.'],
 sourceLabels:['INFORME GLOBAL','GPU / NPU / ASIC','MoE / SSD OFFLOAD'],sourceSub:['Estudio del mercado · TXT ↗','Hardware y compiladores · MD ↗','Análisis profundo de motores · MD ↗'],dataLink:'DESCARGAR CATÁLOGO ↗',metricsLink:'DESCARGAR MÉTRICAS ↗',
 categories:['Ejecutan modelos en equipos personales y generan respuestas.','Gestionan solicitudes paralelas y recursos de producción.','Ubican expertos y pesos en SSD, RAM y memoria GPU.','Aprovechan aceleradores especializados y sus SDK.','Compilan gráficos de modelos para cada hardware.','Optimizan operadores y representaciones de bajo bit.','Guardan el contexto y distribuyen cálculos.','Ejecutan modelos en móviles, edge y navegadores.','Procesan texto junto a imágenes, audio y vídeo.']
},
de:{
 allAttention:'ALLE AUFMERKSAMKEITSSTUFEN',anyStars:'ALLE STERN-STUFEN',stars100k:'★ 100K+',stars10k:'★ 10K–100K',stars1k:'★ 1K–10K',starsBelow1k:'★ UNTER 1K',starsUnknown:'★ NICHT GEPRÜFT',editorialSnapshot:'REDAKTIONELL + MESSDATEN',
 explore:'KARTE ERKUNDEN ↗',examine:'BELEGE PRÜFEN ↗',indexed:'INDEXIERTE PROJEKTE',familiesCount:'TECHNOLOGIEFAMILIEN',benchCount:'TESTS MIT QUELLEN',
 viewIso:'ISOMETRISCH',viewFront:'STACK',viewSide:'EINSATZGEBIET',viewTop:'OBEN',mapTech:'TECH-KARTE',mapHype:'HYPE + ★',mapEvidence:'BELEGE',reset:'ANSICHT ZURÜCKSETZEN',searchPlace:'Projekt, Technik, Plattform…',mapCount:'SICHTBARE OBJEKTE',filterHardware:'HARDWARE / PLATTFORM',
 axisTechX:'Abhängigkeit von einem bestimmten Chip, Modell oder Gewichtsformat.',axisTechY:'Von einzelnen Rechenoperationen bis zum fertigen Produkt.',axisTechZ:'Vom Mobilgerät bis zum verteilten Servercluster.',axisHypeX:'GitHub-Sterne logarithmisch; unbekannte Werte stehen getrennt.',axisHypeY:'Redaktionelle Bekanntheit, nicht tatsächliche Nutzerzahlen.',axisHypeZ:'Gruppierung nach technischer Hauptfunktion.',axisEvidenceX:'Belegte Benchmarks in diesem Atlas. Fehlende Angaben bedeuten nicht keine Benchmarks.',axisEvidenceY:'Position im Technologie-Stack.',axisEvidenceZ:'Typische Zielumgebung.',
 familyHeading:'NEUN TECHNOLOGIEFAMILIEN',directoryHeading:'PROJEKTVERZEICHNIS',hypeHeading:'AUFMERKSAMKEITS-RADAR',benchmarkHeading:'BENCHMARK-BELEGE',findingsHeading:'FORSCHUNGSERGEBNISSE',methodHeading:'SO LIEST MAN DIE KARTE',
 projectColumn:'PROJEKT / PROFIL',familyColumn:'FAMILIE ↕',targetColumn:'AUSFÜHRUNGSZIELE',techColumn:'TECHNOLOGIEN',starsColumn:'GITHUB ★ ↕',attentionColumn:'AUFMERKSAMKEIT ↕',prev:'← ZURÜCK',next:'WEITER →',records:'EINTRÄGE',sort:'SORTIEREN',
 hypeIntroTitle:'STERNE SIND KEINE NUTZUNG.',hypeIntro:'Sterne zeigen Bekanntheit, nicht Installationen. Die Karten trennen verifizierte GitHub-Daten, verfügbares Wachstum und unabhängige Nachprüfungen. Fehlende Werte sind nicht null.',
 establishedDescription:'Breite, anhaltende Beachtung',risingDescription:'Schnell wachsende Aufmerksamkeit',emergingDescription:'Frühes Projekt oder Forschung',nicheDescription:'Wichtige spezialisierte Arbeit',
 familyObservation:'Moderne Inferenz konkurriert bei <b>Scheduling, Speicher, Kompilierung und Spezialisierung</b>, nicht nur bei Tokens pro Sekunde.',
 onlyPapers:'PAPER',onlyVendor:'AUTOREN-TESTS',allStudies:'ALLE STUDIEN',benchProject:'PROJEKT',benchResult:'GEMELDETES ERGEBNIS',benchMetric:'METRIK / VERGLEICH',benchSetup:'BEDINGUNGEN / HARDWARE',benchQuality:'BELEGE',benchLink:'QUELLE',
 methodLabels:['01 / METHODE','02 / QUELLEN','03 / UPDATES'],methodTitles:['KEIN GESAMT-RANKING','DREI STUDIEN. EIN ATLAS.','VON DER KARTE ZUM RADAR.'],
 methodParagraphs:['Die 3D-Positionen codieren redaktionelle Technologiekategorien, nicht Geschwindigkeit oder GitHub-Sterne. Nachbarschaft heißt ähnliche Rolle, nicht überlegenes Produkt.','Einige Aufmerksamkeitssignale sind qualitativ. Gemessene GitHub-Werte stehen getrennt. Anbieter-Benchmarks und unabhängige Tests werden nicht in eine Rangliste geworfen.','Einmalige Momentaufnahme von Sternen, Commits, externen PRs, Releases und geprüften Diskussionen. Fehlende Historie bleibt unbekannt.'],
 sourceLabels:['GESAMTBERICHT','GPU / NPU / ASIC','MoE / SSD OFFLOAD'],sourceSub:['Marktüberblick · TXT ↗','Hardware und Compiler · MD ↗','Technische Tiefenanalyse · MD ↗'],dataLink:'PROJEKTDATEN LADEN ↗',metricsLink:'METRIKEN LADEN ↗',
 categories:['Führen Modelle auf Geräten aus und erzeugen Antworten.','Planen parallele Anfragen und Serverressourcen.','Verteilen Expertengewichte zwischen SSD, RAM und GPU-Speicher.','Nutzen spezialisierte AI-Chips und deren SDKs.','Kompilieren Modellgraphen für einzelne Plattformen.','Optimieren Einzeloperationen und kompakte Zahlenformate.','Speichern Kontext und verteilen Berechnungen.','Führen Modelle im Browser, mobil und auf Edge-Geräten aus.','Verarbeiten Text, Bild, Audio und Video.']
}
};
const SECTION_TITLES={
ru:[['КАРТА','ТЕХНОЛОГИЙ'],['ДЕВЯТЬ','СЕМЕЙСТВ'],['КАТАЛОГ','ПРОЕКТОВ'],['РАДАР','ХАЙПА'],['БЕНЧМАРКИ','И ДОКАЗАТЕЛЬСТВА'],['ВЫВОДЫ','ИССЛЕДОВАНИЙ'],['МЕТОД','И ИСТОЧНИКИ']],
en:[['MAP THE','LANDSCAPE'],['NINE','TECHNOLOGY FAMILIES'],['THE OBJECT','DIRECTORY'],['THE HYPE','RADAR'],['BENCHMARK','EVIDENCE'],['RESEARCH','FINDINGS'],['HOW TO READ','THIS MAP']],
fr:[['CARTE DES','TECHNOLOGIES'],['NEUF','FAMILLES'],['RÉPERTOIRE','DES PROJETS'],['RADAR DE','POPULARITÉ'],['MESURES ET','PREUVES'],['CONCLUSIONS','DE RECHERCHE'],['MÉTHODE ET','SOURCES']],
es:[['MAPA DE','TECNOLOGÍAS'],['NUEVE','FAMILIAS'],['DIRECTORIO DE','PROYECTOS'],['RADAR DE','POPULARIDAD'],['PRUEBAS DE','RENDIMIENTO'],['HALLAZGOS DE','INVESTIGACIÓN'],['MÉTODO Y','FUENTES']],
de:[['KARTE DER','TECHNOLOGIEN'],['NEUN','FAMILIEN'],['PROJEKT','VERZEICHNIS'],['HYPE UND','SIGNAL'],['BENCHMARKS','UND BELEGE'],['FORSCHUNGS','ERGEBNISSE'],['METHODE UND','QUELLEN']]
};
const METHOD_MORE={
ru:['Цифры производителей не равны независимым подтверждениям. В карточках указаны аппаратная конфигурация, модель, условия и тип источника.','', 'Без истории наблюдений динамику GitHub stars нельзя восстановить по сегодняшнему числу. Следующий этап — периодический сбор в отдельном сервисе.'],
en:['Vendor-reported numbers are not independent confirmation. Project cards link to the hardware, model, test conditions and evidence type.','', 'Without dated observations, historical GitHub star growth cannot be recovered from the current total. The next step would be scheduled collection.'],
fr:['Les résultats des éditeurs ne sont pas des vérifications indépendantes. Les fiches précisent le matériel, le modèle et la source.','', 'Sans historique daté, il est impossible de reconstruire la croissance des étoiles à partir du total actuel.'],
es:['Los resultados de los proveedores no son una validación independiente. Las fichas señalan el hardware, el modelo y las fuentes.','', 'Sin observaciones históricas, el total de estrellas no permite reconstruir su crecimiento.'],
de:['Herstellerangaben sind keine unabhängige Bestätigung. Die Projektprofile nennen Hardware, Modell und Quellen.','', 'Ohne datierte Messpunkte lässt sich das historische Wachstum nicht aus der aktuellen Sternzahl rekonstruieren.']
};
const nativeT=I.t.bind(I);I.t=k=>translations[I.lang]?.[k]??nativeT(k);
I.catDesc=key=>{const idx=['local','serving','moe','npu','compiler','kernel','kv','edge','multimodal'].indexOf(key);return translations[I.lang]?.categories?.[idx]||''};
const set=(selector,k)=>{const el=document.querySelector(selector);if(el)el.textContent=I.t(k)};
const setHTML=(selector,k)=>{const el=document.querySelector(selector);if(el)el.innerHTML=I.t(k)};
const origStatic=I.static.bind(I);
I.static=()=>{
  origStatic();
  const sections=['map','taxonomy','directory','signals','benchmarks','insights','method']; sections.forEach((id,i)=>{const h=document.querySelector('#'+id+' .section-title-row h2');if(!h)return;const [before,em]=SECTION_TITLES[I.lang][i];h.innerHTML=before+' <span class="red">'+em+'</span>';});
  set('.hero-actions .primary','explore');set('.hero-actions .btn:not(.primary)','examine');
  ['indexed','familiesCount','benchCount'].forEach((key,i)=>{const el=document.querySelectorAll('.hero-number small')[i];if(el)el.textContent=I.t(key)});
  ['mapTech','mapHype','mapEvidence'].forEach((key,i)=>{const el=document.querySelectorAll('#lens-buttons button')[i];if(el)el.textContent=I.t(key)});
  ['viewIso','viewFront','viewSide','viewTop'].forEach((key,i)=>{const el=document.querySelectorAll('#view-buttons button')[i];if(el)el.textContent=I.t(key)});
  set('#map-count-label','mapCount');set('#map .filter-heading span','families');set('#map .filter-panel label[for="search"]','search');set('.filter-panel label[for="platform"]','filterHardware');
  const p=document.querySelector('#search');if(p)p.placeholder=I.t('searchPlace');
  const axis=document.querySelector('#map .axis-explanation');if(axis&&axis.dataset.lens==='taxonomy'){};
  [['.directory-section thead th:nth-child(2) button','familyColumn'],['.directory-section thead th:nth-child(1)','projectColumn'],['.directory-section thead th:nth-child(3)','targetColumn'],['.directory-section thead th:nth-child(4)','techColumn'],['.directory-section thead th:nth-child(5) button','starsColumn'],['.directory-section thead th:nth-child(6) button','attentionColumn']].forEach(([s,k])=>set(s,k));
  set('#directory-prev','prev');set('#directory-next','next');
  set('.signal-intro h3','hypeIntroTitle');set('.signal-intro p:not(.micro-label)','hypeIntro');
  ['establishedDescription','risingDescription','emergingDescription','nicheDescription'].forEach((k,i)=>{let el=document.querySelectorAll('.signal-legend small')[i];if(el)el.textContent=I.t(k)});
  setHTML('.finding-strip p','familyObservation');
  ['allStudies','onlyPapers','onlyVendor'].forEach((k,i)=>{let el=document.querySelectorAll('#bench-evidence-filters button')[i];if(el)el.textContent=I.t(k)});
  ['benchProject','benchResult','benchMetric','benchSetup','benchQuality','benchLink'].forEach((k,i)=>{let el=document.querySelectorAll('.bench-table thead th')[i];if(el)el.textContent=I.t(k)});
  ['methodLabels','methodTitles'].forEach((key)=>{document.querySelectorAll('#method .method-column').forEach((el,i)=>{let trg=el.querySelector(key==='methodLabels'?'.micro-label':'h3');if(trg)trg.textContent=I.t(key)[i]})});
  document.querySelectorAll('#method .method-column').forEach((el,i)=>{const para=el.querySelector('p');if(para)para.textContent=I.t('methodParagraphs')[i];const paras=el.querySelectorAll('p');if(paras[1]&&METHOD_MORE[I.lang][i])paras[1].textContent=METHOD_MORE[I.lang][i]});
  const reports = document.querySelector('#method .source-links');
  reports.replaceChildren(...window.ATLAS_DATA.source_reports.map(report => {
    const index = ['master','hardware','ssd'].indexOf(report.id);
    const link = document.createElement('a');
    link.href = report.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const label = document.createElement('b');
    label.textContent = I.t('sourceLabels')[index] || report.name;
    const format = document.createElement('small');
    format.textContent = I.t('sourceSub')[index] || report.format + ' ↗';
    link.append(label, format);
    return link;
  }));
  set('#method a[href="data.json"]','dataLink');set('#method a[href="signals.json"]','metricsLink');
  document.querySelectorAll('#directory-family,#directory-attention,#directory-star-tier,#directory-sort').forEach(x=>x.setAttribute('lang',I.lang));
  document.querySelectorAll('[data-i18n="editorialSnapshot"]').forEach(el=>el.textContent=I.t('editorialSnapshot'));
};
})();
