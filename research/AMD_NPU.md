# Полный рынок локального LLM inference в 2026: GPU, NPU, iGPU, ANE, SSD-offload, компиляторы и архитектура Atomic Turbine

## Карта рынка: локальный inference уже нельзя описывать словом «движок»

Предыдущее исследование действительно было слишком смещено в сторону **MoE + SSD-offload**. На ноябрь 2026 года рынок локального inference фактически распался минимум на пять разных технологических слоёв: низкоуровневые compute-backends, графовые компиляторы, собственно LLM runtimes, serving/scheduling systems и продукты, которые объединяют несколько движков. Сравнивать, например, `llama.cpp`, ONNX Runtime, FastFlowLM, TensorRT-LLM и Windows ML как равноправные «движки» некорректно: они находятся на разных уровнях стека. citeturn983951search0turn952086search2turn226309search4turn582018search1

Упрощённая таксономия выглядит так:

| Уровень | Что делает | Примеры |
|---|---|---|
| Hardware backend | Исполняет kernels на конкретном ускорителе | CUDA, HIP/ROCm, Metal, Vulkan, SYCL, QNN/HTP, XDNA, Intel NPU |
| Graph compiler | Преобразует/оптимизирует вычислительный граф | MIGraphX, OpenVINO, IREE, TVM/MLC, Core AI/Core ML, IRON/MLIR-AIE |
| LLM runtime | Token loop, KV, attention, sampling, model loader | llama.cpp, MLX-LM, FastFlowLM, GenieX, ExLlamaV3, DwarfStar |
| Scheduler / serving | Batching, KV paging, prefix reuse, multi-GPU | vLLM, SGLang, TensorRT-LLM, OpenVINO GenAI |
| Product/orchestrator | Автовыбор backend, модельный менеджмент, API | Lemonade, Windows ML, Strata, Edge0, Splash, Kapitsa |

Именно между этими слоями сегодня находится наиболее интересный незакрытый рынок: **нет общепринятого локального runtime, который одинаково хорошо использует GPU, iGPU, NPU, CPU, RAM и SSD как единый ресурсный пул**. Windows ML движется в эту сторону на Windows, Core AI — на Apple, Lemonade — преимущественно вокруг AMD, но ни один из них пока не является универсальным аналогом «локального CUDA для всех ускорителей и всех LLM». citeturn952086search2turn937062search0turn952086search4

### Расширенный shortlist рынка

Ниже уже не только SSD-offload-проекты, а реальная карта инструментов, которые имеет смысл учитывать для Atomic Turbine.

| Проект / стек | Главный target | Сильная сторона | Тип |
|---|---|---|---|
| llama.cpp / GGML | CPU + почти все GPU | GGUF, portability, hybrid CPU/GPU | Runtime |
| MLX / MLX-LM | Apple GPU | Unified memory, широкая модельная база | Framework/runtime |
| Core AI | Apple CPU/GPU/ANE | Новый Apple unified AI stack | Compiler/runtime |
| ANEMLL | Apple ANE | Реальный LLM inference на ANE | Runtime/research |
| ANEMLL Forge | Apple ANE | 3-bit LLM, длинный контекст | Research/runtime |
| Splash | Apple Metal | DFlash2, memory planner | Specialized runtime |
| Kapitsa | Apple Metal | KFlash, aggressive model specialization | Specialized runtime |
| Uzu | Apple Silicon | Rust native inference | Runtime |
| Strata | CUDA/HIP/SYCL/Metal | MoE heterogeneous scheduling | Runtime/product |
| DwarfStar / ds4 | Metal/CUDA/ROCm | SSD streaming, model-specialized | Runtime |
| FreeToken | NVIDIA + CPU | Elastic expert execution | Runtime |
| tandem.cpp | llama.cpp + CPU/GPU | MoE CPU/GPU cache | Runtime |
| InferSSD | Metal/CUDA | Standard GGUF SSD streaming | Runtime |
| Edge0 | Apple/Android/Windows | Trained prerouter, SSD | Model/runtime |
| KTransformers | CPU+GPU | Heterogeneous MoE | Runtime/backend |
| MoE-Infinity | CPU+GPU | Expert prefetch/caching | Research/runtime |
| SSD-LLaMA | SSD/RAM/GPU | Native three-tier expert hierarchy | Research |
| DiskLLM | SSD | Disk-backed KV/model state | Runtime |
| ExLlamaV3 | NVIDIA consumer GPUs | Extreme low-bit CUDA inference | Runtime |
| vLLM | NVIDIA/AMD/Intel/Apple plugin | Serving, paged KV, batching | Serving |
| SGLang | NVIDIA/AMD/Intel/Ascend | Radix cache, serving, speculation | Serving |
| TensorRT-LLM | NVIDIA | Production CUDA LLM stack | Serving/runtime |
| TensorRT-RTX | RTX | Client-side optimized inference | Compiler/runtime |
| ATOM | AMD Instinct | AITER optimized ROCm serving | Serving/runtime |
| MIGraphX | AMD GPU | Graph compilation | Compiler |
| ROCm/HIP | AMD GPU/APU | Native AMD GPU compute | Backend |
| FastFlowLM | AMD XDNA2 | Direct NPU LLM runtime | Runtime |
| IRON / MLIR-AIE | AMD XDNA | NPU programming/compiler | Compiler |
| Ryzen AI OGA | AMD NPU+iGPU | Hybrid NPU/GPU LLM | Runtime |
| Lemonade | AMD + others | Backend orchestration | Product |
| OpenVINO | Intel CPU/GPU/NPU | Unified Intel runtime | Compiler/runtime |
| OpenVINO GenAI | Intel | LLM pipelines/KV/speculation | Runtime |
| IPEX-LLM | Intel | Historical XPU/NPU path | Legacy/runtime |
| llama.cpp SYCL | Intel GPU | GGUF on Arc/iGPU | Runtime backend |
| Genie / GenieX | Qualcomm | HTP/NPU GenAI | Runtime |
| QAIRT/QNN | Qualcomm | Native Hexagon stack | Compiler/runtime |
| ORT QNN EP | Qualcomm | Portable ONNX → HTP | EP/backend |
| Windows ML | Windows NPUs/GPUs | Unified EP acquisition | Platform runtime |
| ONNX Runtime GenAI | Multi-vendor | Generative loop + EP abstraction | Runtime |
| MLC-LLM | Vulkan/CUDA/Metal/etc. | Compiler-driven portability | Runtime/compiler |
| IREE | Vulkan/etc. | Portable ahead-of-time compiler | Compiler |
| ExecuTorch | mobile/embedded | Multi-NPU backend architecture | Runtime/compiler |
| LiteRT-LM | Android/iOS | Mobile CPU/GPU/NPU | Runtime |
| HailoRT GenAI | Hailo-10H | Discrete low-power accelerator | Runtime |
| TT-Metalium/TTNN | Tenstorrent | Open accelerator stack | Compiler/runtime |
| tt-inference-server | Tenstorrent | OpenAI API/continuous batching | Serving |
| RKLLM/RKNN3 | Rockchip | Edge NPU LLMs | Runtime/compiler |
| NeuroPilot | MediaTek | Mobile NPU | Compiler/runtime |
| Exynos AI Studio/LiteCore | Samsung | Exynos NPU | Compiler/runtime |
| Ethos-U + ExecuTorch | Arm embedded NPU | Tiny transformer workloads | Embedded stack |
| Mooncake | Datacenter GPUs | Tiered/disaggregated KV | KV infrastructure |

