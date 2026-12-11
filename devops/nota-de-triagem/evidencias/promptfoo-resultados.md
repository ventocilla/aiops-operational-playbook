# Real promptfoo results (CP08)

Generated from the JSON of each real run (promptfoo 0.127.0). Cost is the promptfoo estimate, not an invoice.

## run1

Result: 4 passed, 2 failed, 0 API errors (of 6 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| alerta1 | google:gemini-3.1-flash-lite | FAIL | 10700 | 0.000559 | 138 | latency | Latency 10700ms is greater than threshold 5000ms |
| alerta1 | openai:gpt-4.1-mini | OK | 3263 | 0.000732 | 127 | - | - |
| alerta2 | google:gemini-3.1-flash-lite | FAIL | 22510 | 0.000500 | 102 | latency | Latency 22510ms is greater than threshold 5000ms |
| alerta2 | openai:gpt-4.1-mini | OK | 1877 | 0.000677 | 98 | - | - |
| alerta3 | openai:gpt-4.1-mini | OK | 1984 | 0.000694 | 108 | - | - |
| alerta3 | google:gemini-3.1-flash-lite | OK | 2516 | 0.000528 | 121 | - | - |

## run2

Result: 4 passed, 1 failed, 1 API errors (of 6 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| alerta1 | openai:gpt-4.1-mini | OK | 4630 | 0.000386 | 127 | - | - |
| alerta1 | google:gemini-3.1-flash-lite | OK | 1470 | 0.000565 | 142 | - | - |
| alerta2 | google:gemini-3.1-flash-lite | ERROR | 8239 | 0.000000 | None | - | Error: No candidates returned in API response.  Got response: {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand |
| alerta2 | openai:gpt-4.1-mini | OK | 2217 | 0.000322 | 92 | - | - |
| alerta3 | google:gemini-3.1-flash-lite | FAIL | 8952 | 0.000543 | 131 | latency | Latency 8952ms is greater than threshold 5000ms |
| alerta3 | openai:gpt-4.1-mini | OK | 1953 | 0.000344 | 105 | - | - |

## run3

Result: 4 passed, 1 failed, 1 API errors (of 6 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| alerta1 | google:gemini-3.1-flash-lite | ERROR | 983 | 0.000000 | None | - | Error: No candidates returned in API response.  Got response: {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand |
| alerta1 | openai:gpt-4.1-mini | OK | 2482 | 0.000386 | 127 | - | - |
| alerta2 | openai:gpt-4.1-mini | OK | 1830 | 0.000336 | 101 | - | - |
| alerta2 | google:gemini-3.1-flash-lite | OK | 1114 | 0.000495 | 99 | - | - |
| alerta3 | google:gemini-3.1-flash-lite | FAIL | 81597 | 0.000504 | 105 | latency | Latency 81597ms is greater than threshold 5000ms |
| alerta3 | openai:gpt-4.1-mini | OK | 2732 | 0.000344 | 105 | - | - |

## gem-a (scratch comparison, config not committed)

Result: 8 passed, 1 failed, 3 API errors (of 12 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| alerta1 | google:gemini-2.5-flash-lite | ERROR | 82 | 0.000000 | None | - | Error: No candidates returned in API response.  Got response: {"error":{"code":404,"message":"This model models/gemini-2.5-flash-lite is no longer available to  |
| alerta1 | openai:gpt-4.1-mini | OK | 2994 | 0.000732 | 127 | - | - |
| alerta1 | google:gemini-3.1-flash-lite | OK | 1584 | 0.000564 | 141 | - | - |
| alerta1 | google:gemini-3.5-flash-lite | OK | 3848 | 0.000853 | 172 | - | - |
| alerta2 | google:gemini-3.1-flash-lite | FAIL | 14160 | 0.000488 | 94 | latency | Latency 14160ms is greater than threshold 5000ms |
| alerta2 | google:gemini-2.5-flash-lite | ERROR | 80 | 0.000000 | None | - | Error: No candidates returned in API response.  Got response: {"error":{"code":404,"message":"This model models/gemini-2.5-flash-lite is no longer available to  |
| alerta2 | openai:gpt-4.1-mini | OK | 1991 | 0.000677 | 98 | - | - |
| alerta2 | google:gemini-3.5-flash-lite | OK | 3549 | 0.000709 | 117 | - | - |
| alerta3 | google:gemini-2.5-flash-lite | ERROR | 74 | 0.000000 | None | - | Error: No candidates returned in API response.  Got response: {"error":{"code":404,"message":"This model models/gemini-2.5-flash-lite is no longer available to  |
| alerta3 | openai:gpt-4.1-mini | OK | 2562 | 0.000672 | 94 | - | - |
| alerta3 | google:gemini-3.1-flash-lite | OK | 4174 | 0.000535 | 126 | - | - |
| alerta3 | google:gemini-3.5-flash-lite | OK | 3950 | 0.000723 | 123 | - | - |

## gem-b (scratch comparison, config not committed)

Result: 8 passed, 1 failed, 3 API errors (of 12 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| alerta1 | google:gemini-2.5-flash-lite | ERROR | 75 | 0.000000 | None | - | Error: No candidates returned in API response.  Got response: {"error":{"code":404,"message":"This model models/gemini-2.5-flash-lite is no longer available to  |
| alerta1 | openai:gpt-4.1-mini | OK | 1835 | 0.000381 | 124 | - | - |
| alerta1 | google:gemini-3.1-flash-lite | OK | 1118 | 0.000562 | 140 | - | - |
| alerta1 | google:gemini-3.5-flash-lite | OK | 1090 | 0.000923 | 200 | - | - |
| alerta2 | google:gemini-3.1-flash-lite | FAIL | 13734 | 0.000500 | 102 | latency | Latency 13734ms is greater than threshold 5000ms |
| alerta2 | google:gemini-2.5-flash-lite | ERROR | 82 | 0.000000 | None | - | Error: No candidates returned in API response.  Got response: {"error":{"code":404,"message":"This model models/gemini-2.5-flash-lite is no longer available to  |
| alerta2 | openai:gpt-4.1-mini | OK | 1499 | 0.000325 | 94 | - | - |
| alerta2 | google:gemini-3.5-flash-lite | OK | 2675 | 0.000706 | 116 | - | - |
| alerta3 | google:gemini-2.5-flash-lite | ERROR | 75 | 0.000000 | None | - | Error: No candidates returned in API response.  Got response: {"error":{"code":404,"message":"This model models/gemini-2.5-flash-lite is no longer available to  |
| alerta3 | openai:gpt-4.1-mini | OK | 1857 | 0.000339 | 102 | - | - |
| alerta3 | google:gemini-3.1-flash-lite | OK | 1161 | 0.000519 | 115 | - | - |
| alerta3 | google:gemini-3.5-flash-lite | OK | 1025 | 0.000823 | 163 | - | - |

## run4

Result: 4 passed, 2 failed, 0 API errors (of 6 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| alerta1 | google:gemini-3.5-flash-lite | FAIL | 6519 | 0.000890 | 187 | latency | Latency 6519ms is greater than threshold 5000ms |
| alerta1 | openai:gpt-4.1-mini | OK | 1977 | 0.000381 | 124 | - | - |
| alerta2 | google:gemini-3.5-flash-lite | FAIL | 5739 | 0.000726 | 124 | latency | Latency 5739ms is greater than threshold 5000ms |
| alerta2 | openai:gpt-4.1-mini | OK | 1957 | 0.000685 | 103 | - | - |
| alerta3 | openai:gpt-4.1-mini | OK | 1766 | 0.000353 | 111 | - | - |
| alerta3 | google:gemini-3.5-flash-lite | OK | 882 | 0.000800 | 154 | - | - |

## run5

Result: 5 passed, 1 failed, 0 API errors (of 6 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| alerta1 | google:gemini-3.5-flash-lite | FAIL | 6977 | 0.000905 | 193 | latency | Latency 6977ms is greater than threshold 5000ms |
| alerta1 | openai:gpt-4.1-mini | OK | 2265 | 0.000381 | 124 | - | - |
| alerta2 | openai:gpt-4.1-mini | OK | 1748 | 0.000316 | 88 | - | - |
| alerta2 | google:gemini-3.5-flash-lite | OK | 977 | 0.000691 | 110 | - | - |
| alerta3 | openai:gpt-4.1-mini | OK | 1781 | 0.000348 | 108 | - | - |
| alerta3 | google:gemini-3.5-flash-lite | OK | 4440 | 0.000731 | 126 | - | - |

## run6

Result: 4 passed, 2 failed, 0 API errors (of 6 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| alerta1 | openai:gpt-4.1-mini | OK | 1774 | 0.000381 | 124 | - | - |
| alerta1 | google:gemini-3.5-flash-lite | OK | 1447 | 0.000933 | 204 | - | - |
| alerta2 | google:gemini-3.5-flash-lite | FAIL | 7954 | 0.000741 | 130 | latency | Latency 7954ms is greater than threshold 5000ms |
| alerta2 | openai:gpt-4.1-mini | OK | 2678 | 0.000332 | 98 | - | - |
| alerta3 | google:gemini-3.5-flash-lite | FAIL | 5878 | 0.000750 | 134 | latency | Latency 5878ms is greater than threshold 5000ms |
| alerta3 | openai:gpt-4.1-mini | OK | 1557 | 0.000339 | 102 | - | - |
