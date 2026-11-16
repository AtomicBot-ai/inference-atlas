# Углублённое исследование рынка локальных LLM inference engines на ноябрь 2026

## Главный вывод

После повторного прохода по первичным источникам картина заметно отличается от первого обзора. Рынок уже нельзя описывать как «llama.cpp плюс несколько экспериментальных SSD-offload форков». К ноябрю 2026 сформировались по крайней мере четыре отдельные архитектурные школы: универсальные локальные runtimes вроде llama.cpp/MLX/MLC; специализированные MoE-движки с RAM↔VRAM offload; SSD-native MoE-системы; и высокоспециализированные runtimes, оптимизирующие конкретные модели и конкретное железо. citeturn966883search0turn392782search0turn314404search4turn266041search0

Самое важное для Atomic Turbine: **идея «эксперты живут вне GPU, горячие кешируются, промахи исполняются/загружаются гибридно» уже commodity-функция**. Она присутствует либо как готовая реализация, либо как активно развиваемая линия сразу в llama.cpp, FreeToken, tandem.cpp, KTransformers, FastLLM, Strata, InferSSD, mollm, Pulsar и исследовательских системах SSD-LLaMA, FlashMoE, Mira и Bevy. citeturn966883search0turn266041search7turn946561search24turn966883search3turn253706search45turn360053academia24turn360275academia8turn360275academia10turn360275academia9

Зато **полноценная memory elasticity на уровне всей пользовательской машины остаётся слабо решённой задачей**. FreeToken умеет динамически перераспределять VRAM между expert cache и KV; llama.cpp позволяет статически управлять placement и размером MoE cache, но сам проект прямо отмечает, что не пытается автоматически реагировать на меняющуюся свободную память; Splash имеет memory planner; oMLX/vLLM-Metal решают admission/KV pressure прежде всего как serving-задачу. Ни один из изученных универсальных движков не даёт убедительно задокументированной политики вида «процесс имеет hard/soft global memory budget, автоматически уменьшает expert/KV/model residency при росте давления ОС и затем возвращает производительность, когда память освобождается». Это именно тот слой, где Turbine ещё может иметь выраженную дифференциацию. citeturn266041search7turn966883search4turn266041search5turn392782search27

Также обнаружились **существенные пропуски прошлого списка**: SSD-LLaMA, MoE-Infinity, FlashMoE, Bevy, Mira, Siliang Engine, Colibri, vLLM-Metal/vllm-mlx, mlx-serve, rMLX, mlxz, а из исследовательских направлений особенно важны HOBBIT, HybriMoE, SpecMD и работы по learned/predictive expert caching. citeturn360053academia24turn946561search46turn360275academia8turn360275academia9turn360275academia10turn946561search43turn946561search44turn392782search13turn107164search8turn107164search15turn107164search14

## Проверка всех ранее упомянутых движков

Ниже — состояние именно на **16 ноября 2026 года**. «Активен» означает, что репозиторий или релизы показывают работу в 2026 году; это не равно production maturity.