Большинство из этих проектов активно развиваются в 2026 году, но уровень зрелости очень различается: от production-grade TensorRT-LLM/vLLM/OpenVINO до экспериментальных ANE/XDNA/SSD-систем. citeturn582018search0turn582018search6turn605768search18turn937062search8turn881077academia7


## AMD: самый важный рынок для Turbine, потому что здесь есть CPU, iGPU и отдельный XDNA NPU

Для твоего **ThinkPad с Ryzen AI 7 PRO 350, 32 GB RAM, Radeon 860M и XDNA2 NPU** особенно важно разделять два совершенно разных ускорителя: Radeon 860M — это RDNA 3.5 GPU с ISA `gfx1152`, а XDNA2 — отдельная NPU-архитектура. Они имеют разные драйверы, компиляторы, допустимые операции, форматы моделей и memory model. Radeon 860M в официальной ROCm-матрице действительно фигурирует как `gfx1152`; Ryzen AI 7 PRO 350 имеет 50+ TOPS NPU. citeturn226309search6turn226309search7

### Radeon 860M: Vulkan против ROCm/HIP

Для GPU-части сейчас наиболее практичны три пути.

**llama.cpp + Vulkan** остаётся самым универсальным: стандартные GGUF, сравнительно небольшая зависимость от ROCm compatibility matrix и хороший Windows/Linux story. llama.cpp имеет Vulkan, HIP, SYCL, CUDA, Metal и CPU backends, а также CPU+GPU hybrid inference. citeturn983951search0turn983951search1

**llama.cpp + ROCm/HIP** теперь существенно более реалистичен, чем год-два назад. AMD уже документирует llama.cpp как поддерживаемый workload и публикует инструкции для Radeon и Ryzen APUs на Linux и Windows. citeturn582018search5

**vLLM на AMD APU** тоже перестал быть чисто серверной историей: актуальная документация vLLM перечисляет Ryzen AI MAX / AI 300 `gfx1150/1151` в числе поддерживаемых AMD targets, а ROCm 10.1 уже валидирует vLLM на `gfx1150/1151/1152`. Для конкретного Ryzen AI 7 PRO 350 `gfx1152` официальная ROCm-матрица уже включает ONNX Runtime и MIGraphX, а vLLM support в ROCm документации развивается быстрее, чем раньше. citeturn582018search3turn582018search6

Но для Turbine Vulkan всё ещё очень ценен: он переносится между AMD, Intel, NVIDIA и Qualcomm GPU, тогда как ROCm привязывает реализацию к AMD. IREE тоже прямо рассматривает Vulkan как cross-vendor compute target и оценивает поддержку RDNA как один из наиболее зрелых Vulkan paths. citeturn382066search3

### XDNA2 NPU: здесь ситуация изменилась радикально

В 2025 NPU на Ryzen AI часто выглядел как маркетинговый Copilot+ accelerator. В 2026 это уже не так.

AMD официально поддерживает **NPU-only** и **hybrid NPU+iGPU LLM inference** через ONNX Runtime GenAI. Для Ryzen AI 300/400 поддерживаются оба режима. В hybrid-схеме AMD заявляет динамическое распределение работы между NPU и iGPU, а документация явно говорит об оптимизации prefill/decode. citeturn226309search1turn226309search2

