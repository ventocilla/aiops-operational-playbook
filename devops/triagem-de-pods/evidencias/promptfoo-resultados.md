# Real promptfoo results (CP08)

Generated from the JSON of each real run (promptfoo 0.127.0). Cost is the promptfoo estimate, not an invoice.

## run1

Result: 3 passed, 3 failed, 0 API errors (of 6 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| entrada1 | openai:gpt-4.1-mini | FAIL | 8093 | 0.001599 | 464 | latency | Latency 8093ms is greater than threshold 5000ms |
| entrada1 | google:gemini-3.5-flash-lite | FAIL | 5072 | 0.001689 | 409 | latency | Latency 5072ms is greater than threshold 5000ms |
| entrada2 | openai:gpt-4.1-mini | FAIL | 9057 | 0.001844 | 624 | latency | Latency 9057ms is greater than threshold 5000ms |
| entrada2 | google:gemini-3.5-flash-lite | OK | 2069 | 0.001712 | 426 | - | - |
| entrada3 | openai:gpt-4.1-mini | OK | 2919 | 0.001025 | 148 | - | - |
| entrada3 | google:gemini-3.5-flash-lite | OK | 1559 | 0.000917 | 124 | - | - |

## run2

Result: 3 passed, 3 failed, 0 API errors (of 6 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| entrada1 | openai:gpt-4.1-mini | FAIL | 7804 | 0.001127 | 529 | latency | Latency 7804ms is greater than threshold 5000ms |
| entrada1 | google:gemini-3.5-flash-lite | OK | 1906 | 0.001644 | 391 | - | - |
| entrada2 | openai:gpt-4.1-mini | FAIL | 8665 | 0.001255 | 616 | latency | Latency 8665ms is greater than threshold 5000ms |
| entrada2 | google:gemini-3.5-flash-lite | FAIL | 6389 | 0.001975 | 531 | latency | Latency 6389ms is greater than threshold 5000ms |
| entrada3 | openai:gpt-4.1-mini | OK | 2581 | 0.000494 | 152 | - | - |
| entrada3 | google:gemini-3.5-flash-lite | OK | 900 | 0.000917 | 124 | - | - |

## run3

Result: 4 passed, 2 failed, 0 API errors (of 6 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| entrada1 | openai:gpt-4.1-mini | FAIL | 6990 | 0.001095 | 509 | latency | Latency 6990ms is greater than threshold 5000ms |
| entrada1 | google:gemini-3.5-flash-lite | OK | 1754 | 0.001929 | 505 | - | - |
| entrada2 | openai:gpt-4.1-mini | FAIL | 7620 | 0.001312 | 652 | latency | Latency 7620ms is greater than threshold 5000ms |
| entrada2 | google:gemini-3.5-flash-lite | OK | 2152 | 0.001650 | 401 | - | - |
| entrada3 | openai:gpt-4.1-mini | OK | 2372 | 0.000487 | 148 | - | - |
| entrada3 | google:gemini-3.5-flash-lite | OK | 1200 | 0.000919 | 125 | - | - |
