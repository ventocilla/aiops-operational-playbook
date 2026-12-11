# Real promptfoo results (CP08)

Generated from the JSON of each real run (promptfoo 0.127.0). Cost is the promptfoo estimate, not an invoice.

## run1

Result: 0 passed, 2 failed, 0 API errors (of 2 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| sentinel-prod | openai:gpt-4.1-mini | FAIL | 14463 | 0.001639 | 727 | latency | Latency 14463ms is greater than threshold 5000ms |
| sentinel-prod | google:gemini-3.5-flash-lite | FAIL | 7961 | 0.002294 | 767 | latency | Latency 7961ms is greater than threshold 5000ms |

## run2

Result: 0 passed, 2 failed, 0 API errors (of 2 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| sentinel-prod | openai:gpt-4.1-mini | FAIL | 13792 | 0.001271 | 689 | latency | Latency 13792ms is greater than threshold 5000ms |
| sentinel-prod | google:gemini-3.5-flash-lite | FAIL | 8810 | 0.002824 | 979 | latency | Latency 8810ms is greater than threshold 5000ms |

## run3

Result: 0 passed, 1 failed, 1 API errors (of 2 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| sentinel-prod | openai:gpt-4.1-mini | FAIL | 13453 | 0.001314 | 716 | latency | Latency 13453ms is greater than threshold 5000ms |
| sentinel-prod | google:gemini-3.5-flash-lite | ERROR | 4793 | 0.000000 | None | - | Error: No candidates returned in API response.  Got response: {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand |

## scratch1 (scratch comparison, config not committed)

Result: 0 passed, 6 failed, 0 API errors (of 6 calls); cached responses: 0.

| test | provider | result | latency ms | cost US$ | output tokens | failed asserts | error |
|---|---|---|---|---|---|---|---|
| sentinel-prod | openai:gpt-4o-mini | FAIL | 10496 | 0.000570 | 653 | latency | Latency 10496ms is greater than threshold 5000ms |
| sentinel-prod | openai:gpt-5.4-nano | FAIL | 5800 | 0.001155 | 734 | latency | Latency 5800ms is greater than threshold 5000ms |
| sentinel-prod | google:gemini-3.5-flash | FAIL | 34638 | 0.016653 | 782 | latency | Latency 34638ms is greater than threshold 5000ms |
| sentinel-prod | openai:gpt-4o-mini | FAIL | 8554 | 0.000479 | 645 | latency,javascript | Custom function returned false output.split("\n").every((l, i, a) => !/^\s*- (from|to|ports):/.test(l) || /#/.test(l) || /^\s*#/.test(a[i - 1] || "")) && /^\s*- |
| sentinel-prod | openai:gpt-5.4-nano | FAIL | 5163 | 0.001081 | 675 | latency | Latency 5163ms is greater than threshold 5000ms |
| sentinel-prod | google:gemini-3.5-flash | FAIL | 66282 | 0.022698 | 765 | latency | Latency 66282ms is greater than threshold 5000ms |