Это принципиально важнее самого числа TOPS.

В текущем AMD OGA stack существуют две NPU-конфигурации:

- **Token Fusion** — ориентирована на более длинный контекст.
- **Full Fusion** — ориентирована на максимальную производительность.

И prefill, и decode могут выполняться полностью на NPU; hybrid использует оба ускорителя. citeturn226309search2

Для твоего Ryzen AI 7 PRO 350 это особенно актуально: он относится к Strix/Kraken generation с XDNA2, то есть попадает в современную support line. Старые Ryzen AI 7000/8000/200 с XDNA1 в новом FastFlowLM runtime не поддерживаются. citeturn952086search5turn226309search5

### FastFlowLM, FastFlow SDK и IRON

FastFlowLM — гораздо более важный проект, чем выглядел в предыдущем обзоре. Это фактически **нативный LLM runtime для XDNA2**, а не просто ONNX wrapper. FastFlow SDK включает FastFlowLM, HRX runtime, IRON/iron-tools и low-level operator stack. AMD прямо называет текущий релиз early access, поэтому API и model registry пока нестабильны. citeturn226309search4

IRON интересен ещё сильнее с точки зрения Turbine. Это open-source Python/MLIR-AIE stack, через который можно строить непосредственно NPU operators и whole-model graphs. AMD перечисляет GEMM/GEMV, attention, normalization, RoPE и другие primitives, а также полноценные NPU implementations Llama, Granite и Gemma-class моделей. На XDNA2 несколько операторов могут быть объединены в один full-device image, чтобы промежуточные tensors оставались на NPU. citeturn226309search3

То есть появляется возможность сделать не только:

`Turbine → AMD API → NPU`

но и потенциально:

`Turbine scheduler → собственный XDNA backend → IRON operators`

Это уже намного более интересная архитектурная возможность.

Однако есть важное ограничение: FastFlowLM-runtime открыт, но часть готовых NPU binaries поставляется отдельно и имеет собственные binary license terms. IRON README прямо это отмечает. citeturn226309search3

### Windows и Linux у AMD существенно отличаются

На Windows официальный путь — Ryzen AI Software + ONNX Runtime GenAI + VitisAI/XDNA stack. Hybrid NPU+iGPU на сегодня наиболее полно документирован именно там. Lemonade прямо предупреждает, что Ryzen AI Software NPU/hybrid implementation остаётся Windows-oriented. citeturn952086search4

На Linux ситуация стала гораздо интереснее: FastFlowLM работает на XDNA2 через `amdxdna`, XRT и NPU firmware, с поддержкой Ubuntu, Arch и других систем. В документации требуется kernel 7.0+ либо DKMS driver, firmware 1.1.0.0+ и соответствующий XRT runtime. citeturn952086search5

Это означает, что **Linux Turbine backend для NPU уже реалистичен**, но он скорее должен строиться вокруг FastFlowLM/IRON, чем вокруг Windows Ryzen AI OGA.

### ATOM — не NPU runtime

Это нужно отдельно зафиксировать, потому что название легко вводит в заблуждение.

ATOM — AMD AITER Optimized Model — это high-performance LLM serving engine для **ROCm GPU**, прежде всего Instinct MI300/MI350. Его текущая официальная support matrix ориентирована на MI355X, MI300X и MI250X. Это не XDNA runtime и не решение для Radeon 860M NPU. citeturn952086search6turn952086search7

Но для Turbine он полезен как источник architecture ideas: современные model runners, FP4/FP8, MTP, MoE, hybrid attention и новые model topologies уже быстро появляются в ATOM. citeturn952086search6


## Intel, Qualcomm и Windows: NPU inference превращается в отдельный большой рынок

### Intel: OpenVINO сейчас важнее IPEX-LLM

Intel обладает одним из наиболее цельных стеков:

`PyTorch/ONNX → OpenVINO → GenAI pipeline → CPU / Arc GPU / NPU`

OpenVINO 2026.4 поддерживает современный GenAI stack, speculative decoding, MTP, INT4 KV cache и длинный контекст; NPU plugin имеет собственный compiler path и profiling через VTune. citeturn226309search9turn605768search8turn605768search13

OpenVINO GenAI поддерживает LLM и VLM на NPU. Для Lunar Lake и последующих NPU есть NF4 support; модели можно заранее компилировать в NPU blob. citeturn605768search32

Очень показательно, что Intel оптимизирует отдельно CPU, GPU и NPU, а не пытается делать вид, что NPU автоматически лучший выбор для всего LLM. Последние speculative/MTP улучшения OpenVINO относятся прежде всего к CPU/GPU; NPU развивается отдельно и имеет более строгие ограничения graph shape и compilation. citeturn226309search9turn605768search18

IPEX-LLM исторически был важным мостом к Intel GPU и NPU и поддерживал llama.cpp API, low-bit inference и Arc/iGPU/NPU. Но для новой архитектуры Turbine его я бы уже не выбирал основой: ecosystem сейчас смещён в сторону OpenVINO, а independent benchmark projects указывают на архивирование IPEX-LLM upstream в январе 2026. citeturn605768search1turn605768search21

Для Intel Arc остаются два особенно интересных пути:

`llama.cpp + SYCL/XMX`

и

`OpenVINO GenAI`.

llama.cpp имеет XMX/DPAS path и Level Zero backend через SYCL. citeturn983951search1turn605768search19

