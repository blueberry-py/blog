---
title: Introducing Blood for Python Developers
description: A practical introduction to Blood, a "stupidly fast" language, covering ownership, effects, structured concurrency, native compilation, and more.
slug: blood-for-pythonistas-intro
date: 2026-12-29T17:15:00+08:00
authors:
  - Zeyang Lin
tags:
  - blood
  - python
categories:
  - programming-language
series:
  - blood
keywords:
  - blood
  - python
  - anomalyco
image: title.jpg
draft: false
---

Python is a wonderful default. You describe what you want, iterate fast, and rarely fight the language. But the moment you need native speed, predictable latency, small binaries, or direct control over memory, Python makes you either leave the language or wrap something written in C, Rust, or Go.

**[Blood](https://blood-lang.org/)** is a brand-new general-purpose programming language that asks: what if you could keep the directness that makes Python pleasant, while getting compile-time memory ownership, typed effects, structured concurrency, and native code generation?

This article is a practical introduction for Python developers. It reflects Blood's `v0.0.26` pre-alpha snapshot, and the examples below were compiled and run with Blood 0.0.26 — Blood is young and changing fast, so treat the syntax here as a snapshot, not a frozen standard.

**Snapshot `v0.0.26` notes:** the minimum toolchain pin is `0.0.26`; `bytes.Writer` is gone (use `Vec<u8>`); `std.SoA` refuses borrowed fields; `terminal`/`tui` opening needs `Env`; `test --list` is plan-only; `guide` reads `share/guide/`; and `{ CONST }` patterns bind a new local (`{ CONST: CONST }` matches a constant or unit variant). Highlights include `Option.cloned`, `Bytes.with_vec`, `NonEmptyVec`, `f64` math, offline `blood pkg search`, and auto-fetch deps.

## What Blood is

![a-snake-detective-investigating-blood-traces](./illustration.jpg)

Blood is a self-hosting general-purpose programming language that compiles to native code and WebAssembly. Its compiler, standard library, and first-party packages are written in Blood itself, with native C bindings where needed. It aims to be:

- **Fast to check and test.** `blood check` reuses previous results, and `blood test` skips tests whose results cannot have changed. In Blood's own 3.6 million-line codebase, checking a one-line change to a compiler function reportedly took about 0.2 seconds.
- **Memory-safe without a garbage collector.** Ownership is checked at compile time, with no lifetime parameters to write.
- **Explicit about effects.** Functions declare the services they need (filesystem, clock, network, stdio, tasks) and the errors they can fail with.
- **Structured in concurrency.** Tasks run in scopes with `fork`, `all`, `race`, and timeouts; a scope waits for its tasks before returning.
- **Batteries included.** Native UI, terminal UI, SQL databases, HTTP, JSON, compression, regex, image and audio libraries ship in the same repository as the compiler.

A warning first: **Blood is early pre-alpha with no backward compatibility before 1.0.** Its ownership checker has known gaps, and its cryptography and TLS packages (`std.crypto`, `pkg/crypto`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`, `pkg/tls`) are unaudited. Don't use it in production yet. This is a preview of a language to learn and experiment with, not a migration target.

### Comparison with Rust

Rust is Blood's closest reference point. Both compile to native code and WebAssembly, both use compile-time ownership with no garbage collector, and both offer enums, pattern matching, generics, and traits. The differences are in defaults and maturity:

- Rust exposes lifetimes (`'a`) and gets async, HTTP, JSON, and testing helpers from crates; Blood infers borrow origins without lifetime syntax, and builds typed failures (`fails`), service effects (`needs`/`provide`), structured concurrency, and property testing into the language and toolchain.
- Rust has been stable since 1.0 with backwards-compatibility guarantees and a large crate ecosystem. Blood is pre-alpha with no compatibility promises, and its libraries live in the same repository as the compiler.
- Think of Blood as a different point in the compiled-language design space — leaner on signature syntax, heavier on built-in effects and testing — rather than a Rust replacement.

## Installing and running

Blood currently targets macOS 15+ on Apple Silicon (with Xcode Command Line Tools), Linux x86-64 (glibc 2.27+, Clang 16+, Haswell/Zen or newer), and Linux arm64 (glibc 2.27+, Clang 16+, Graviton2/Pi 5 or newer). Windows x86-64 support is experimental.

From the project README:

```sh
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"

blood new hello && cd hello
blood test
blood run
```

The `blood` CLI is more than a compiler. It includes `check`, `lint`, `test`, `build`, `run`, `bench`, `profile`, package management (`blood pkg`), toolchain pinning (`blood toolchain`), self-update (`blood update`), a language server (`blood lsp`), and offline reference cards via `blood guide`. You can explore code with `blood map` and read definitions with `blood show`. Starting in v0.0.23, Blood keeps its cache outside your projects, in `~/.cache/blood` (`%LOCALAPPDATA%\blood\cache` on Windows).

### Comparison with Rust

The workflow will look familiar to a Rust developer: `rustup`/`cargo`/`rustc` map roughly to the Blood installer and the single `blood` binary. Both use LLVM as their compiler backend; Blood requires Clang 16+ on the host. The practical differences:

- Rust ships Cargo, crates.io, `rustfmt`, Clippy, `rustdoc`, and rust-analyzer with stability guarantees; Blood offers `blood check`, `test`, `lint` (with `--fix`), `build`, `pkg` (Git-tag/SHA based, no central registry; `pkg search` is offline), `toolchain`, `lsp`, and offline `guide`/`map`/`show`.
- Rust supports a much wider set of targets and tiers; Blood currently covers macOS arm64, Linux x86-64/arm64, experimental Windows x86-64, and WebAssembly.
- `blood new` / `blood test` / `blood run` are deliberately close to `cargo new` / `cargo test` / `cargo run`, but Blood is pre-1.0 and its CLI and syntax can change between releases.

## A first program: Python versus Blood

Here's a tiny Python program:

```python
def greet(name: str) -> str:
    return f"hello, {name}"

if __name__ == "__main__":
    print(greet("world"))
```

The same idea in Blood:

```blood
namespace hello

pub fn greet(name: str) -> str {
    "hello, $name"
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${greet("world")}\n")?
}

test "greets" {
    assert greet("blood") == "hello, blood"
}
```

A few Python reflexes to unlearn immediately:

- `pub` exports a definition; `priv` keeps it private. There is no `import`. A file belongs to a package; each `namespace a.b` runs to the next `namespace` or the file's end, and you refer to things by dot path such as `std.num.parse_i64` or `csv.parse_row`. Common types like `Vec`, `Option`, `Result`, and `Map` come from the prelude, so you can write them bare.
- `let` bindings are mutable by default. There is no `let mut`.
- String interpolation uses `$name` or `${expression}`. Strings do not support `+`; you append with `s.push(...)`, or build text with `std.text.join`.
- `main` can return a `u8` exit status. Here it uses `write_out`, which needs the `std.sys.Stdio` service and can fail with `std.sys.IoError`. The `?` operator propagates that failure.
- Tests can sit next to the code. `blood test` finds and runs them.

### Comparison with Rust

Rust's hello world uses `println!` and a `main` that returns `()` or something like `Result<(), Box<dyn Error>>`. Blood instead makes stdio a declared service (`needs { std.sys.Stdio }`) and writes through `std.sys.Stdio.write_out`, propagating `IoError` with `?`. Other visible differences:

- `let` is immutable by default in Rust and requires `let mut`; in Blood, `let` is mutable and call sites carry `mut`/`move`.
- Rust puts tests in `#[test]` functions inside `#[cfg(test)]` modules; Blood allows `test "..."` blocks inline in a file.
- Rust uses `use` imports and `::` paths; Blood has no imports and uses namespaces with dot paths.
- Rust formats with the `format!`/`println!` macro family; Blood supports `$name` and `${expression}` interpolation in string literals directly.
- `pub`, `struct`, `enum`, `match`, and `impl` will look familiar, but Blood's syntax is its own: leading-dot enum variants (`.Circle(r)`), optional semicolons omitted by style, and `priv` for private items.

## Errors are values in the signature

Python signals recoverable problems with exceptions. Blood puts failures in the function type instead:

```blood
@derive(Copy, Show)
struct TooBig { n: u64 }

fn checked(n: u64) -> u64 fails { TooBig } {
    if n > 100 { fail TooBig { n } } else { n }
}

fn use(x: u64) -> u64 {
    let a = try { checked(x)? } catch { TooBig { .. } => 100 }
    a + (checked(x) ?? 100)
}
```

The rules are compact:

- `fails { E }` lists the error types a function can produce.
- `fail .NotFound` raises a failure. The type is inferred when the `fails` row makes it obvious.
- `?` propagates a failure; `??` supplies a default; `try { ... } catch { ... }` handles specific variants.
- Errors are ordinary structs or enums; `catch` arms name the error variant/struct and may end with `_ => v` / `_ => ?` or a trailing `e => ...` catch-all.
- `Result<T, E>` and `Option<T>` are used for stored outcomes and optional values. There is no hidden `None` leaking out of a function that forgot to mention it.

There are also `defer` and `errdefer` for cleanup, similar in spirit to `try/finally` and context managers, but lexically scoped and integrated with ownership and early returns.

### Comparison with Rust

Rust also avoids exceptions and returns `Result<T, E>`, using `?` to propagate. Blood differs in how the error set is declared and handled:

- Blood puts the failure set in a `fails { TooBig }` row on the signature, so `?`, `??`, `fail`, and `try`/`catch` work with functions even though they don't visibly return `Result`. Rust only has the return type, and commonly converts errors through `From` (or helper crates like `thiserror`/`anyhow`).
- Blood's `catch` arms match error variants explicitly; `??` gives an inline default. Rust composes matches, `map_err`, and combinators, and must return from the enclosing function to use `?` unless wrapped in a helper.
- Cleanup differs: Rust leans on RAII/`Drop` and scope guards, while Blood uses lexical `defer`/`errdefer` plus `linear` types (such as file descriptors) that the checker requires you to consume once.

## Ownership without a garbage collector

This is the biggest mental shift from Python.

In Python, values are shared references and the garbage collector keeps them alive. In Blood, every value has an owner. Borrows are the default, `mut` marks an exclusive borrow, and `move` transfers ownership. You copy with `.clone()`, not by accident.

```blood
fn bump(mut n: u64) { n += 1 }

test "bump mutates" {
    let n = 1
    bump(mut n)
    assert n == 2
}
```

At call sites, the caller writes `mut` or `move` (dot receivers handle `mut` automatically). A read parameter is a borrow. A `move` parameter takes ownership and can store or return the value. The checker rejects use-after-move, mutation while a view is live, and returning a borrow of a local.

Two design details are worth knowing:

- **No lifetime annotations.** Blood's checker works out where borrowed views come from ("origins") without asking you to write `'a`.
- **No hidden reference counting or copy-on-write.** `Vec<T>` and `str` are compact values — a `Vec` header is 24 bytes, and strings of 23 bytes or less are stored inline. Shared ownership is explicit through types like `Shared<T>` (atomic reference counting) and channels (explicit handles).

The payoff is predictable memory behavior, no collector pauses, and zero-cost borrows. The cost is that ownership is part of the API: a function taking `move v: Vec<u64>` signals that the caller hands over the vector, while one taking `v: Vec<u64>` just reads it.

```blood
pub fn evens(move v: Vec<u64>) -> Vec<u64> {
    v.retain { x => x % 2 == 0 }
    v
}
```

### Comparison with Rust

Rust is the obvious comparison: both languages have single ownership, moves, explicit `.clone()`, and compile-time borrow checking with no collector. Blood's main departures:

- **No lifetime parameters.** Rust asks for `'a` when a struct or function ties a borrow to its input (for example `struct Parser<'a>`). Blood computes where views come from ("origins") and rejects escapes without lifetime syntax.
- **Call-site ownership.** Rust writes `&x`, `&mut x`, or `x` at the call site and `&mut T` in the signature. Blood keeps parameters plain and writes `mut x` or `move x` at both the declaration and call site (dot receivers are automatically `mut`).
- **Layout and sharing.** Rust's `String` is a heap pointer/length/capacity with no small-string optimization; Blood's `str` is 24 bytes with strings up to 23 bytes stored inline, and `Vec` is also a 24-byte header. Rust's `Rc`/`Arc` are opt-in smart pointers; Blood exposes `Shared<T>`, channels, and wakers with atomic reference counting.
- **Escape hatch.** Rust has `unsafe` for low-level and FFI code. Blood has no `unsafe` keyword; native interop goes through `std.Unsafe` under a local `ffi` manifest, reachable by the root entry `main`, tests, and needs-free non-`signal_safe` exports — never a dependency's `main`.
- **Maturity.** Rust's borrow checker is battle-tested; Blood's checker has known gaps according to its security documentation. Blood trades some borrow-checking expressiveness for simpler signatures, but is far younger.

## Effects: `needs` and `provide`

Python tests usually isolate I/O with monkeypatching, fixtures, or dependency injection at runtime. Blood makes those dependencies part of the type:

```blood
fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("page_size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "read the page size from a file" {
    provide { std.sys.MemFs } {
        std.sys.write_text("page_size.txt", "50\n")?
        assert page_size() == 50
    }
}
```

A function that uses the filesystem says `needs { std.sys.Fs }`. The compiler resolves service calls at compile time, and `main` wires default host implementations automatically. Tests use `provide { std.sys.MemFs }` to swap in an in-memory filesystem, or `std.sys.Clock.Fixed` to pin the clock. If a helper needs authority it hasn't declared, compilation fails with a service-wiring diagnostic instead of surprising you in integration tests.

Packages can also declare explicit capability limits in `package.blood` (`caps: [.Fs, .Net, ...]`) and grants for dependencies, which makes the capability boundary of a library visible before it runs. Keep the boundary honest: `caps` bounds what a package may provide or request, not what callers pass in, and `allow_ffi` is trusted native code rather than a sandbox.

### Comparison with Rust

Rust has no built-in effect system. Side effects are ordinary function calls; testing I/O usually means abstracting over traits (`impl Read`/`Write`), passing dependencies in, or using mock crates. There is no language-level `provide` that swaps implementations at a call site without runtime plumbing, and capability limits are not part of Cargo manifests.

Blood moves those concerns into signatures and the compiler: a caller sees `needs { std.sys.Fs }`, helpers must propagate it or fail compilation, and tests substitute layers (`provide { std.sys.MemFs }`) with no mocking framework. Rust's advantage is a deep ecosystem of trait-based abstractions (`std::io`, `tower`, async runtimes); Blood's advantage is that the dependency and capability boundary is machine-checked in every function and package.

## Types, data, and pattern matching

Blood is statically typed and has no implicit `None`:

```blood
@derive(Copy)
enum Shape {
    Circle { r: u64 },
    Rect { w: u64, h: u64 },
    Empty,
}

fn area(s: Shape) -> u64 {
    match s {
        .Circle(r) => 3 * r * r,
        .Rect { w, h } => w * h,
        .Empty => 0,
    }
}
```

Matches are exhaustive, and `if x is .Some(v)` or `let .Some(v) = x else { return }` read almost like Python's `isinstance` and `match`/`case` capture patterns (Python 3.10+), but with compile-time checking. In v0.0.26, `{ CONST }` in a struct or variant pattern always binds a new local `CONST`; write `{ CONST: CONST }` to match a constant or unit variant.

Collections will feel familiar: `Vec<T>`, `Map<K, V>`, `Set<T>`, `str`, and slices. A few differences matter:

- `v[i]` traps on out-of-bounds instead of raising an index error you can catch; `v.get(i)?` returns a typed failure, and `v.get_view(i)` returns `Option<view T>`.
- Integer overflow is checked by default in both development and release builds. Use `@overflow(wrap)` only where wrapping math is intentional.
- `Map` preserves insertion order until removal, but it is unseeded; for untrusted keys, use `std.SecureMap`.
- Functions have no keyword arguments: trailing labels fill a struct parameter. There are no `as` casts; conversions use methods such as `x.to_u64()`.

### Comparison with Rust

Rust and Blood share algebraic enums with payloads, exhaustive `match`, `Option`/`Result`, generics, and traits. The differences are in details and defaults:

- **Derives.** Rust writes `#[derive(Debug, Clone, PartialEq, ...)]`; Blood writes `@derive(std.Json, Eq, Show)` and has first-party derives like `@derive(cli.Command)` or `@derive(http.Api)`. In Rust, those richer derives come from procedural-macro crates (`serde`, `clap`, etc.).
- **Strings and maps.** Rust has `String`/`&str` and an unordered `std::collections::HashMap` (with `BTreeMap` or the `indexmap` crate for ordered variants). Blood has `str`/`view str`, `Vec`, an insertion-ordered-until-removal `Map`, and `std.SecureMap` for untrusted keys.
- **Overflow and bounds.** Rust panics on integer overflow in debug builds but wraps in release by default; Blood checks overflow in both development and release unless you opt into `@overflow(wrap)`. Both panic/trap on out-of-bounds indexing, and both offer checked lookups (`Option`/typed failures in Blood).
- **Language surface.** Rust has `as` casts, operator overloading through traits, first-class closures implementing `Fn`/`FnMut`/`FnOnce`, and `/* */` block comments. Blood has no `as` casts, only `Eq`/`Ord` operator traits, capturing closures passed inline as callbacks (a function or closure with no captures, `needs`, or `fails` can be stored as `fn(..)`), and only `//` comments.

## Testing as a first-class feature

Blood's built-in test runner is not an afterthought. A `test` block can use assertions, rely on the `provide` service system, load seeds, and even run property-based tests:

```blood
fn page_count(rows: u64) -> u64 { rows / 25 }

test "all rows fit on the pages" (seed: u64, mut random: std.Tape) {
    let rows = random.pick(1000)
    assert page_count(rows) * 25 >= rows
}
```

With seed 0, this test finds the rounding bug and shrinks the input from 535 rows to 1 row. `blood test` prints a `--replay ... --engine vm` command; running it shows `assertion_failed: 0 < 1`. For deeper properties, the `verify` package adds replayable properties and model checking over finite state machines.

For Python developers, the closest comparison is pytest plus Hypothesis, except property tests, shrinking, seed sweeps, and service substitution are built into the language's toolchain. Test files are typically siblings named `*_tests.blood`, though inline `test` blocks work too.

### Comparison with Rust

Rust has `#[test]` functions and `cargo test`, plus crates for the rest: `proptest`/`quickcheck` for property-based testing, `loom`/`stateright` for concurrency exploration, and `criterion` for benchmarks. Blood ships those ideas in its own toolchain: `test` blocks, seed sweeps, built-in shrinking and `--replay`, service substitution via `provide`, deterministic virtual-time execution on the VM engine, and `pkg/verify` for properties and finite-state model checking (bounded, not a general theorem prover).

The practical difference is integration. In Rust, faking a filesystem or clock usually requires trait injection, `#[cfg(test)]` fakes, or extra crates. In Blood, `provide { std.sys.MemFs }` or a fixed clock is a one-line scope. Rust's testing ecosystem is more mature, with doc tests, test harness customization, and widely used benchmarking and fuzzing crates; Blood's is younger but more connected to the language's effect and concurrency models.

## Structured concurrency instead of `async`/`await`

Blood does not use `async` functions and `await` points. Concurrency is built from scopes and tasks:

- `scope { ... }` waits for all tasks spawned inside before returning.
- `fork { expr }` creates a task whose errors and result are joined explicitly.
- `all { a(), b() }` runs tasks concurrently; a failure cancels and joins siblings.
- `race` returns the first result and cancels the losers.
- `with_timeout(d) { ... }` cancels and joins work that exceeds its deadline.
- Channels (`std.sync.Channel`) and sinks provide message passing; `Mutex`, atomics, `Shared`, and parallel helpers cover shared state and CPU work.

On the VM engine (`blood test --engine vm`), a test can run tasks deterministically with virtual time:

```blood
test "the faster replica responds first" {
    provide { std.tasks.Tasks.Deterministic } {
        let source = race {
            { std.tasks.sleep(std.time.millis(40))?; "primary" },
            { std.tasks.sleep(std.time.millis(10))?; "replica" },
        }
        assert source == "replica"
    }
}
```

Cancellation is cooperative and checked in the runtime, which is much easier to reason about than an event loop full of fire-and-forget coroutines. Native programs use `std.tasks.PoolTasks` over OS threads.

### Comparison with Rust

Rust's concurrency is assembled from several models: OS threads via `std::thread`, channels in `std::sync::mpsc` or `crossbeam`, data parallelism via Rayon, and async via language `async`/`await` plus a runtime choice (Tokio, smol, and others). Cancellation is generally manual (for example `tokio::select!` or cancellation tokens), and deterministic time testing is a runtime feature or an external crate.

Blood deliberately does not have `async`/`await`. Instead, `scope`, `fork`, `all`, `race`, and `with_timeout` are language constructs: scopes join before returning, cancellation propagates through the runtime, and tests can run tasks on a VM with virtual time. Rust gives you more runtime choice and a mature async I/O ecosystem; Blood gives you one integrated structured-concurrency model with deterministic testing built in.

## Derives instead of boilerplate

Python developers reach for `dataclasses`, `pydantic`, `argparse`, `FastAPI`, and `sqlalchemy` to generate behavior from type definitions. Blood uses `@derive` to generate implementations at compile time from ordinary declarations:

```blood
@derive(std.Json, Eq, Show)
struct User { id: i64, name: str }

@derive(cli.Command)
struct Greet {
    @cli.Command(short: "n", help: "How many times to greet", default: "1")
    count: u64,
    @cli.Command(positional: true, help: "Who to greet")
    names: Vec<str>,
}
```

Similar derives exist for SQL rows, HTTP APIs, and more. The generated code is compiled with your program; there is no runtime reflection layer, no interpreter in the hot path, and no separate schema file to keep in sync. For example, `@derive(http.Api)` generates a router and a client from one service definition, and a loopback transport lets tests exercise the API without opening a socket.

### Comparison with Rust

Rust's `#[derive(...)]` covers standard traits (`Debug`, `Clone`, `PartialEq`, `Eq`, `Hash`, `Ord`) and delegates richer behavior to procedural macros: `serde`, `clap`, `sqlx`, `utoipa`, and so on. Blood's `@derive` plays both roles through one mechanism: built-in traits (`Eq`, `Hash`, `Show`, `std.Json`) and first-party protocol derives (`cli.Command`, `http.Api`, `sql.Row`, `bind.Pack`). Both approaches compile generated code into the binary without runtime reflection.

The main differences are scope and ecosystem. Rust's proc-macro crates support many edge cases and custom attributes, and `@derive` (with `@deriver`) is Blood's only AST extension point — it has no inline macros. Blood's derives are first-party rather than a crate ecosystem, but they go further in one step: `@derive(http.Api)` produces both a router and a client with a loopback test transport, a combination that in Rust usually means pairing a web framework with a separate client crate.

## What ships in the box

Blood's repository bundles a surprisingly broad set of libraries under `pkg/` and `std/`:

- **Apps and terminals:** `ui` (GPU-native windows and controls), `tui`, `terminal`, `vt`, `motion`
- **Databases:** `sql`, `bsqlite` (SQLite in Blood), `pg`, `redis`, `kv`, `parquet`, `arrow`
- **Networking:** `http`, `grpc`, `jsonrpc`, `quic`, `jwt`, `mcp`, `otel`, `metrics`
- **Data formats:** `json`, `toml`, `yaml`, `csv`, `cbor`, `msgpack`, `proto`, `md`
- **Compression and archives:** `std.compress` (deflate, gzip, zstd), `lz4`, `xz`, `snappy`, `zip`, `tar`, `brotli`
- **Text and media:** `regex`, `diff`, `fuzzy`, `syntax`, `image`, `audio`, `color`, `math`

The `examples/` directory has small starters, and `bench/everyday/` contains complete apps such as a Todo-Backend HTTP server with SQLite and HTMX, an ETL pipeline, and a webhook hub. These are useful for seeing what idiomatic Blood looks like at application scale.

### Comparison with Rust

Rust's standard library is deliberately small: core types, collections, files, networking primitives, threads, and formatting. HTTP, JSON, SQL, regex, compression, async runtimes, TLS, and UI come from crates on crates.io (`serde`, `tokio`, `axum`, `sqlx`, `reqwest`, `regex`, `flate2`/`zstd`, `rustls`, `egui`/`iced`), versioned independently.

Blood ships a broad first-party set in the same repository (`std/` and `pkg/`) and adds packages with `blood pkg add`; there is no central registry, and packages track Git tags and the compiler version. That makes Blood's out-of-the-box baseline wider but much smaller and less battle-tested than Rust's crate ecosystem. Rust wins on depth and third-party choice; Blood wins on a coherent library set checked together with the compiler.

## What you give up (for now)

Blood is not a drop-in Python replacement, and the documentation is candid about the rough edges:

- **Pre-alpha churn.** Syntax and APIs change without compatibility shims before 1.0. The `v0.0.26` forms in this article may move.
- **A small ecosystem.** Libraries are mostly first-party and live in the Blood repository. Packages are added with `blood pkg add` by first-party name, Git tag/SHA, or local path; there is no central registry like PyPI.
- **A stricter mental model.** Ownership, moves, explicit `mut` at call sites, exhaustive matches, typed failures, and explicit service needs require more design up front. Capturing closures must be passed inline as call arguments (a function or closure with no captures, `needs`, or `fails` can be stored as `fn(..)`), there is no `as` cast, and `/* */` comments are rejected in favor of `//`.
- **No production security story yet.** The ownership checker has known gaps, and cryptography/TLS (`std.crypto`, `pkg/crypto`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`, `pkg/tls`) are unaudited. FFI is trusted native code; don't treat it as a sandbox.
- **Different libraries, not CPython's.** The standard library is Blood-native. If your project depends on the Python ecosystem, Blood is not going to run it.

Where Blood is compelling is the combination: near-C performance and memory control, plus a test story that understands I/O substitution and property-based checking, plus built-in libraries for the kinds of things Python developers build — CLIs, services, data pipelines, native UIs, and WebAssembly modules.

### Comparison with Rust

Against Rust specifically, Blood gives up:

- **Stability and maturity.** Rust 1.x has years of backwards-compatibility guarantees and a thoroughly tested borrow checker; Blood is pre-alpha with no compatibility promises and an ownership checker with known gaps.
- **Ecosystem and tooling breadth.** Cargo, crates.io, rustfmt, Clippy, rustdoc/docs.rs, rust-analyzer, and broad target tiers versus Blood's single toolchain, smaller target list, and first-party packages.
- **Language features.** Rust has `unsafe`, lifetimes, first-class closures (`Fn` traits), `as` casts, general operator traits, inline/procedural macros, `async`/`await`, and RAII `Drop`. Blood deliberately leaves out lifetimes, `unsafe`, `async`/`await`, inline macros, and `as`, requires capturing closures to be passed inline as callbacks (a function or closure with no captures, `needs`, or `fails` can be stored as `fn(..)`), and covers cleanup with `defer`/`errdefer` and `linear` types.
- **Security tracking.** Rust's crypto ecosystem is larger and more widely reviewed (though you still choose and audit crates); Blood's cryptography and TLS are explicitly unaudited. Both require care at the FFI boundary, though Blood has no `unsafe` keyword inside `.blood` code.

## Try it

Start with the guided tour from the README:

```sh
blood new hello && cd hello
blood test
blood run
```

Inside a project, `blood guide` prints a one-screen overview, and `blood guide language`, `blood guide ownership`, `blood guide effects`, `blood guide concurrency`, and `blood guide testing` cover the core topics offline. If you want to inspect real code, run `blood map compiler/own --docs` or `blood show --docs std.Vec.get` in a checkout.

Blood is [MIT licensed](https://github.com/anomalyco/blood/blob/dev/LICENSE) and lives at [github.com/anomalyco/blood](https://github.com/anomalyco/blood), with the project website at [blood-lang.org](https://blood-lang.org). If you're a Python developer who has ever wished for Python's clarity with Rust's runtime characteristics and a built-in testing story, Blood is worth a weekend — just keep it out of production until it grows up.

### Comparison with Rust

For Rust developers the muscle memory transfers well: `blood new` ≈ `cargo new`, `blood check` ≈ `cargo check`, `blood test` ≈ `cargo test`, `blood run` ≈ `cargo run`, and `blood lint` ≈ Clippy (with `--fix`). Ownership at call sites (`mut`/`move`) will feel familiar, but you'll write no lifetimes and no `unsafe`. `blood guide`, `blood map`, and `blood show` play the roles of rustdoc search and rust-analyzer hover, offline in one binary. If you're choosing a language for a real project today, choose Rust; try Blood to explore a leaner general-purpose language with built-in effects, structured concurrency, and first-party libraries, while it is still pre-alpha.
