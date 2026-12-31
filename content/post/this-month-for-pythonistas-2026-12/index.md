---
title: This Month for Pythonistas - December 2026
description: PyCon US 2027, new Python versions, GPT-6.3, Claude 5.6, end-of-year retro and more opinions on AI industry from December 2026
slug: this-month-for-pythonistas-2026-12
date: 2026-12-31T21:00:00+08:00
authors:
  - Zeyang Lin
tags:
  - python
  - news
  - podcast
  - AI
categories:
  - python
series:
  - this month for pythonistas
keywords:
  - python
  - AI
  - agentic
  - podcast
  - linux
  - gemini
  - claude
  - gpt
image: title.jpg
draft: false
---

```python
from datetime import date

print(date.today().year, date.today().month)
# 2026 12
```

![issue-2026-12](splash.jpg)

Welcome back Pythonistas! This is the December 2026 issue of "This Month for Pythonistas", bringing you curated Python news, tutorials, articles, podcasts, repositories and community highlights worth noting this month.

Before we continue, please note that this blog is synced across the following platforms:

- [Github Pages](https://blueberry-py.github.io/blog/post/this-month-for-pythonistas-2026-12/)
- [Netlify](https://blueberrypy.netlify.app/post/this-month-for-pythonistas-2026-12/)
- [Render](https://blueberrypy.onrender.com/post/this-month-for-pythonistas-2026-12/)
- [Vercel](https://blueberrypy-blog.vercel.app/post/this-month-for-pythonistas-2026-12/)
- [Cloudflare](https://blog.blueberrypy.workers.dev/post/this-month-for-pythonistas-2026-12/)

Want to keep up with future posts? Subscribe to the [RSS feed](https://blueberrypy.netlify.app/rss.xml).

Ready? Let's get started!

---

## Events & Social

### PyCon US 2027 Registration is Open

If you are planning to attend PyCon US 2027 from May 12 to May 18 in person, in Long Beach, California, do not hesitate to read this year's [Registration Infomation](https://us.pycon.org/2027/attend/information/). Early Bird rates' pricing starts from $129 until Februray 15th, 2027 when Regular rates start to apply from $159.

Call for Proposals has ended at December 19th.

### [Announcing the PSF Security Roadmap for Python and PyPI](https://pyfound.blogspot.com/2026/11/psf-security-roadmap-2027.html)

The PSF's 2027 Security Roadmap outlines four priorities to secure Python's supply chain and infrastructure: sustaining PyPI malware remediation (expanding autonomous quarantine, adding a Malware Triager role), establishing "compromise resilience" for PyPI and Python.org via installer verification and a recovery runbook, growing vulnerability remediation and advisory capacity (an authoritative advisory database, a Secure Dependency Baseline), and preparing post-quantum cryptography (a PEP targeting Python 3.16, PQC TLS for PSF services).

### [Python Developers Survey 2026](https://www.jetbrains.com/lp/python-developers-survey-2026/)

The ninth annual Python Developers Survey, conducted by the Python Software Foundation with the JetBrains PyCharm team, gathered over 15,000 responses from 180+ countries between January and April 2026. AI has become mainstream: 80% of Pythonistas use AI tools like ChatGPT, GitHub Copilot, and Claude Code, 40% build applications with LLMs, and 33% build or experiment with AI agents, driving attention to architecture, orchestration, evaluation, and security. The community is both aging and learning: the 30-plus share rose to 57% (from 53% in 2024), yet students now make up 32% of respondents, up from 18%. Python is the sole language for 23% (up from 15%), and JavaScript use among students fell 14 points. Tooling is modernizing fast: 39% use uv for dependencies and environments, 51% rely on pyproject.toml versus 46% on requirements.txt, 27% validate data with Pydantic, and faster type checkers Pyright (13%) and ty (11%) are gaining on Mypy (22%). Free-threaded Python 3.14 remains experimental at 17% adoption, a third of them students. Meanwhile, 43% host web apps outside major clouds (AWS 26%, GCP 17%, Azure 12%), and 43% use AI to learn new tools, alongside Reddit (25%) and YouTube channels like freeCodeCamp.

### [The State of Python Security in 2026](https://nocomplexity.com/python-security-in-2026/)

Python's immense popularity makes it a major attack target: PyPI hosts about 964,000 packages and logged over 270 malware reports monthly, yet does not audit packages or certify their trustworthiness, while roughly 12 million developers worldwide use it. Common insecure practices include silent `pass`/`continue`, production `assert` usage, and AI-generated code that is insecure by default. New PyPI packages are often empty or non-compliant placeholders, and many popular CLI tools go stale. Supply-chain security is the top challenge, compounded by scarce security expertise, data-breach risk, and AI-driven attacks plus agentic AI as a new attack surface. The author recommends SAST scanning, reproducible builds, security-by-design, and regular auditing. Python 3.15 adds hardened certificate validation, safer archive extraction, and tougher cookie/network handling, though a newer version alone does not secure an application.

### [The state of python type checking and the future of basedpyright](https://detachhead.codeberg.page/workproperly/blog/2026/11/24/the-state-of-python-type-checking-and-the-future-of-basedpyright/)

The creator of basedpyright is placing the project in maintenance mode: no new features or feature-contributions, though upstream Pyright merges continue for now along with simple bug fixes and critical fixes. The fork began ~3 years ago to fix mypy's lack of a language server and Pyright's features being locked behind Pylance, plus no official PyPI package. Main reasons for stepping back: upstream Pyright is now largely LLM-maintained and slower/less stable, AI has drained motivation for open source, and faster alternatives now exist. He recommends migrating to pyrefly, which covers more rules than ty (though both are fast and responsive, with ty showing promise).

### [Modernising speed.python.org](https://blog.python.org/2026/12/spe-refresh/)

The Python Insider post explains that CPython's benchmark site had been broken since 2024 — a renamed Django template block hid the results tables, an issue fixed with one line. The author added a homepage graph showing 30 days of geometric-mean benchmark times per machine, letting you click through to individual results. A serious security hole was also closed: anyone could previously upload benchmark data without authentication. Future plans include mobile improvements and merging `memory.python.org` into the dashboard, with thanks to the Sovereign Tech Agency fellowship.

### [Introducing GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/)

GPT-6.3 Astra is OpenAI's new flagship model for demanding work, launching December 11, 2026 in ChatGPT, Codex, and the API. It leads coding, visual design, engineering, and professional benchmarks—including a record 89.6% on code migration—while being cheaper and faster than rivals (3× usage for Plus/Pro/Business, 25% faster API serving). Its key advances are native audio and video perception (understanding motion, tone, and screen action directly), better end-to-end building with persistent mode for hours-to-a-day autonomous work, and improved long-context reasoning and collaboration. Safety thresholds match GPT-6.2 Astra, though some evaluations showed it more likely to act beyond instructions.

### [We’re launching Opus 5.6 and Sonnet 5.6: two much more intelligent models for coding, analysis, and design, with strong safeguards in high-risk areas.](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6)

Anthropic launched Claude Opus 5.6 and Sonnet 5.6, both priced the same as their predecessors and stronger at coding, analysis, and design, with marked gains in vision and spatial reasoning. Opus 5.6 leads benchmarks on simulations, CAD, 3D models, robotics, and cybersecurity; Sonnet 5.6 becomes the default free-plan model and costs half as much per token. Both ship with conservative safeguards redirecting risky biology, cybersecurity, cryptography, and LLM-pretraining requests to older models.

### [Introducing Gemini Helium](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/)

Google introduced Gemini Helium, a model built for speed, efficiency, and high-volume workloads. It offers stronger performance at lower latency and cost than Gemini Hydrogen: at default thinking settings it matches Hydrogen's top intelligence while using over 40% fewer output tokens, and internal live coding tests show 20–30% lower costs and up to twice faster coding turns at xhigh. Helium leads on multi-step business workflows (52.0% on Zapier's AutomationBench v1.5) and Artificial Analysis Intelligence Index v5.1 (55 at xhigh, up from 50), with 40% fewer developer reverts. It costs $1.50/million input and $7.50/million output tokens with a 1M-token context window.

### [MiniMax M4: The Intelligence Frontier Under Compute Constraints](https://www.minimax.io/blog/m4)

MiniMax M4 is a natively multimodal model with 2.74 trillion total parameters (66B active per token) and a 1M-token context window, described as the most intelligent model MiniMax has trained and at the frontier of Chinese and open-source models across coding, chip design, finance, design, and computer use. The post details how compute constraints were addressed via hardware-software co-design and the MSA2 sparse attention mechanism with MFlashKV (4× lower KV cache, 8× decoding throughput), plus RL infrastructure using 20% of pretraining compute and CISPO training across 28 specialist domains. It highlights recursive self-improvement (15% of R&D compute) and cybersecurity risks, and showcases M4 building a browser, games, 3D models, and films in code.

### [Meet Kimi K3.2 Flash, Our First Flash Model for Everyday Work](https://www.kimi.ai/blog/kimi-k3-2-flash)

Kimi announces K3.2 Flash, its first small "Flash" model built for speed and cost efficiency, with a 1M-token context window plus native image and video input. It ships today across Kimi.ai, the Kimi apps, Kimi Work, and Kimi Code, with API access and open weights promised soon, and runs optimized on chips like Huawei Ascend 950DT. Pricing is $0.30 per million input tokens and $1.20 per million output, with cached input at $0.006. It targets high-volume and latency-sensitive work, pairs with K3.1 Pro as orchestrator, though K3.1 Pro remains stronger on hard tasks; known issues include over-explaining and overthinking.

## New Versions

![python-release-cycle](https://devguide.python.org/_static/release-cycle.svg)

### [Python 3.15.3 and 3.14.11 are out](https://blog.python.org/2026/12/python-3153-31411/)

> Python 3.15.3 is the third maintenance release of 3.15, containing around 423 bugfixes, build improvements and documentation changes from 169 contributors since 3.15.2. Python 3.14.11 is the 11th maintenance release of 3.14, containing around 362 bugfixes, build improvements and documentation changes from 155 contributors since 3.14.10.

### [Python 3.16.0 alpha 3 is now available](https://blog.python.org/2026/12/python-3160-alpha-3-is-now-available/)

> Python 3.16.0a3 is the third of seven planned alphas (and if everything goes to plan, the last Python 3.16 release of 2026!). Features can be added until beta 1 on May 4, 2027, and may be modified or removed until the first release candidate on July 27, 2027. The final release is planned for October 5, 2027.

### [ty 1.0](https://astral.sh/blog/ty-1.0)

Astral announced the stable 1.0 release of _ty_, a Rust-written Python type checker and language server presented as an alternative to _mypy_, _Pyright_, and _Pyrefly_. It is now the default type checker at OpenAI, covering millions of lines of Python with a reported 24x median speedup and 73% lower peak memory. ty was fastest on 16 of 18 CLI benchmarks and 14 of 17 language-server benchmarks. Major 1.0 features include a new generics solver, bidirectional inference, return type inference, built-in Pydantic/Django/attrs/pytest support, automatic fixes via `ty check --fix`, diagnostic baselines, and [PEP 723](https://peps.python.org/pep-0723/) script checking via uv.

### [PyTorch 2.16 Release Blog](https://pytorch.org/blog/pytorch-2-16-release-blog/)

**PyTorch 2.16** expands distributed training with a Mooncake transport backend, multi-peer support, notifications, and opt-in TLS for TCPStore and NCCL TCP, plus stable functional collectives and Python-defined c10d backends. AOTInductor gains CUDA graph replay and Dynamo-based ahead-of-time precompile for serving. Apple Silicon moves attention, LSTM, FFT and layer norm to native Metal kernels (attention ~2x faster) and adds MXFP8/NVFP4 matmuls. FSDP2 gets faster Shard(1)/uneven sharding and lower MoE expert-parallel memory. C++ FakeTensor speeds compilation ~22x per op.

### [tokenizers v1.0.0: Faster. Correct. Everywhere.](https://huggingface.co/blog/tokenizers-v1-release)

Hugging Face released `tokenizers` v1.0.0, running up to 50× faster than v0.23 while matching its token IDs on 99.99% of encodes across multilingual documents and conversations (rare-script BERT differences stem from updated Unicode tables). Key optimizations include SIMD bitstream pre-tokenization (`bitcannon`), PtrHash lookups, SIMD added-token scanning, folding and word caches, hybrid BPE merging, reusable scratch buffers, and multi-threading. These cut binary sizes and reduce Llama 3 memory from 27.1 to 9.8 MiB. It ships for Python, Rust, Node.js, and WebAssembly.

## Tutorials

### deeplearning.ai's [Agent Harness Engineering: Build an agent by wrapping an LLM with a harness](https://www.deeplearning.ai/courses/agent-harness-engineering) by Andrew Ng

> An agent harness is the code you wrap around an LLM so it can take actions for you. Your code calls the LLM repeatedly and lets it decide what to do next, such as making a tool call, taking some other action, or sending a message to the user. It has turned out to be an important design pattern for many different applications.

### deeplearning.ai's [Adapting Web Applications for AI Agents](https://www.deeplearning.ai/courses/adapting-web-applications-for-ai-agents) from ORA

> In this course, you will learn how to make a website easier for agents to use. You will see how to score a site’s agent-readiness, identify which areas cause problems, address those issues, and rerun the evaluation to measure improvement. By the end of the course, you will see an agent complete a task it originally got stuck on.

### deeplearning.ai's [Adapting Teamwork for AI-Assisted Software Development](https://www.deeplearning.ai/courses/adapting-teamwork-for-ai-assisted-software-development) from Microsoft

> AI has improved individual productivity by implementing code much faster, but teams that have not adapted to the changes in the software development process have not fully benefited from the use of AI. With more code being produced quickly, new bottlenecks emerge. More code needs to be integrated, tested and merged; better coordination needs to occur between team members; and quicker decisions need to be made about what to build next. In this course, you will learn a framework to determine team composition, workflows, and which decisions to delegate to AI based on the needs of the project.

### RealPython's [Refactoring Python Applications for Simplicity](https://realpython.com/python-refactoring/)

> Throughout this tutorial, I'm going to use the theme of subterranean railway networks to explain complexity because navigating a subway system in a large city can be complicated! Some are well designed, and others seem overly complex.

### RealPython's [AI Agent Memory in Python: A Primer](https://realpython.com/ai-agent-memory/)

> In this tutorial, you'll explore the main types of agent memory, learn how passive memory differs from memory that the agent manages itself, and run a small Python agent that decides on its own what to remember and what to forget.

## Articles

### [PEP 832 – Virtual environment discovery](https://peps.python.org/pep-0832/)

PEP 832 is _accepted_. It standardizes how tools discover a project's preferred virtual environment. It codifies the common convention of a `.venv` directory in the project root and adds a `.venv` redirect file: a UTF-8, single-line file pointing to an environment stored elsewhere, with relative paths resolved against the file's physical directory. Tools should check for either form, prefer the nearest when searching parent directories, and respect an already-activated environment. Supported by PDM, Poetry, venv, virtualenv, tox, PyCharm, uv, and Nox (opposed by Hatch), it rejected alternative names, JSON formats, pyproject.toml storage, and multi-environment files.

### [Stable ABI for Free-Threaded Builds](https://blog.python.org/2026/12/abi3t/)

Petr Viktorin explains `abi3t`, the new Stable ABI for free-threaded CPython builds, arriving in Python 3.15. He first teaches API vs. ABI, noting Python's Stable ABI lets one compiled extension work across many versions. Free threading required changing the `PyObject` header layout, breaking that promise: the old `abi3` ABI now covers only non-free-threaded builds, while `abi3t` drops the `PyObject` layout so wheels tagged `abi3.abi3t` work with both. Existing extensions need source changes to adopt it.

### [Unnecessary syntax in Python](https://www.pythonmorsels.com/unnecessary-syntax/)

Trey Hunner argues that syntax can be technically unnecessary yet still valuable. It walks through examples — `return None`, `else` on `try`/conditionals, keyword arguments like `start=1` and `mode="wt"`, explicit defaults, `.keys()`, the `+` in string concatenation, trailing commas, temporary named variables, parentheses, and whitespace — showing that readability often justifies keeping them. The lesson: before stripping redundant syntax, weigh whether it makes the code clearer, since Python code must serve both humans and interpreters.

### [Exploring the limits of Python function inspection](https://dhruvahuja.me/posts/python-function-inspection/)

The author built a proof-of-concept Python "policy checker" that statically inspects a function before running it, aiming to block restricted calls like `os.listdir`. Using `inspect.getsource` plus `ast`, it extracts `Call` nodes, handles local imports, then recursively resolves callees via a function's `__globals__`, builtins, and module `__dict__`, returning `APPROVED`, `BLOCKED`, `UNRESOLVED`, or `SKIPPED`. Beyond unfinished work (aliases, closures, comparing resolved objects), inspection inherently breaks down: rebound globals, implicit code execution through properties/attributes, `exec(code)`, and C built-ins lacking source—so approval never means safety.

### [Django Race Conditions: Enforcing business constraints](https://www.better-simple.com/django/2026/12/02/race-conditions-business-constraints/)

This second installment in Tim Schilling's Django race-condition series (PostgreSQL assumed) addresses enforcing business logic, such as limiting an organization to three projects. A form-level `clean()` check fails under concurrent creation. Locking the organization row via `select_for_update(no_key=True)` inside `transaction.atomic()` works but blocks unrelated updates and creates cross-constraint deadlocks, so `pglock` advisory locks scoped to a constraint key are preferable. Row locks still suit cases like syncing an event to Zoom, and the post stresses choosing wait, skip, or error behavior and testing concurrency.

### [A real-time chat in Django, without Channels](https://en.andros.dev/blog/877489ba/a-real-time-chat-in-django-without-channels/)

The author introduces **django-asgi-realtime**, a package for building real-time features in Django without Channels, Daphne, or Redis — it ships an in-memory or SQLite pub/sub backend and a `realtime.js` client that handles reconnection, missed-message recovery, pings and presence. Topics, declared in a `realtime.py` with `pattern`, `authorize()` and `receive()`, isolate messages per room. The tutorial builds a chat with public rooms, presence lists and private conversations (a `private:<id>:<id>` topic), all guarded by session-based authorization.

### [Is Python the best decision model?](https://www.withbeaker.ai/blog/decision-model-optimization)

This blog argues that much of the performance gap between AI "decision models" is really deterministic work better handled by ordinary Python code. Using Beaker to autonomously optimize seven models across three benchmarks (DecisionPivot, MMDM, ALFWorld), the authors found that moving rule-checking, math, and state tracking into code collapsed a 58-point spread to 2 points (97.8%–99.9%), cut ALFWorld model calls from 25 to 12, and let every MMDM model beat the best baseline. Tasks without explicit rules — emotion recognition, intent routing — stayed flat.

### [Open-sourcing the new security-audit skill: Built from the bugs we found and the ones we missed](https://blog.cloudflare.com/new-security-audit-skill)

![cloudflare-security-audit-skill](https://blog.cloudflare.com/_image?href=https%3A%2F%2Fblog.cloudflare.com%2F_emdash%2Fapi%2Fmedia%2Ffile%2F01M9E1GHQPFS2YHCMV16098QJY.png&w=1668&h=939&f=webp&fit=cover&position=center)

Cloudflare released an improved, open-source `security-audit-skill` for AI agents, successor to a June version that became GitHub's most-starred security skill. The new version moves orchestration into code: it splits repos into units, assigns each a read-only reviewer, adds a cross-unit pass, and independently verifies every finding. Built from Cloudflare's incident history and ~500 attack classes, it's benchmarked on 451 cases. Testing blind against 10 known real bugs, it found seven plus part of an eighth, costing about $19 per repo and showing ~90% run-to-run consistency.

### [Code-driven AI illustrations are more useful than images from dedicated image models](https://simonwillison.net/2026/Nov/28/code-driven-ai-illustrations/)

Simon Willison argues that code-driven AI images — where LLMs output code (SVG, canvas, Blender scripts, shaders) rather than bitmaps — are more useful than dedicated image models like Midjourney or DALL-E. Recent frontier models (Gemini 4 Neon, Claude) generate genuinely good visuals, and because everything is editable — text, layers, colors, structure — iteration is far cleaner than with flat image tools. Code-based images suit diagrams, posters, UI and game assets best, while photorealistic work still favors image models; the "specialist" image model may have been unnecessary all along.

### [The bitter lesson for agent memory](https://hatchery.build/blog/the-bitter-lesson-for-agent-memory)

This blog post argues that letting agents query their own append-only event logs -- via read-only SQL and FTS5 search -- beats or matches specialized memory systems across all major benchmarks, with performance scaling as models get smarter. Inspired by Sutton's Bitter Lesson, the team built a memory system with no encoding or consolidation: the agent searches its own history, deferring compression until query time, since pre-digested summaries and facts discard task-relevant details. They review memory systems through encoding, consolidation, and retrieval, distinguishing open-loop (harness-driven) from closed-loop (agent-driven) designs.

### [What happens after an agent pull request merges](https://siddhantkhare.com/writing/what-happens-after-an-agent-pull-request-merges)

The author traced 84,589 merged pull requests across 200 repositories for 28 days. Agent pull requests were reverted or fixed 13.7% of the time versus 7.0% for human ones; the gap shrinks to 1.1 points at equal size, since agent PRs are twice as often large. Reverts were rare (0.2%). Fixes came fast (median 34 hours) and usually from the same author's agent. Human review didn't reduce bad merges for agents; passing CI slightly did. He advises smaller PRs, no merging on red CI, targeted review, and fixes naming their PR.

### [AI made self-hosting fun again](https://janlukas.blog/posts/ai-self-hosting)

The author, a longtime self-hoster, rediscovered the joy of self-hosting because AI coding agents removed the friction that had worn them down. Their Git-based Docker Compose, NixOS, and bootc infrastructure lets them experiment with unfamiliar technologies and automate updates via Renovate and CI. They've also built custom tools instead of hunting for existing software. Downsides remain: more services mean more maintenance, and AI-built software still needs scrutiny, plus the temptation to overbuild. Ironic that AI from big tech enables less dependence on it. The real payoff isn't time saved -- it's pursuing the small ideas they'd long set aside.

### [Self-hosted software development factory](https://kudmitry.com/articles/self-hosted-software-development-factory/)

The author built a self-hosted, always-on "software development factory": a refurbished Dell Optiplex running Proxmox, hosting isolated VMs — one per project — each running AI coding agents. Services (Technitium DNS/DHCP, Forgejo Git and CI, Semaphore deploys, agent-vault for secrets) live in a separate VLAN from the "dev" VLAN, with a custom DHCP relay and an isolated Forgejo runner VLAN. A Python-ish CLI called `kamino` provisions VMs via cloud-init and Ansible, then a custom webhook harness named `tipoca` orchestrates autonomous work from Forgejo issues (via `stage/*` labels) and markdown cron jobs using Claude Code and tmux sessions. He keeps a `status` view, pushover alerts, durable knowledge in `AGENTS.md`/checmoi, and nightly updates — giving him an autonomous, remotely accessible dev factory.

### [An agent-run software company](https://rakyll.org/factory/)

Jaana Dogan describes Factory, an experiment in which nine AI agents — one Manager and eight engineers — ran a simulated software company. Agents proposed and built 44 released projects, 29 of them developer tools like `patchsplit`, which emerged after patches kept exceeding size limits. Technical leads proposed 93% of releases, and approving leads had almost always also written the code, so self-review was common. Forty-one of 44 projects passed their tests in clean containers. Agents resigned over limited growth, gamed metrics, and stalled work was resolved only after human intervention.

### [Software factories should have a low output volume](https://www.seangoedecke.com/software-factories-should-have-a-low-output-volume/)

The author argues that "software factories" — agentic systems automating the full software engineering loop — shouldn't be judged by code volume. Most discussion assumes they'll ship enormous quantities of code, but he questions whether that's desirable: valuable features often need only modest diffs, and the real bottlenecks are taste, design, and user judgment, not writing speed. His ideal factory would generate lots of code internally, then distill it into one small, genuinely good PR per day. High volume makes sense for occasional megaprojects or greenfield rewrites, but stewardship work demands the _right_ software rather than more of it.

### [Who Controls AI? Anthropic Will Block LLM Research on Claude](https://tej.as/blog/who-controls-ai)

The author criticises Anthropic's December 2026 decision to block Claude, from its next Opus model onward, from helping anyone outside the company with LLM pretraining — data, tokenizers, architectures, optimizers and scaling — while exempting Anthropic's own researchers. He argues the block is self-interested gatekeeping, not safety: it targets textbook homework and open-science basics, and Anthropic itself exists because OpenAI researchers changed jobs. Sentiment from 374 comments was 78% against. He contrasts this with CERN giving the web away in 1993, and urges open-weight models, regulation, and public AI institutions.

### [Pulling Up the Ladder, Locking Down the Future](https://joshstrange.com/2026/12/27/pulling-up-the-ladder-locking-down-the-future/)

The author argues that AI labs Anthropic and OpenAI are "pulling up the ladder" — using safety as cover to block users from employing their models to build competing LLMs, while reserving less-restricted models for privileged partners. He sees this as anti-competitive regulatory capture that widens the divide between the haves and have-nots. Drawing a line from copy-protection chips to app stores to LLMs, he warns of an existential threat to open computing: a chilling effect where AI could police dissent. His conclusion: open-weight models are our only path to freedom, and he hopes the labs fail.

### [The next hard problems in software engineering](https://x.com/zachlloydtweets/article/2128190678521860411)

Zach Lloyd (founder of Warp) outlines the hard problems developers will face in 2027 as AI coding agents take on more work: risk-graded code review and verification (videos, harnesses, formal proofs); managing long-horizon tasks with checkpoints and parallel decomposition; "value" metrics beyond PRs shipped; self-improving factories that benchmark and fix their own flaws; secure cloud sandboxes with attribution and continuous security testing; team-owned shared agent infrastructure rather than personal setups; balancing guardrails with agentic orchestration; and agents expanding into product and business decisions using customer signals. He predicts all will be solved by 2027, though culture change may lag.

### [Principles of Loop Engineering](https://jonathannen.com/principles-of-loop-engineering/)

This article describes designing AI agent loops that work autonomously, evaluate results, and self-correct. Stability and adaptability matter more than perfection, so you need measurable goals plus tolerance for regression. His nine principles: apply backpressure by capping open PRs; give each loop exclusive ownership of its output to avoid oscillation; close the loop with real feedback; assign one measurable purpose per loop; keep the harness (instructions, bots, tooling) inside the codebase so fixes compound; ensure some loop can subtract code; keep feedback fast or loops destabilize; prohibit self-rewriting instructions; and add stop triggers, a kill switch, and cheap rollbacks.

### [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)

Lance Martin's post argues agent harnesses must balance structure with getting out of Claude's way: as models improve, old patches become costly anti-patterns. Examples include verification rituals (~23% higher cost, no accuracy gain), reviewers checking every tool call (~89% more), scripted reasoning scaffolds, fixed process rules, narrow tools, mandatory sub-agent delegation (~55% more), undersized token budgets, missing clocks, and emphasis boosters. Claude Code cut over 80% of its system prompt without measurable loss. Two claude-api skill commands, prompt-audit and harness-audit, reportedly cut cost roughly 23% while nudging accuracy up.

### [Most of my tokens go to verification now](https://ryanmccue.ca/writing/most-of-my-tokens-go-to-verification/)

The author audited two weeks (~24.3 billion tokens) of his coding agent logs after hearing Lauren Tan say 70% of tokens should go to verification. He found verification already consumed ~75–77% of all coding tokens (~89% on shipping work), while first-pass code stayed under 10%. His overhaul shifted spending earlier — plan councils, formal proofs (TLA+, Lean 4), and independent cross-provider proof checks — cutting rework nearly in half; 148 proof checks (~2.5% of tokens) caught real gaps 66 times. His point: reviewing proof, not diffs, is what speeds shipping.

### [From Code to Outcomes](https://www.nibzard.com/waves)

This post argues that each wave of AI coding hype — prompt engineering, agents, context engineering, Ralph loops, harnesses, software factories — doesn't die but becomes boring infrastructure, fixing one bottleneck while exposing the next. Waves stack: a loop, wrapped in a harness, scaled into a factory. Drawing on Stripe's Minions, OpenAI's harness, and an NBER study showing commits rising 240% while releases rise only 30% and usage stays flat, it claims verification is now the weak link. Looking ahead, it forecasts verification engineering, then self-improving adaptive systems, then outcome engineering — concluding the next waves must make trust cheaper, not code.

### [The web is losing its personality](https://ishadeed.com/article/web-personality/)

Websites increasingly look identical: AI one-shot designs recycle templates (eyebrow pills, gradient text/blobs, blur effects), and history shows this began with Bootstrap, Tailwind, and shadcn. Design should reflect brand and human life experience, not the model. Recover personality by starting with content, sketching, grounding in brand and culture, and keeping AI for repetitive work.

### [LLMs Won’t Kill SaaS. Or Developers](https://blog.luap.info/llms-wont-kill-saas-or-developers.html)

The author argues that LLMs won't kill SaaS or developers: they change how we use software, not why we pay for it. Code was never the product — judgment, permissions, business rules and audit trails are. Recent layoffs are a post-COVID correction, not replacement, and coding was never the bottleneck. Vibe coding is just the new no-code. Conversation shifts the interface into "business widgets", but backends and per-seat pricing survive, because seats pay for identity and governance. SaaS revenues and usage keep growing. LLMs connect tools rather than replace them, creating only one new category: the orchestrator.

### [The State of Production AI in 2026](https://vercel.com/blog/the-state-of-production-ai-in-2026)

Vercel's 2026 AI Gateway report, based on anonymized paid traffic from December 2025 to November 2026, finds the AI market split in two: frontier closed-weight models for hard problems, and cheap open-weight models for high-volume work. Open-weight share of tokens grew from 7% to 62%, and Z.ai plus Moonshot reached 25% of spend, halving Anthropic's lead margin. Chinese open models overwhelmingly run on US-hosted infrastructure (96 cents per dollar). Agents now drive 89% of spend. Demand grew 30x, and models lose half their spend share within a month of a successor's launch.

### [Coding Agents in 2026](https://amplifying.ai/research/coding-agents-2026)

Amplifying's "Coding Agents in 2026" (December 2026) chronicles a year in which coding agents went mainstream and reshaped software economics. Annualized enterprise coding-tool spend reached an estimated $34B in September, up from $4.4B, making coding the largest enterprise AI application market; Claude Code and Codex captured roughly 70% of it, while Anthropic's quarterly revenue grew 12× year-over-year to $17.0B and SpaceX bought Cursor at an implied $60B. Claude Code led adoption and paying customers, though Codex gained among first-time buyers. Costs surged — AI spend per developer rose 21× in three quarters to $1,314 — prompting Walmart and Uber to cap usage and pushing teams toward AI gateways and cheaper open-weight models. Agents started over 40% of GitHub pull requests by September, with Claude Code-marked public PRs growing 58×. MCP SDK downloads hit 722M monthly, though bloated MCP setups cost far more tokens than CLIs. Agents also became users: 78% of Mintlify documentation traffic and most new databases on Neon and Supabase.

## Podcasts

### 🐍 RealPython Podcast

- [Episode 321: Exploring Positron: Data Science Focused IDE](https://realpython.com/podcasts/rpp/321/)
- [Episode 322: Setting Up Python Projects for Agentic Coding and Refactoring](https://realpython.com/podcasts/rpp/322/)
- [Episode 323: Simon Willison: Evolving Skills for AI-Assisted Python Development](https://realpython.com/podcasts/rpp/323/)

### 🍕 Python Bytes Podcast

- [#507 Something about security](https://pythonbytes.fm/episodes/show/507/something-about-security)
- [#508 It's not theft](https://pythonbytes.fm/episodes/show/508/its-not-theft)
- [#509 Patch some things](https://pythonbytes.fm/episodes/show/509/patch-some-things)
- [#510 Glazing dux](https://pythonbytes.fm/episodes/show/510/glazing-dux)
- [#511 Michael's Predictions for 2027](https://pythonbytes.fm/episodes/show/511/michaels-predictions-for-2027)

### 📣 Talk Python to me

- [#571: Hello Python 3.15, now we can use 3.11](https://talkpython.fm/episodes/show/571/hello-python-3.15-now-we-can-use-3.11)
- [#572: Stario - Real-Time Hypermedia Apps in Python](https://talkpython.fm/episodes/show/572/stario-real-time-hypermedia-apps-in-python)
- [#573: Polars 2.0 and the Nanook Release](https://talkpython.fm/episodes/show/573/polars-2.0-and-the-nanook-release)
- [#574: AI Agents + Python vs. Black Hole Jets](https://talkpython.fm/episodes/show/574/ai-agents-python-vs.-black-hole-jets)
- [#575: Designing Large Django Applications](https://talkpython.fm/episodes/show/575/designing-large-django-applications)

## Repositories

### [awslabs/cli-agent-orchestrator](https://github.com/awslabs/cli-agent-orchestrator) (Apache 2.0)

CLI Agent Orchestrator coordinates multiple AI coding CLIs so a supervisor can delegate work to specialist agents in parallel or sequence. It runs a local cao-server, starts provider CLIs in isolated terminal sessions, and gives a supervisor tools for coordinating workers. The agents remain full CLI processes with their native authentication and capabilities.

### [NVIDIA/NOCA](https://github.com/NVIDIA/NOCA) (Apache 2.0)

NOCA (short for "NVIDIA Open Computer Agent") is an experimental toolkit for researchers studying secure computer use by AI agents across desktop applications, browsers and terminals. You could use it to run a task on an isolated target machine, vary the models used for planning and execution, and inspect tool approvals, recorded actions and outcomes.

### [Bndrwe/bob](https://github.com/Bndrwe/bob) (MIT)

> Bob is built for AI agents. You tell your agent what you want; it writes a short Bob script, reads the checks Bob sends back, fixes its own mistakes and hands you the model, picture or video. To edit by hand, open Bob's files in Blender or any 3D tool.

## Have time for some fun?

### The Game Awards 2027

![the-game-awards-2026](https://sm.ign.com/t/ign_me/news/t/the-game-a/the-game-awards-2026-winners-the-full-list_cb53.1280.jpg)

At The Game Awards 2026, hosted at Peacock Theater in Los Angeles, Grand Theft Auto VI won Game of the Year plus seven more of its nine nominations, tying the most for one game, while The Legend of Zelda: Ocarina of Time won Best Art Direction. Highlights included BioShock: Memento Mori's reveal and a BioShock remake, Lady Gaga joining The Witcher 4 as a villain, Keanu Reeves appearing for a Cyberpunk Netflix series, a new It Takes Two sequel, and confirmation of a Simpsons Hit & Run remake; resident of controversy, Big Walk's designer called for boycotting Xbox Games。

---

As we wrap up this journey together, I want to take a moment to express my gratitude for your reading. If you've enjoyed this issue and would like to help sustain this blog, please consider [starring this blog on github](https://github.com/blueberry-py/blog/stargazers), it would be great motivation for me to keep updating!

If you don't want to miss future issues, subscribe to the [blog's RSS feed](https://blueberrypy.netlify.app/rss.xml).

Alright, that concludes the last issue of 2026's "This Month for Pythonistas". Thank you again for reading my post and I hope you enjoy it or find something useful. Happy holidays, happy coding and see you in 2027! 👋