| Проект | Что это на самом деле | MoE/offload и memory model | Платформы / формат | Лицензия и зрелость |
|---|---|---|---|---|
| **Strata** | Отдельный C++20 runtime для больших MoE | Делит checkpoint между VRAM, RAM и NVMe; CPU/GPU/PCIe scheduling; рассчитан на модели, которые не помещаются даже в RAM | CUDA прежде всего; в текущем дереве активно расширялся набор платформ/моделей | MIT; активно развивается. Не llama.cpp wrapper. citeturn266041search0turn449344search22 |
| **Edge0** | Одновременно модели и runtime/co-design | 35B-линия использует обученный prerouter для раннего выбора экспертов и SSD streaming; новые 120B/145B используют fork Strata | macOS/iOS/Android/Windows для native engine; NVIDIA для 120B/145B Strata path | Framework Apache-2.0, edge0-strata MIT; **не универсальный runtime для произвольных MoE**, сильная зависимость от специально обученных моделей. citeturn266041search4turn266041search2turn360275search1 |
| **Splash** | Специализированный Apple-Silicon engine | Memory planner, prefix reuse, batching, DFlash2, SSD/expert paths для поддерживаемых моделей | M3+ / macOS; GGUF как вход для ряда пакетов, но runtime использует модельно-специфичные kernels/drafts | Apache-2.0; сильный engine, но архитектурно не «любой GGUF → оптимальный execution». citeturn266041search5turn266041search6 |
| **FreeToken** | Edge-native MoE serving runtime | Global expert LRU; CPU/GPU co-execution; double-buffered prefill; dynamic VRAM split между experts и KV; semantic/KV checkpoints | NVIDIA RTX 30/40/50; GGUF, FP8, MXFP4, NVFP4 и др. | Apache-2.0; одна из самых близких к Turbine архитектур. citeturn266041search7turn157762search0 |
| **tandem.cpp** | Patch set поверх конкретного llama.cpp commit | GPU expert cache + CPU execution misses + placement/offload; ориентирован прежде всего на batch-1 decode | llama.cpp ecosystem, NVIDIA и частично остальные backends наследуются от base | Это исследовательский patchset, а не стабильный независимый ABI/API. Сравнения со Strata полезны, но являются авторскими. citeturn946561search24 |
| **ds4** | Небольшой специализированный native runtime | Resident backbone + routed-expert cache + SSD streaming; KV on disk; MTP; batching; multi-GPU CUDA | Metal/CUDA/ROCm, несколько конкретных современных моделей | MIT; очень активный. Хороший reference для SSD pipeline, но сознательно не универсален. citeturn946561search10turn946561search2turn449344search0 |
| **Kapitsa** | C++20 Apple-Silicon runtime | Model-specific Metal kernels, speculative/draft verification, prefix/KV disk mechanisms, memory management | macOS/Apple Silicon; Qwen/Nemotron/Flint families | Apache-2.0; активно релизится. Оптимизации тесно связаны с поддерживаемыми model shapes. citeturn946561search1turn946561search7turn449344search2 |
| **InferSSD** | llama.cpp-based SSD-native MoE runtime | Dense/shared weights resident; routed experts читаются из GGUF/SSD по необходимости; automatic resource policy | Metal/macOS, CUDA/Linux; Windows развивается; стандартные GGUF | Apache-2.0; **один из самых прямых конкурентов Turbine**, потому что не требует собственного модельного формата. citeturn360275search3turn946561search13 |
| **Palm-Infra / mollm** | Небольшой C++ runtime Tencent Youtu | Shared bounded expert cache; async `pread`; Least-Stale-like eviction; next-layer prefetch; optional pinned cache | ARM/x86 CPU, experimental Metal; собственный `.mollm` package | Apache-2.0; очень интересен cache-policy и SSD path, менее интересен как универсальный frontend. citeturn314404search0turn314404search4turn157762search6 |
| **moe-offload** | Исследовательская лаборатория, не production runtime | Per-layer LRU, native `pread`, routing traces, optional prefetch, фиксированный cache budget | MLX Apple Silicon + llama.cpp patches | Хорошая воспроизводимая experimental baseline; автор отдельно называет код research-only. citeturn314404search1 |
| **Pulsar** | Rust/CUDA SSD-native MoE engine | NVMe experts, host cache, VRAM hot set; измеряет PCIe topology/bandwidth и размещает компоненты автоматически | Linux + CUDA; `io_uring`; multi-GPU | Сильный пример трехуровневого placement; Mac path фактически stub. citeturn314404search2turn157762search38 |
| **Slipstream** | Fork/эволюция TurboFieldfare | SSD expert streaming + bounded per-layer cache + disk-restorable KV; собственные Metal kernels | Apple Silicon, конкретная Gemma-family implementation | Очень хорошие измерения memory-vs-speed, но **model-specific**. citeturn314404search3turn157762search16 |
| **TurboFieldfare** | Swift/Metal runtime для Gemma 4 MoE | Core resident, experts streamed from SSD, маленький фиксированный RAM budget | Apple Silicon/macOS 26 | Apache-2.0; полезен как минимальный reference, не как универсальная база. citeturn314404search5turn157762search17 |
| **llama.cpp** | Базовый универсальный local runtime | CPU placement для experts, **GPU MoE cache**, CPU share для misses, tensor overrides, mmap/load modes, multi-GPU placement | CPU, Metal, CUDA, Vulkan, ROCm и др.; GGUF | MIT; теперь MoE cache делает его гораздо более серьёзным baseline, чем год назад. citeturn966883search0turn966883search1turn253706search0 |
| **KTransformers** | Heterogeneous CPU/GPU MoE framework | CPU kernels + selected GPU placement, expert scheduling/deferral, layerwise prefill; активно интегрируется с SGLang | NVIDIA + сильные x86 CPU; AVX2/AVX512/AMX, AMD BLIS path | Apache-2.0; одна из самых зрелых CPU/GPU heterogeneous систем, но предполагает серьёзный host-RAM bandwidth. citeturn966883search3turn966883search8turn966883search9turn253706search1 |
| **FastLLM** | Универсальный C++ local/server runtime | CPU/GPU/NUMA/**disk hybrid inference**, automatic deployment, expert cache; disk path поддерживает `O_DIRECT` | NVIDIA/CPU и несколько backend paths; Safetensors/FastLLM/AWQ/GGUF subset | Apache-2.0; **был недооценён в прошлом обзоре**. Его disk/expert policy стоит изучать обязательно. citeturn966883search5turn253706search45turn253706search4 |
| **AirLLM** | Layer-wise streaming framework поверх Python/HF | Стримит слой за слоем; минимизирует VRAM, но это не expert-locality-first architecture | CUDA/PyTorch; HF checkpoints | Apache-2.0; полезен как lower-bound памяти, обычно плохой кандидат для low-latency decode из-за постоянного weight movement. citeturn966883search6turn253706search2 |
| **Uzu** | Native Apple inference engine | Unified-memory-oriented execution; подробности low-level memory policy значительно менее открыто документированы, чем у llama.cpp/MLX | macOS/iOS/iPadOS Apple Silicon | Активный проект; Rust/Swift-facing APIs. Стоит бенчить, но для Turbine менее ценен как источник SSD-cache архитектуры. citeturn107164search42turn107164search28 |
| **oMLX** | MLX-based serving layer | Continuous batching, tiered KV/prompt caching, SSD cache, multi-model serving | Apple Silicon/macOS | Apache-2.0; гораздо важнее как reference для serving/memory pressure/KV, чем для expert SSD streaming. citeturn107164search0turn107164search2 |
| **NInfer** | From-scratch highly specialized CUDA runtime | Resident или CPU expert offload, native MTP/DFlash для отдельных Qwen checkpoints | RTX 5090/DGX Spark, Blackwell-oriented | Очень высокопроизводительный specialization reference; **не универсальный consumer runtime**. citeturn107164search18turn107164search7 |

Из этой таблицы особенно важно исправить три старых предположения. Во-первых, **llama.cpp теперь имеет полноценный MoE device cache**, а не только грубый `--cpu-moe`: при cache miss часть экспертов может исполняться CPU параллельно с GPU hits, а остальные переноситься в device cache. Cache budget распределяется между GPU и группами экспертов; tensor-parallel mode пока с этим cache несовместим. citeturn966883search0turn966883search2

Во-вторых, **FastLLM оказался гораздо ближе к Atomic Turbine, чем выглядел ранее**: текущая документация прямо описывает GPU expert cache и disk-backed expert data, включая `O_DIRECT` там, где он доступен. Поэтому его нужно поставить в один ряд с InferSSD/tandem.cpp при code audit, а не относить к «обычным inference engines». citeturn966883search5turn253706search45

В-третьих, Edge0 — это не хороший пример универсального predictive-prefetch engine. Его наиболее интересная техника — **trained routing replacement**: prerouter не просто угадывает будущую загрузку, а становится частью execution path; quality loss компенсируется Recover-LoRA. Поэтому перенести Edge0-подход в Turbine для произвольного GGUF без переобучения нельзя. citeturn360275search1turn266041search4

## Что действительно нового появилось за пределами исходного списка

Самый серьёзный пропуск — **SSD-LLaMA**. В сентябрьской работе 2026 года система прямо формулирует архитектуру, очень близкую к тому, что мог бы стать Turbine: SSD → RAM → VRAM hierarchy, специальный SSD delivery pipeline и balanced CPU/GPU hybrid execution при ограниченной RAM. Авторы заявляют 2.10–15.58× улучшение decode относительно выбранных baselines и демонстрируют >1 tok/s для trillion-parameter MoE на RTX 5090 с ≤32 GB host RAM. Это **авторский результат исследования**, а не независимая верификация, но как architecture prior работа чрезвычайно важна. [Paper](https://arxiv.org/abs/2609.18110) citeturn360053academia24

**MoE-Infinity** также нельзя пропускать. Это более ранняя, но зрелая линия: usage-aware expert caching/prefetching, Hugging Face-compatible interface и более поздний serving layer с continuous batching/paged KV. Её главное значение для Turbine — не конкретные TPS, а то, что request-level routing history можно использовать для планирования expert residency на горизонте нескольких слоёв, а не ограничиваться локальным LRU. [Code](https://github.com/efficientmoe/moe-infinity) citeturn946561search46

**FlashMoE 2026** исследует непосредственно SSD cache replacement. Вместо чистого LRU/LFU используется маленькая обучаемая политика, комбинирующая recency и frequency; авторы сообщают до 51% улучшения cache hit rate и до 2.6× ускорения относительно выбранных baselines. Однако открытый runtime существенно менее зрел, чем paper, поэтому эту работу следует воспринимать прежде всего как policy research, а не готовую зависимость. [Paper](https://arxiv.org/abs/2601.17063) citeturn360275academia8turn360053search0

Ещё важнее новая работа **Bevy**, опубликованная 3 ноября 2026 года. Её вывод почти противоположен всей моде на route prediction: когда есть значимый GPU expert cache, speculative prefetch может **ухудшать** ситуацию, потому что ошибочная предзагрузка съедает bandwidth и cache capacity. Bevy вместо предсказания разрешает готовым requests «убегать вперёд» по слоям, пока другие ждут экспертов, тем самым естественным образом открывая будущий route и перекрывая I/O. Авторы заявляют до 3.46× относительно llama.cpp и до 1.55× относительно лучшего tested prefetch baseline. Для Turbine это очень важный архитектурный сигнал: scheduler может быть более ценным, чем ML predictor. [Paper](https://arxiv.org/abs/2611.04794) citeturn360275academia9

**Mira** предлагает другую сильную идею: два отдельных GPU tiers — **HOT** для устойчиво полезных экспертов и **STAGE** для временно предсказанных. Это принципиально лучше простого единого LRU, потому что ошибочный prefetch не обязан вытеснять устойчивый hot working set. Mira использует lightweight predictors на два слоя вперёд плюс специальное compressed expert representation; опубликованные ускорения также остаются авторскими. [Paper](https://arxiv.org/abs/2609.38090) citeturn360275academia10

Наконец, из production-ish проектов стоит добавить **Siliang Engine** и **Colibri**. Siliang — experimental llama.cpp fork, ориентированный специально на MoE; Colibri строит явную иерархию hot GPU / warm RAM / cold NVMe и поддерживает CUDA/Vulkan paths. Оба значительно менее проверены, чем llama.cpp или KTransformers, но являются прямыми архитектурными конкурентами Turbine. citeturn946561search43turn946561search44

## Что происходит в больших inference frameworks

У **vLLM** в 2026 году уже есть несколько вещей, которые важно не реализовывать заново без причины: expert parallelism, динамический EPLB, selective parameter offloading и prefetch groups, а speculative stack поддерживает draft-model, MTP, EAGLE3, suffix/ngram и DFlash. При этом его CPU offload концептуально остаётся «виртуальным расширением VRAM»: offloaded weights приходится передавать при каждом forward, поэтому для single-user SSD-native Turbine это скорее reference implementation scheduler/KV, а не готовая архитектурная основа. citeturn877633search0turn877633search1turn877633search2

Особенно изменился Apple landscape: существует официальный community plugin **vLLM-Metal**, который переносит scheduler, paged KV и OpenAI serving semantics vLLM на MLX/Metal. Это означает, что Turbine на Mac уже конкурирует не только с llama.cpp и MLX-LM, но и с полноценным concurrent-serving stack. [vLLM-Metal](https://github.com/vllm-project/vllm-metal) citeturn392782search13turn392782search27

**SGLang** остаётся в основном datacenter-oriented, но его MoE scheduler имеет очень полезные идеи: two-batch overlap, single-batch overlap, DeepEP/EPLB и отдельные MoE backends для speculative model. Для Turbine это источник решений по overlap и scheduling, а не кандидат на M4 Max runtime. citeturn877633search3turn877633search4

**TensorRT-LLM** аналогично полезен как reference для того, как организовать TP/EP/hybrid ETP и speculative execution. В актуальной документации есть MTP, EAGLE3, DFlash, suffix-automaton и dynamic-tree verification. Но TensorRT-LLM привязан к NVIDIA stack и потому не решает задачу универсального local runtime. citeturn877633search6turn877633search7

**ExLlamaV3** стал гораздо более интересным для MoE, чем ExLlamaV2: текущая версия поддерживает expert parallel, CPU offload, continuous/dynamic batching, speculative decoding и EXL3/QTIP-derived quantization. Для NVIDIA consumer GPUs это уже серьёзный конкурент llama.cpp и FreeToken, хотя он не решает SSD-native Mac/AMD задачу. [Code](https://github.com/turboderp-org/exllamav3) citeturn877633search8turn877633search9

**MLC-LLM** по-прежнему выигрывает не необычным expert cache, а универсальностью backend abstraction: CUDA, ROCm, Vulkan, Metal, мобильные backends и WebGPU обслуживаются одним compiler/runtime stack. Для Atomic Turbine особенно интересен MLC как пример того, как не привязать scheduling API к одной GPU архитектуре. Однако документация MLC формулирует основное ограничение традиционно: model/runtime должны укладываться в memory/compute budget backend; SSD-native MoE не является центральной архитектурой проекта. citeturn392782search0turn392782search39

На Mac отдельно стоит наблюдать за **mlx-serve, rMLX, mlxz, oMLX и vllm-mlx**. Эти проекты быстро забирают production ergonomics, которые раньше были слабым местом MLX: continuous batching, OpenAI/Anthropic APIs, tiered/persistent KV, multimodal models и model pooling. Если Turbine будет только «ещё одним быстрым CLI», это уже не конкурентное преимущество. citeturn107164search8turn107164search15turn107164search14turn107164search0turn392782search17

Сам **MLX-LM** также нельзя считать простым research frontend: текущий generation path поддерживает draft speculative decoding и quantized KV, prompt-cache persistence развивается, а MLX shared-memory model хорошо соответствует Apple unified memory. При этом в 2026 году были реальные correctness issues вокруг speculative generation и prompt-cache reuse — полезное напоминание, что сложное кеширование требует отдельных correctness gates, а не только TPS benchmarks. citeturn392782search3turn392782search6turn392782search20turn392782search33

## Архитектурные нюансы, которые важны для Turbine

### Expert cache: LRU уже недостаточно

У llama.cpp policy сегодня относительно проста: device budget распределяется между группами experts; cache предназначен прежде всего для small-batch decode/speculation. mollm использует shared cache и учитывает положение слоя в текущем pass, а moe-offload экспериментирует с per-layer budgets. FlashMoE и Mira идут дальше в learned/adaptive policies. citeturn966883search0turn314404search4turn314404search1turn360275academia8turn360275academia10

Для Turbine я бы **не строил один LRU на все уровни**. Практичнее разделить как минимум:

`pinned` → никогда не вытесняемые backbone/shared tensors  
`hot` → подтверждённый рабочий набор  
`stage` → speculative/prefetched experts  
`cold` → SSD-only

Так ошибочный predictor не разрушает полезную residency. Эта рекомендация следует из сочетания Mira и отрицательного результата Bevy относительно агрессивного prefetch. citeturn360275academia10turn360275academia9

### SSD I/O: page cache нельзя путать с управляемым кешем

Большинство простых `mmap`-решений фактически перекладывают eviction на OS VM subsystem. Это удобно, но делает RSS, page-cache residency и latency менее предсказуемыми. mollm специально использует asynchronous `pread`, FastLLM имеет direct-I/O path, Pulsar зависит от `io_uring`, а ds4 имеет отдельную SSD-streaming subsystem. Для Turbine, если обещание продукта — **жёстко ограничивать реальную память**, OS-managed mmap одного недостаточно. citeturn314404search4turn253706search45turn314404search2turn946561search2

На macOS ситуация особенно тонкая: shared/unified memory, compressed memory, file-backed pages и wired allocations дают разные цифры в RSS/physical footprint. mollm прямо pin'ит expert cache, поскольку иначе compressor может сжать холодные anonymous expert buffers, после чего latency внезапно включает decompression. Поэтому Turbine должен отдельно измерять **RSS, physical footprint, wired memory, compressor use и swap**, а не публиковать одно число «RAM used». citeturn314404search4

### CPU/GPU hybrid execution

llama.cpp уже позволяет исполнять долю cache misses на CPU одновременно с GPU hits. FreeToken оптимизирует эту долю в зависимости от bandwidth. KTransformers строит вокруг heterogeneous computation практически весь runtime. tandem.cpp показывает, что для batch-1 потребительского GPU такой overlap способен дать большой эффект. citeturn966883search0turn266041search7turn966883search3turn946561search24

Следовательно, статическое правило «hit → GPU, miss → load GPU» слишком примитивно. Нужен cost model примерно:

`T_cpu(expert)` vs `T_ssd→ram + T_ram→gpu + T_gpu(expert)`

с учётом уже занятых PCIe/SSD bandwidth и возможности overlap. На Apple Silicon второй transfer отсутствует как физическая копия в классическом смысле unified-memory architecture, поэтому тот же scheduler нельзя просто перенести с NVIDIA. MLX специально строится вокруг shared memory Apple Silicon. citeturn392782search2

### Prefetch — не бесплатная победа

Это, пожалуй, самый важный новый результат исследования. Edge0 показывает, что **если изменить модель**, можно добиться очень сильного deterministic prerouting. Mira показывает потенциал predictive staging. Но Bevy показывает, что в обычном runtime prediction может ухудшить cache efficiency, а MacPaw обнаружила, что даже speculative decoding в целом не даёт автоматического end-to-end выигрыша на Apple Silicon. citeturn360275search1turn360275academia10turn360275academia9turn360275search7

Поэтому MANTIS-подобную функцию в Turbine надо делать **опциональной policy**, а не фундаментом runtime. Сначала scheduler без prediction; затем trace-driven oracle; затем predictor; и только после этого сравнивать полезный overlap с wasted bytes.

### KV cache и expert cache должны конкурировать за один budget

Это хорошо сформулировано FreeToken: свободная VRAM динамически перераспределяется между expert residency и KV. Для длинного контекста дополнительный гигабайт KV иногда приносит больше throughput/TTFT, чем дополнительный гигабайт hot experts; для короткого batch-1 decode — наоборот. citeturn266041search7

Именно здесь я вижу ядро Turbine:

`total memory budget → model core + expert cache + KV + scratch + safety reserve`

а не независимые knobs `--expert-cache`, `--kv-cache`, `--gpu-layers`.

### Correctness — отдельная ось

Некоторые высокие TPS достигаются приблизительными режимами: skipping experts, relaxed acceptance, routing replacement или агрессивной quantization. Например, TensorRT-LLM прямо документирует relaxed MTP acceptance; Edge0 изменяет routing и компенсирует качество дополнительным обучением; tandem.cpp отдельно помечает tail skipping как approximate. Поэтому benchmark Turbine обязательно должен отделять **bit/greedy-equivalent execution** от quality-changing modes. citeturn877633search7turn360275search1turn946561search24

## Что это означает конкретно для Atomic Turbine

Для **M4 Max 48 GB** я бы не писал новый compute runtime с нуля. Экосистема Metal/MLX/llama.cpp уже слишком быстро развивается, а специализированные Splash/Kapitsa/ds4 способны выигрывать именно потому, что тратят огромные усилия на kernels и model-specific layouts. Turbine выгоднее владеть **resource manager + expert storage/cache/scheduler layer**, а низкоуровневый GEMM/attention backend сначала брать из существующих систем. citeturn266041search6turn946561search7turn946561search10turn392782search2

На Mac наиболее реалистичные bases для прототипов:

**llama.cpp backend** — лучшая универсальность GGUF, уже есть CPU-MoE и MoE cache.  
**MLX backend** — лучший доступ к Apple shared-memory semantics и экспериментам с allocations.  
**Отдельный native I/O manager** — чтобы expert storage не зависел от mmap/page cache.

Это позволяет сравнить identical scheduler/cache policy поверх двух compute backends. citeturn966883search0turn392782search2

Для **Ryzen AI 7 PRO 350 / Radeon 860M** ситуация менее комфортная. vLLM официально поддерживает ROCm GPUs в целом, но из этого нельзя делать вывод, что конкретная интегрированная Radeon 860M является полноценным поддерживаемым production target; MLC имеет Vulkan/ROCm backends, а llama.cpp остаётся наиболее переносимым путём. Поэтому Turbine должен рассматривать 860M прежде всего как **shared-memory Vulkan/CPU hybrid target**, пока конкретный ROCm path не будет воспроизведён на машине. citeturn392782search10turn392782search0

По лицензиям ядро экосистемы довольно благоприятно для коммерческой интеграции: llama.cpp, Strata и ds4 — MIT; FreeToken, KTransformers, FastLLM, AirLLM, Palm-Infra, Kapitsa, TurboFieldfare и InferSSD используют permissive Apache-2.0/MIT-лицензии в своих кодовых базах. Однако **лицензия движка не даёт автоматически права распространять model weights, derived drafts, prerouters или converted artifacts**. Например, NInfer прямо указывает отдельные лицензии исходной Qwen-модели и NVIDIA-derived weights; tandem.cpp использует artifacts с Qwen Community License. Поэтому Turbine должен хранить provenance/license metadata отдельно для runtime, kernels, conversion code и каждого model artifact. citeturn253706search0turn449344search22turn449344search0turn157762search0turn253706search1turn253706search4turn253706search2turn157762search6turn449344search2turn157762search17turn107164search18turn449344search1

Я бы разделил стратегию Turbine на три слоя:

- **Turbine Resource Plane**: глобальный hard/soft memory budget, pressure feedback, admission, expert/KV/scratch allocation, graceful shrink/grow.
- **Turbine Expert Plane**: SSD↔RAM↔GPU hierarchy, HOT/STAGE cache, async I/O, CPU/GPU execution cost model, trace instrumentation.
- **Backend adapters**: llama.cpp/ggml сначала, MLX/Metal вторым backend, Vulkan/AMD третьим.

Такой дизайн намного сложнее скопировать простой feature-by-feature конкуренцией и не требует одновременно выигрывать у Splash в Metal GEMM, у NInfer на RTX 5090 и у vLLM в batching.

## План воспроизводимых тестов

Главная проблема большинства опубликованных сравнений — разные model files, quantization, context, sampling, draft weights, OS cache state и hardware. Даже Splash сравнивает свои результаты на конкретных model packages и собственной benchmark selection, tandem.cpp публикует результаты своего harness, а Slipstream хотя и документирует protocol лучше многих, всё равно измеряет один Mac. Поэтому их числа полезны как evidence of possibility, но **не как единая таблица рейтинга**. citeturn266041search6turn946561search24turn314404search3

Для Atomic Turbine я бы зафиксировал один reproducibility suite:

| Измерение | Что фиксировать |
|---|---|
| **Correctness** | greedy tokens vs reference; logits checksum на выбранных слоях; exact route IDs; никаких expert skips в baseline |
| **Quality** | MMLU/GPQA/GSM8K/coding subset до и после quantization/approximation; отдельно для speculative и router-changing modes |
| **TTFT** | cold OS cache, warm OS cache и warm Turbine cache как три разных режима |
| **Prefill** | 1k, 4k, 16k, 32k, 64k context |
| **Decode** | 512–2048 generated tokens, batch 1 |
| **Concurrency** | 1/2/4/8 requests; aggregate tok/s + p50/p95 ITL |
| **Memory** | RSS, physical footprint, wired/pinned, GPU allocation, swap/compressor, KV bytes, expert-cache bytes |
| **Storage** | actual bytes read/token, random-read IOPS, queue depth, cache-hit rate, prefetched-but-unused bytes |
| **CPU/GPU overlap** | CPU compute time, GPU active time, transfer stalls, SSD wait |
| **Elasticity** | уменьшать available budget во время generation: например 36→28→20→28 GB без reload |
| **Recovery** | latency и correctness после memory pressure, cache eviction и process resume |

На **M4 Max 48 GB** главным A/B-набором я бы сделал `llama.cpp current master`, `MLX-LM`, `mollm`, `InferSSD`, `ds4` где модель поддерживается, `Splash/Kapitsa` где есть эквивалентный checkpoint, и prototype Turbine. MLX-vs-llama comparisons уже показывают, что даже на одной машине разница зависит от workload: независимый публичный benchmark на M5 Max обнаружил преимущество MLX-LM по decode примерно от 1.9% до 11.5%, но llama.cpp выигрывал один короткий prefill case. То есть универсального «Metal backend X быстрее» нет. citeturn107164search22

Особенно полезен эксперимент **cache oracle**: записать реальный routing trace, затем offline проиграть его через LRU, LFU, Least-Stale, HOT/STAGE, FlashMoE-style learned replacement и Belady oracle. Это даст верхнюю границу того, сколько вообще можно выиграть policy-инженерией на конкретной модели **до написания runtime code**. Именно такой trace-driven подход уже используется в moe-offload, а свежая литература показывает, что routing locality плохо описывается обычным temporal LRU. citeturn314404search1turn360275search6

Следующий эксперимент — **prefetch accounting**. Для каждого алгоритма считать не только hit rate, а:

`useful_prefetch_bytes / total_prefetch_bytes`

`stall_time_saved / IO_time_added`

`hot_entries_evicted_by_prefetch`

`p95 ITL`

Это критично из-за результата Bevy: высокий predictor recall ещё не означает лучший end-to-end inference. citeturn360275academia9

И наконец, ключевой benchmark Turbine должен быть не «максимальный tok/s», а **Pareto frontier memory ↔ latency**. Slipstream уже хорошо показывает, почему это важно: на одном Mac увеличение expert slots улучшает decode лишь до определённого момента, после чего дополнительная residency перестаёт окупаться; полностью resident llama.cpp остаётся быстрее, если память есть. Значит, хороший elastic runtime должен автоматически искать knee этой кривой, а не просто пытаться занять максимум RAM. citeturn314404search3

## Приоритет исследований и итоговая архитектурная ставка

После полного обзора я бы изменил порядок code audit относительно предыдущего плана.

**Первый эшелон**: `llama.cpp`, `FastLLM`, `FreeToken`, `InferSSD`, `tandem.cpp`, `mollm`, `SSD-LLaMA`. Здесь находится почти вся непосредственно релевантная механика: placement, three-tier cache, CPU/GPU overlap, direct I/O, adaptive cache, elastic VRAM и GGUF compatibility. citeturn966883search0turn253706search45turn266041search7turn360275search3turn946561search24turn314404search4turn360053academia24

**Второй эшелон**: `ds4`, `Pulsar`, `Slipstream`, `Strata`. Они дадут хорошие implementation patterns по SSD streaming, async I/O, multi-device placement и минимальному memory footprint, но хуже подходят как универсальная основа. citeturn946561search10turn314404search2turn314404search3turn266041search0

**Третий эшелон**: Splash, Kapitsa, NInfer, TensorRT-LLM, SGLang. Здесь следует заимствовать kernel/scheduling/speculative идеи, а не архитектуру целиком. citeturn266041search6turn946561search7turn107164search18turn877633search7turn877633search3

Самая перспективная ставка Atomic Turbine после этого исследования выглядит уже не как **«SSD-offload engine»**, а как:

> **memory-elastic heterogeneous local inference runtime, который управляет model weights, expert residency, KV, CPU/GPU execution и SSD как единым ограниченным ресурсом и способен динамически уступать память операционной системе без перезапуска модели.**

SSD streaming здесь лишь один механизм. Expert caching — второй. CPU/GPU overlap — третий. Speculative decoding — четвёртый и опциональный.

Такое позиционирование заметно менее занято рынком.

И я бы **не делал trained predictor обязательной частью архитектуры**. Сначала deterministic scheduler + HOT/STAGE cache + trace-based policy + global memory controller. После этого — Bevy-style runahead scheduling. И только если профилирование показывает оставшиеся SSD stalls — learned route prediction. Свежие результаты Edge0, Mira, Bevy и MacPaw вместе показывают, что predictive/speculative механизмы могут быть как очень эффективными, так и отрицательными в зависимости от hardware и workload. citeturn360275search1turn360275academia10turn360275academia9turn360275search7

Если свести весь рынок к одному техническому тезису: **в 2026 году проблема уже не в том, как заставить огромный MoE работать с SSD. Это уже умеют многие. Нерешённая более общая задача — как автоматически и корректно управлять всей memory hierarchy локальной машины в реальном времени, сохраняя предсказуемую latency и не мешая пользователю работать.** Именно вокруг этого я бы строил Atomic Turbine.