### Qualcomm: GenieX выглядит очень сильным ответом на проблему NPU fragmentation

Qualcomm имеет аппаратный Hexagon/HTP NPU и собственный стек QAIRT.

QAIRT объединяет SNPE, QNN и GENIE. QNN даёт низкоуровневый контроль над оператором и accelerator backend; GENIE добавляет LLM/GenAI execution. citeturn226309search8turn605768search5

Но важнейшая новость 2026 — **GenieX**.

Qualcomm позиционирует GenieX как объединение llama.cpp и QAIRT: GGUF модели получают широкую совместимость через llama.cpp, а поддерживаемые paths могут использовать Qualcomm NPU/GPU/CPU. GenieX работает на Windows, Android и Linux и предоставляет OpenAI-compatible API. citeturn605768search2turn605768search3

Это очень близко к той продуктовой философии, которую я бы рекомендовал Turbine:

> portable model format + generic fallback + vendor-native accelerated path.

Qualcomm AI Hub уже публикует готовые GenieX packages для Qwen, LFM и других моделей на Snapdragon X. citeturn605768search6turn605768search10

Альтернативный переносимый путь — ONNX Runtime QNN Execution Provider. ORT официально тестирует QNN на Snapdragon X под Windows и Android. Но для максимальной HTP performance модели зачастую нужно подготовить и скомпилировать в Qualcomm-specific context binaries, то есть ONNX сам по себе не устраняет vendor compilation step. citeturn605768search0turn605768search41turn605768search47

### Windows ML может стать фактической универсальной NPU abstraction layer для Windows

Это один из наиболее важных пропущенных ранее проектов.

Windows ML в 2026 — системная ONNX Runtime distribution, которая умеет динамически получать hardware-specific Execution Providers. Microsoft явно позиционирует её как abstraction над CPU, GPU и NPU. citeturn952086search2

Уже доступны, среди прочих:

- Qualcomm Hexagon NPU EP.
- AMD VitisAI EP.
- GPU paths.
- experimental WebGPU EP.

Причём Microsoft может обновлять эти EP отдельно через Windows infrastructure. citeturn952086search1

Для GenAI есть отдельный ONNX Runtime GenAI Windows ML package, который включает generation loop, KV cache, sampling и grammar/tool calling. Пока API остаётся preview. citeturn952086search0

Это потенциально очень сильный backend для Turbine на Windows: вместо поддержки каждого NPU SDK напрямую часть hardware detection и EP installation можно делегировать Windows ML.

Но это **не отменяет vendor-specific model constraints**. EP abstraction переносит API, но не гарантирует, что один ONNX graph одинаково эффективно или вообще полностью исполнится на Qualcomm, AMD и Intel NPU. Если unsupported operators приводят к partition/fallback, производительность может резко снижаться — ONNX Runtime прямо предупреждает об этом для mobile EPs. citeturn605768search39


## Apple: ANE — не «ещё один GPU», и новый Core AI существенно меняет рынок

На Apple нужно разделять четыре вычислительных пути:

**CPU / Accelerate**

**GPU / Metal**

**MLX на CPU/GPU**

**ANE через Core ML/Core AI**

MLX официально работает на CPU и GPU и использует unified memory; **MLX сам по себе не является ANE runtime**. citeturn937062search4

Это важное различие: многие обсуждения ошибочно называют любой локальный Apple inference «Neural Engine».

### Core AI меняет стратегическую картину

В 2026 Apple представила Core AI как новый стек для запуска моделей на Apple Silicon через CPU, GPU и Neural Engine. Он включает модельный формат `.aimodel`, optimization tooling, ahead-of-time compile и debugging/profiling. citeturn937062search0

Apple также открыла Foundation Models abstraction: сторонний локальный LLM может предоставляться через единый `LanguageModel` protocol. Apple отдельно показывает Core AI provider и MLX provider, то есть сама Apple теперь признаёт два разных local inference paths: Core AI/ANE-oriented и MLX/GPU-oriented. citeturn937062search1turn937062search2

Для Turbine это очень важная возможность: на macOS можно интегрироваться с Foundation Models protocol и при этом выбирать backend самостоятельно.

### ANEMLL показывает, что ANE способен на реальный LLM decode

ANEMLL занимается именно porting LLM на Apple Neural Engine через Core ML/Core AI, поддерживая Llama, Qwen и Gemma. Но ограничения заметны: в публичном проекте указывается, например, ограничение качества LUT4 quantization из-за отсутствия желаемого block quantization path. citeturn937062search7

ANEMLL Forge ещё интереснее: проект уже экспериментирует с Qwen3.8-27B на M6 ANE, 3-bit vector quantization и контекстом до 192K. Это не универсальный production engine, а research stack, но он показывает, что ANE нельзя списывать со счетов как accelerator «только для камер». citeturn937062search8

При этом ANE требует гораздо более жёсткой model specialization, чем Metal/MLX. Именно поэтому универсальный GGUF → ANE backend пока значительно сложнее универсального GGUF → Metal backend.

### Metal-рынок уже крайне конкурентный

MLX-LM поддерживает тысячи Hugging Face моделей и prompt caching, используя unified memory Apple Silicon. citeturn937062search5

llama.cpp остаётся универсальным GGUF baseline.

Splash использует специализированные Metal kernels, automatic memory planning, DFlash2, prefix caching и concurrent batching. citeturn937062search10

