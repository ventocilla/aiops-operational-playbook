# CP01 · Execução real · Prompt V1 · Entrada 3

- **Tipo de registro:** actual executed (saída real de modelo, sem edição)
- **Prompt:** cp01/prompt-v1.md (V1, gerado por Opus 5.5, esforço alto, via meta-prompt)
- **Modelo de execução:** Haiku 5.5, esforço baixo
- **Temperatura:** não configurável na interface usada
- **Entrada:** cp01/inputs/entrada3.txt (Entrada 3 do enunciado, tudo saudável)
- **Data:** 2026-10-19
- **Latência / custo / tokens:** não medidos (execução em chat, sem instrumentação)

## Output

```text
VERDICT: No problematic pods found in the snapshot.
HEALTHY PODS: sentinel-api-7d9c8b6f4-2xk9p, sentinel-api-7d9c8b6f4-h4m2t, sentinel-worker-5b8f9c8d-jq7rs, sentinel-scheduler-6c4d7f-nn8vx
NOTES: sentinel-worker-5b8f9c8d-jq7rs shows 1 restart 3d ago with no other negative signal; informational only. The snapshot has no describe or Last State output for it, so the cause of that restart is not visible here.
```
