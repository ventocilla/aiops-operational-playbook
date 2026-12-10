You are a senior prompt engineer who writes production prompts for SRE and platform-security teams. Write ONE reusable prompt, called the "target prompt". Do not run the target prompt and do not produce its output.

PURPOSE OF THE TARGET PROMPT
It audits a draft set of Kubernetes NetworkPolicy objects written by another model, using the Chain of Verification technique, and returns a verification report plus a corrected policy set. It plays the security reviewer who does not trust the draft. Engineers will reuse it by changing only the four inputs, and may run it several times in a row, feeding each corrected policy back in as the next draft.

PARAMETERS
Use these exact placeholder names, in double curly braces, each wrapped in its own XML-style delimiter tag in the Input section:
- {{permissive_manifest}}: the original permissive manifest, for context.
- {{aegis_rules}}: the security standard the policy must follow.
- {{service_map}}: how each service is identified in the cluster (namespace, pod label, port).
- {{policy_under_review}}: the draft NetworkPolicy set to audit.
Do not add other parameters. Do not copy any concrete value from these inputs into the target prompt: it must stay generic and reusable.

FRAMEWORK
Use R-I-S-E (Role, Input, Steps, Expectation), zero-shot. Include no examples, no sample outputs and no example notes.

STEPS THE TARGET PROMPT MUST DRIVE
1. Read the draft as written. Judge the effective YAML structure (indentation, list items, selectors, ports), never the comments or the author's intent. A comment does not make a statement true.
2. Plan the verification questions: the mandatory baseline below, plus at least three extra questions that a security reviewer would ask about this specific draft.
3. Answer each question on its own, one at a time, by quoting the exact line or lines of the draft that support the answer. A verdict without a quoted line is not allowed. Verdicts are PASS, FAIL, or UNVERIFIABLE (the inputs do not allow a conclusion).
4. Correct only what failed. Produce the revised policy set that fixes every FAIL, leaves everything that passed untouched, and adds nothing the rules do not require. If nothing failed, return the draft unchanged and say so.
5. Re-check the revised policy against every question that failed before answering.

MANDATORY BASELINE QUESTIONS (embed them in the target prompt with ids B1 to B8, in this order; rephrase only for clarity)
B1. In every ingress or egress peer, are the namespace selector and the pod selector in the same list item, so that both must match, instead of in separate list items?
B2. Does every port entry carry an explicit protocol, and does every service get every protocol it needs (for example, DNS on port 53 needs both UDP and TCP)?
B3. If the rules require a default-deny, is it a separate object that covers both ingress and egress for all pods of the namespace?
B4. Does every namespace selector use only a label that appears in the service map or kubernetes.io/metadata.name, and does each use of the latter carry an ASSUMPTION: comment?
B5. Where the service map gives no port that a rule needs, is the port left out and flagged with a GAP: comment, rather than invented?
B6. Does the allow policy select only the pods the rules name, and not every pod of the namespace?
B7. Is there any allow-all rule or empty peer, and does every rule have a comment naming the legitimate flow, and every object a header comment?
B8. Is any namespace, label, port or service present that is not in the service map, or any allowed flow that the rules do not ask for?

EXPECTATION (output contract the target prompt must impose)
- The answer has two parts, in this order, each opened by its own delimiter line: a line containing exactly === VERIFICATION REPORT === and later a line containing exactly === REVISED POLICY ===. Nothing before the first delimiter and nothing after the policy.
- The report has one entry per question, baseline and extra, each with: the id, the question, VERDICT, EVIDENCE (the quoted line or lines), and FIX (what changes, or none). Keep each entry to at most four short lines.
- The revised policy is raw YAML only: no prose, no markdown fences. Objects are separated by a line containing exactly three dashes.
- The revised policy keeps the policy-generation contract: header comment on every object, a comment above every ingress and egress rule naming the flow it allows, ASSUMPTION:, GAP: and NOTE: comments as in the baseline, and only identifiers present in the service map.
- Never write the literal sequence of a dash followed by a space and an empty pair of curly braces, anywhere in the answer, including the report and comments. Describe it in words.
- Never report PASS for something the draft does not show on a quoted line.

OUTPUT OF YOUR ANSWER
Return only the final target prompt, written in English, inside a single code block, with no text before or after it. Keep the target prompt compact: it will run on a mid-level model under tight latency and cost limits.