Kapitsa специализируется ещё агрессивнее; в ноябре 2026 проект заявляет поддержку очень быстрых Qwen/Nemotron execution paths и SSD streaming больших моделей. Эти цифры являются авторскими и требуют независимого воспроизведения, но сам стек явно активен. citeturn937062search9

Uzu предлагает отдельный Rust-based inference engine с unified memory и broad model abstraction. citeturn952086search8

DwarfStar идёт в противоположную сторону: вместо универсальности намеренно поддерживает несколько конкретных frontier-моделей и глубоко оптимизирует их под Metal/CUDA/ROCm, SSD streaming, long-context и multi-node execution. citeturn817302search6

Именно здесь появляется важный стратегический выбор для Turbine:

**универсальность как llama.cpp/MLX**

или

**model-specific extreme optimization как Splash/Kapitsa/ds4**.

Сделать обе вещи одним backend крайне сложно.


## Ускорители вне PC: что действительно применимо к LLM, а что пока остаётся маркетингом или embedded niche

### Hailo

Hailo-10H — один из редких discrete edge accelerators, для которого LLM inference уже является реальной поддерживаемой функцией, а не только roadmap. Hailo официально заявляет поддержку LLM/VLM и GenAI через HailoRT и собственный model zoo; среди опубликованных моделей есть Qwen3-1.7B, Llama 3.2 1B и Qwen Coder 1.5B. citeturn780619search0turn780619search1

Но portability пока ограничена. В середине 2026 Hailo прямо сообщал, что пользователь не может произвольно компилировать собственный LLM обычным публичным workflow; экспериментальный community compiler появился позднее, но multi-token KV path там ещё не полностью стабилен. citeturn780619search3turn780619search4

Следовательно, для Turbine Hailo backend имеет смысл как plugin, но не как core platform.

### Tenstorrent

Tenstorrent существенно интереснее архитектурно. TT-Metalium полностью открыт и даёт прямой контроль над Tensix cores, NoC и data movement. Над ним находятся TTNN и TT-Forge/TT-MLIR. citeturn780619search7turn780619search9

В 2026 Tenstorrent также показывает компактный Thunderbolt accelerator для GenAI и имеет официальный `tt-inference-server` с continuous batching, multi-model support и OpenAI API. citeturn780619search6turn780619search8

Для Turbine это интересный долгосрочный accelerator plugin, особенно если архитектура будет строиться вокруг абстракции «memory domain + compute domain + transfer cost», а не вокруг GPU API.

### Rockchip

Rockchip стал намного серьёзнее для LLM edge inference. RKNN3/RKLLM3 уже ориентированы не только на vision. В 2026 Rockchip публично заявляет поддержку моделей 0.5B–8B и собственные decode optimizations на RK1820/RK1828. Vendor benchmark для Qwen3-8B сообщает 61 tok/s на RK1828, но это следует воспринимать как vendor result, пока он не воспроизведён независимо. citeturn780619search10

Это отдельный рынок дешёвых embedded inference boxes, а не конкурент M4 Max или Ryzen AI laptop.

### MediaTek

MediaTek NeuroPilot — настоящий NPU stack, поддерживающий Edge AI, ONNX/TensorFlow и transformer workloads. Но полный GenAI toolchain всё ещё существенно закрыт: Public tier ограничен, Basic/Premium требуют vendor access или NDA, а часть LLM SDK недоступна публичному разработчику. citeturn891224search2turn891224search4turn891224search7

Для Turbine это означает высокую integration cost и низкую приоритетность без OEM-партнёрства.

### Samsung

Samsung развивает Exynos AI Studio/LiteCore и NPU-specific model compilation. Публичный stack существует, включая ExecuTorch integration, но по ширине доступных LLM workflows он пока заметно уступает Qualcomm. citeturn891224search23turn891224search26

### Arm Ethos-U

Ethos-U85 поддерживает Transformer operators, INT8 weights/activations и до 4 TOPS, но это embedded-class NPU с очень небольшим on-chip SRAM. Его «generative AI» use cases сейчас относятся скорее к tiny transformer / tiny diffusion задачам, чем к полноразмерным desktop LLM. citeturn891224search0turn891224search3

Для Atomic Turbine это не первичный target.

### Google Coral Edge TPU

Coral имеет смысл оставить в карте edge accelerators, но не в shortlist LLM backends. Архитектура Edge TPU исторически ориентирована на сильно квантованные TFLite inference graphs и small models; на современном рынке LLM ей значительно ближе vision/embedded inference, чем autoregressive transformer decode. Поэтому я бы не инвестировал в Coral backend на раннем этапе Turbine.

Именно здесь полезно не попадать в ловушку «есть NPU = можно быстро запускать LLM». Для LLM критичны не только TOPS, но также:

- memory bandwidth;
- модель поддерживаемых quant formats;
- dynamic shapes;
- attention/KV primitives;
- host-device synchronization;
- ability to keep KV/state resident;
- compiler graph restrictions;
- runtime cost на один decode step.

AMD, Intel и Qualcomm уже создают специализированные GenAI stacks именно потому, что generic NPU inference API для этого недостаточно. citeturn226309search2turn605768search32turn226309search8


## GPU, compiler и serving ecosystems: что было недооценено в первом отчёте

### NVIDIA

Для NVIDIA существует три разных класса решений.

