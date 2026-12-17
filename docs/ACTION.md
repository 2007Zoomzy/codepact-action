# GitHub Action Reference

## Usage

```yaml
name: Codepact
on: [push, pull_request]

jobs:
  codepact:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: codepacct/codepact-action@v1
        with:
          paths: |
            contracts/
            interfaces/
          strict: true
          fail-on-findings: true
          summary: true
```

## Inputs

| Input | Required | Default | Description |
|-------|----------|---------|-------------|
| `paths` | ✅ | — | Paths to scan (glob patterns supported) |
| `strict` | ❌ | `false` | Treat warnings as errors |
| `fail-on-findings` | ❌ | `true` | Fail the action if findings exist |
| `summary` | ❌ | `true` | Generate a step summary |
| `baseline` | ❌ | — | Path to a baseline file |
| `write-baseline` | ❌ | — | Write a new baseline to this path |
| `max-annotations` | ❌ | `0` | Maximum annotations (0 = unlimited) |

## Outputs

| Output | Description |
|--------|-------------|
| `errors` | Number of errors found |
| `warnings` | Number of warnings found |
| `advice` | Number of advice items |
| `enums` | Number of enums scanned |
| `version` | Vendored core commit hash |

## Examples

### Basic scan

```yaml
- uses: codepacct/codepact-action@v1
  with:
    paths: contracts/
```

### Strict mode with baseline

```yaml
- uses: codepacct/codepact-action@v1
  with:
    paths: contracts/
    strict: true
    baseline: .codepact-baseline.json
    write-baseline: .codepact-baseline.json
```

### Multiple paths with glob

```yaml
- uses: codepacct/codepact-action@v1
  with:
    paths: |
      contracts/*/src/
      interfaces/**/error.rs
```

### Limit annotations

```yaml
- uses: codepacct/codepact-action@v1
  with:
    paths: contracts/
    max-annotations: 50
```

## How It Works

1. **Parse** — Scans all `.rs` files for `#[contracterror]` enums
2. **Analyze** — Applies integrity rules (duplicates, gaps, ranges)
3. **Annotate** — Creates GitHub annotations on the exact line
4. **Summarize** — Writes a step summary with all findings
5. **Baseline** — Optionally suppresses known findings

## Baseline Workflow

1. Run the action with `write-baseline` to create a baseline
2. Commit the baseline file
3. On subsequent runs, use `baseline` to suppress known findings
4. New findings (not in baseline) will still fail the action
