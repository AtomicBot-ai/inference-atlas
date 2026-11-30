# Лекция: инженерная карта LLM inference

Черновой маршрут на 55–60 минут. Использовать собранный сайт. Данные проекта — редакционные досье, не независимое подтверждение каждого заявления. Численных обещаний скорости без измерений не давать.

## 0–8 мин: анатомия запроса
Открыть `learn.html#anatomy`. Объяснить: prompt → prefill → autoregressive decode. KV-cache хранит вычисленные K/V, а не текст ответа. TTFT включает не только prefill, но и очередь и другие накладные расходы. TPS decode и throughput всей системы — разные величины. Общая память и аппаратное исполнение обслуживают обе фазы.

## 8–18 мин: фундаментальные ограничения
Открыть `learn.html#bottlenecks`. Capacity: веса + KV + workspace; bandwidth: сколько байтов надо прочитать на токен; compute: арифметика и эффективность kernels; context: рост KV и attention; concurrency: конкуренция за ресурсы; network: передача и синхронизация; portability: форматы и backend. Упрощённый предел для memory-bound decode при batch=1: bandwidth / bytes read per token; не считать его универсальным прогнозом. Покажите, что offload переносит ограничение из объёма в I/O.

## 18–28 мин: карта индустрии
`index.html#map`, затем `learn.html#stack`. 3D-координаты являются редакционными характеристиками, а не рейтингом. Показать разные слои: продукт, serving, runtime, компилятор, kernels/ускоритель. vLLM и FlashAttention нельзя сопоставлять как однотипные продукты. Пример: один runtime использует несколько backend и kernel libraries.

## 28–45 мин: механизмы
`learn.html#mechanisms`. Paged KV (vLLM), prefix reuse (SGLang), tiered KV (oMLX/LMCache), tiled attention (FlashAttention), expert streaming (Strata/InferSSD/Bevy), quantization + fused dequant (AWQ/Marlin), disaggregation (Dynamo/Mooncake), hardware-specific kernels (FastFlowLM). Для каждого: что экономит, что не экономит, где платим цену. Открывать ссылки на dossier decisions и primary sources. Не приписывать движку свойство, если его реализация не подтверждена.

## 45–55 мин: архитектурные различия
`learn.html#compare`. Сравнить llama.cpp, vLLM и Strata, затем oMLX и SGLang. Unknown означает недостаток редакционных связей, а не отсутствие функции. Объяснить три разные цели: универсальность, concurrent serving, capacity. Пример: больше RAM не гарантирует больше TPS; prefix cache не помогает уникальному промпту.

## 55–60 мин: выводы
Нет универсально лучшего runtime. Оценивать workload, model architecture, hardware, memory, latency/throughput targets, quality и совместимость форматов. Возврат к 3D Atlas и вопросы.

## Если времени 20 минут
5 мин anatomy, 5 мин bottlenecks, 7 мин три механизма (Paged KV, expert streaming, quantization), 3 мин comparison. Не пытаться показать весь каталог.