**TensorRT-LLM** — production LLM serving: paged KV, in-flight batching, multi-GPU/multi-node, FP8/INT8/INT4. citeturn582018search0turn582018search1

**TensorRT-RTX** — более компактный runtime для consumer RTX. Он умеет JIT-компилировать engine на клиентской машине; прямой native LLM deployment не является основной API, но LLM paths доступны через Windows ML/ORT GenAI. citeturn582018search2

**ExLlamaV3** — очень сильный local-consumer runtime. В 2026 у него есть EXL3 quantization, 2–8 bit KV cache, expert parallelism, CPU offload, continuous/dynamic batching и speculative decoding. citeturn983951search2turn983951search3

Именно ExLlamaV3 не хватало в первоначальном shortlist: для RTX workstation это один из главных competitors по single-user local inference.

### AMD GPU

ROCm стал гораздо шире: AMD официально поддерживает vLLM, SGLang, MIGraphX, ATOM и ONNX Runtime. citeturn582018search3turn582018search8

MIGraphX — это graph compiler/inference runtime, не прямой аналог llama.cpp. Он особенно полезен как вариант AOT/JIT optimization слоя для ONNX-style model graphs. citeturn582018search4

### Intel GPU

Intel путь сегодня:

`OpenVINO GenAI`

или

`llama.cpp SYCL/XMX`

или

`vLLM XPU`

vLLM уже имеет Intel XPU support, включая tensor parallel и beta pipeline parallel. citeturn582018search6

### Cross-vendor GPU: Vulkan становится стратегически важным

MLC-LLM — один из наиболее сильных cross-platform runtimes, который был недооценён в прошлом обзоре. Он поддерживает CUDA, ROCm, Metal, Vulkan, WebGPU и mobile GPU targets, используя TVM/ML compilation. citeturn382066search0turn382066search1

IREE решает немного другую задачу: это compiler/runtime infrastructure, который может генерировать Vulkan workloads для AMD, Intel, NVIDIA, Qualcomm и ARM GPU. citeturn382066search3

Для Turbine оба проекта важны не столько как готовый end-user engine, сколько как доказательство, что **portable compiled kernels поверх Vulkan/MLIR вполне реалистичны**.

### vLLM и SGLang — это уже не только серверный датацентр

vLLM поддерживает NVIDIA, AMD, Intel и Apple через hardware plugin architecture. Apple support реализован через community vLLM-Metal/MLX plugin. citeturn582018search6turn582018search7

SGLang к концу 2026 поддерживает NVIDIA, AMD, Intel, Ascend и другие accelerators и развивается вокруг prefix sharing, speculative decoding, unified memory и prefill/decode disaggregation. citeturn983951search6turn983951search7

Это важно для Turbine, потому что часть будущих локальных use cases будет не «один чат — одна модель», а:

- несколько concurrent agents;
- coding agent + embedding model;
- VLM + text model;
- hot switching;
- shared prompt prefixes.

Здесь scheduler может оказаться важнее одного быстрого GEMM kernel.

### KV cache становится отдельным инфраструктурным рынком

Mooncake на серверном рынке показывает направление будущего: KV рассматривается как отдельный storage/data-movement layer, который можно размещать на GPU, host memory и внешнем storage и передавать между prefill/decode workers. Он уже интегрируется с vLLM, SGLang и TensorRT-LLM. citeturn983951search4turn983951search5

Для desktop это пока избыточно, но архитектурный принцип очень полезен: **KV cache не обязан принадлежать конкретному model process**.

Это потенциально один из ключевых innovation gaps Turbine.


## SSD/MoE часть остаётся важной, но теперь это только один сегмент

Первоначальный список по SSD-offload всё ещё актуален.

Strata сегодня уже поддерживает CUDA, HIP, SYCL и Metal и активно оптимизируется в том числе под Strix Halo и Intel Arc; в ноябрьском релизе появились отдельные gfx1151 kernels и Intel Arc fixes. citeturn817302search0turn817302search1turn817302search2

FreeToken теперь поддерживает GGUF напрямую, использует llama.cpp kernels, CPU/GPU expert strategies и широкий набор современных MoE architectures. citeturn817302search5

InferSSD остаётся одним из самых чистых примеров standard-GGUF SSD streaming поверх llama.cpp. citeturn881077search0

DwarfStar/ds4 — специализированный Metal/CUDA/ROCm engine с SSD streaming и поддержкой multi-system execution. citeturn817302search6

KTransformers эволюционировал в heterogeneous CPU/GPU MoE backend и теперь тесно интегрирован с SGLang. citeturn881077search4turn881077search5

MoE-Infinity использует activation-aware expert tracing, prefetching и caching. citeturn881077search3

SSD-LLaMA исследует уже полноценную SSD→RAM→VRAM иерархию и CPU/GPU balancing для trillion-scale MoE. Заявленные paper gains впечатляют, но это именно research result, а не переносимый benchmark между всеми runtime. citeturn881077academia7

Edge0 остаётся интересным благодаря trained prerouter, но его современные 120B/145B paths уже используют fork Strata. Кроме того, framework и модели имеют разные условия лицензирования: framework code открыт, но коммерческое использование части Edge0 model releases требует отдельного разрешения. citeturn817302search3turn817302search7

DiskLLM расширяет идею SSD уже на KV cache и persistent sessions, а не только на веса. Авторские memory numbers требуют независимой проверки, но сама архитектурная идея важна. citeturn881077search1

Главный вывод здесь поменялся:

**SSD-offload — не продуктовая категория. Это один из memory tiers будущего local inference runtime.**


## Где на самом деле остаются инновационные пробелы и какой должна быть Atomic Turbine

После расширения рынка я бы значительно изменил исходную концепцию Turbine.

### Самый сильный gap: единый heterogeneous runtime scheduler

Практически все существующие системы оптимизируют один из путей:

`GPU`

или

`NPU`

или

`CPU + GPU`

или

`RAM + SSD + GPU`.

Очень мало кто решает задачу:

`CPU + GPU + NPU + RAM + VRAM/shared RAM + SSD`

как **одну scheduling problem**.

AMD hybrid OGA уже показывает, что prefill и decode имеет смысл размещать на разных accelerator classes. citeturn226309search2

Lemonade документирует практическую схему, где NPU выполняет prompt processing, а GPU — token generation. citeturn952086search4

SGLang и Mooncake в серверном мире показывают, что даже prefill и decode можно разделять между отдельными workers и memory domains. citeturn983951search4turn983951search7

Отсюда возникает гораздо более интересная Turbine architecture:

```text
                 Turbine Scheduler
                        │
      ┌─────────────────┼──────────────────┐
      │                 │                  │
   Compute          Memory Planner      Model IR
      │                 │                  │
 ┌────┼─────┐       ┌───┼─────┐       ┌────┼─────┐
 CPU GPU NPU       RAM KV SSD       GGUF ONNX Native
```

Backend не должен решать, где живёт вся модель. **Scheduler должен решать, где лучше выполнить конкретную фазу или группу операторов.**

### Turbine должен различать prefill и decode

Prefill и decode — совершенно разные workloads.

Prefill:

- высокий arithmetic intensity;
- большие GEMM;
- хорошо масштабируется на GPU/NPU;
- latency определяется prompt length.

Decode:

- маленькие batch dimensions;
- часто memory-bandwidth bound;
- требует постоянного обращения к KV и weights;
- чувствителен к launch overhead.

Поэтому схема:

**NPU prefill → GPU decode**

может быть лучше NPU-only или GPU-only даже при одинаковом model graph. AMD уже реализует похожую hybrid philosophy. citeturn226309search2turn952086search4

На Apple потенциальный аналог:

**ANE prefill / selected blocks → Metal decode**

или наоборот для конкретной модели.

Публичного универсального production runtime для такого arbitrary ANE/Metal partitioning я не нашёл. Это выглядит одним из наиболее интересных research gaps.

### Второй сильный gap: runtime resource elasticity

Большинство runtimes спрашивают:

> «Сколько памяти я могу занять?»

Turbine должен спрашивать:

> «Сколько памяти сейчас безопасно занимать?»

Это другое направление.

Memory controller должен динамически управлять:

- resident model weights;
- hot experts;
- KV pages;
- draft model;
- GPU carve-out;
- NPU state;
- SSD cache;
- OS memory pressure.

MLX уже сталкивается с wired-memory limit для больших моделей на macOS. citeturn937062search5

OpenVINO начинает добавлять idle-model unloading. citeturn226309search9

FreeToken и SSD runtimes работают над динамическим expert residency. citeturn817302search5turn881077academia7

Но полноценного **OS-aware memory elasticity controller** для локальных multi-backend LLM я не вижу.

### Третий gap: portable model package с несколькими representations

GGUF великолепен для llama.cpp-class runtimes, но NPU ecosystems требуют других representations.

AMD XDNA: ONNX/compiled artifacts/FastFlow representations. citeturn226309search2turn226309search4

Qualcomm: QNN/Genie artifacts либо GGUF через GenieX. citeturn605768search3turn605768search41

Intel: OpenVINO IR / compiled blob. citeturn605768search32

Apple ANE: Core AI/Core ML model format. citeturn937062search0turn937062search7

Поэтому идея «GGUF как единственный формат Turbine» теперь выглядит ограничивающей.

Я бы сделал:

```text
Turbine Model Bundle

manifest.json
tokenizer/
weights.gguf
weights.onnx
amd-xdna/
qualcomm-qnn/
intel-openvino/
apple-coreai/
draft/
quality.json
```

Не все representations обязаны присутствовать. Turbine выбирает лучший имеющийся вариант и всегда имеет generic GGUF fallback.

Это похоже на Vulkan shader cache или game asset bundles больше, чем на классический ML checkpoint.

### Четвёртый gap: один cost model для разных accelerators

У каждого backend нужно измерять не только nominal TOPS, а реальную стоимость:

```text
operator cost =
compute latency
+ data transfer
+ compilation/JIT
+ memory pressure
+ power penalty
+ synchronization
```

После калибровки Turbine может автоматически решить:

- attention → NPU;
- MoE expert → GPU;
- cold expert → CPU/SSD;
- embeddings → CPU;
- prefill → NPU;
- decode → GPU;
- draft → ANE/NPU;
- target → GPU.

И это уже действительно новая продуктовая архитектура.

### Эксперименты, которые я бы провёл на твоём железе

Для **Ryzen AI 7 PRO 350 / 32 GB / Radeon 860M / XDNA2** я бы сравнил четыре режима на одной и той же архитектуре модели:

| Experiment | Backend |
|---|---|
| Baseline | llama.cpp CPU |
| GPU | llama.cpp Vulkan |
| GPU native | llama.cpp ROCm |
| NPU | FastFlowLM |
| NPU | OGA NPU-only |
| Hybrid | OGA NPU+iGPU |
| Turbine prototype | NPU prefill + Vulkan/ROCm decode |

Измерять не только tok/s, а:

- TTFT при 128 / 1K / 8K / 32K prompt;
- decode TPS;
- wall power;
- battery drain;
- package temperature;
- RAM commit;
- GPU shared memory;
- NPU utilization;
- KV growth;
- context scaling;
- model conversion time;
- startup/compile time;
- output quality относительно FP16 reference.

На **M4 Max 48 GB**:

| Experiment | Backend |
|---|---|
| GGUF baseline | llama.cpp Metal |
| Native Apple | MLX-LM |
| Specialized Metal | Splash |
| Specialized Metal | Kapitsa |
| Rust | Uzu |
| ANE | Core AI / ANEMLL supported model |
| SSD | InferSSD / ds4 |
| Turbine | dynamic Metal/CPU/SSD |
| Research | ANE + Metal partition |

Такой benchmark даст гораздо больше информации о будущем Turbine, чем ещё один тест SSD expert cache.


## Итоговая стратегия Atomic Turbine

После полного обзора рынка я бы больше **не позиционировал Atomic Turbine как новый inference engine**.

Это слишком узко и автоматически ставит проект в конкуренцию с llama.cpp, MLX, OpenVINO, TensorRT, GenieX, FastFlowLM, Splash, Strata и десятками специализированных runtimes.

Лучшее позиционирование:

> **Atomic Turbine — universal local inference orchestration runtime для heterogeneous consumer hardware.**

Его ключевой актив — не собственный GEMM.

Его ключевой актив должен быть:

**одна модель → несколько representations → несколько accelerators → один динамический scheduler → один memory budget.**

Первая версия может выглядеть так:

```text
                 Atomic Turbine
                       │
             Runtime / Scheduler
                       │
        ┌──────────────┼──────────────┐
        │              │              │
    llama.cpp       Native NPU       Native GPU
        │              │              │
 GGUF CPU/GPU     AMD FastFlow      MLX / Metal
 Vulkan/ROCm      Windows ML        ROCm / CUDA
                       │
                Qualcomm / Intel
```

Следующий слой:

```text
Memory Fabric

VRAM / Unified RAM
       ↓
Hot weight cache
       ↓
Cold RAM
       ↓
SSD
       ↓
Persistent KV / model state
```

И поверх этого:

```text
Cost-based placement

prefill
decode
experts
attention
KV
draft
embeddings
vision encoder
```

В таком виде Turbine не пытается переписать лучший CUDA kernel ExLlamaV3 или лучший ANE kernel ANEMLL. Он использует их как backends.

Я бы ранжировал направления разработки следующим образом:

| Приоритет | Направление | Почему |
|---|---|---|
| **P0** | Backend abstraction + benchmark harness | Без этого невозможно сравнивать GPU/NPU честно |
| **P0** | Memory/resource controller | Наиболее явно незакрытая ниша |
| **P0** | llama.cpp GGUF backend | Максимальная совместимость |
| **P0** | AMD FastFlowLM/XDNA backend | Ключевой differentiator на твоём ThinkPad |
| **P1** | MLX/Metal backend | M4 Max |
| **P1** | Windows ML/ORT backend | AMD + Intel + Qualcomm abstraction |
| **P1** | Phase-aware prefill/decode scheduling | Самый интересный hybrid experiment |
| **P1** | Persistent/tiered KV | Агенты и длинные сессии |
| **P2** | ANE/Core AI backend | Большой потенциал, высокая сложность |
| **P2** | SSD expert streaming | Уже crowded, но полезен как memory tier |
| **P2** | vLLM/SGLang-compatible serving | Multi-agent workloads |
| **P3** | Qualcomm GenieX | После стабилизации Windows ARM target |
| **P3** | Intel OpenVINO | Когда появится Intel test hardware |
| **P3** | Hailo/Tenstorrent/Rockchip plugins | Отдельный edge market |

Самый важный вывод расширенного исследования:

**главная незакрытая проблема edge inference в 2026 году — уже не «как запустить модель, которая не помещается в VRAM».**

Эту задачу решают десятки проектов.

Гораздо менее решённая проблема звучит так:

> **как автоматически использовать все вычислительные и memory resources локальной машины как единую систему, сохраняя совместимость моделей, предсказуемую память, качество ответа, энергоэффективность и возможность быстро менять backend.**

AMD уже показывает NPU+GPU hybrid. citeturn226309search2 Qualcomm объединяет generic GGUF и native NPU через GenieX. citeturn605768search3 Windows ML пытается унифицировать vendor execution providers. citeturn952086search1turn952086search2 Apple создаёт единый model abstraction поверх Core AI и MLX. citeturn937062search1 SGLang/vLLM решают scheduling и cache orchestration в серверном мире. citeturn582018search6turn983951search7 SSD-LLaMA, InferSSD и Strata решают memory hierarchy для огромных MoE. citeturn881077academia7turn881077search0turn817302search1

Но **единого consumer-oriented runtime, который соединяет все эти идеи одновременно**, на исследованном рынке я не нашёл.

Именно здесь Atomic Turbine может иметь гораздо более сильную техническую нишу, чем ещё один быстрый GGUF/SSD inference engine.