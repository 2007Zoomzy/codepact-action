/**
 * Codepact GitHub Action — error-code integrity analyzer.
 *
 * Scans the requested paths for `#[contracterror]` enums, applies the
 * error-code integrity rules, and reports every finding as a GitHub annotation.
 */

// ─── Input Types ───────────────────────────────────────────────────────────

/** Action input configuration. */
export interface ActionInputs {
  /** Paths to scan (glob patterns supported). */
  paths: string;
  /** Whether to enforce strict mode (warnings = errors). */
  strict: boolean;
  /** Whether to fail the action on findings. */
  failOnFindings: boolean;
  /** Whether to generate a summary. */
  summary: boolean;
  /** Path to the baseline file. */
  baseline?: string;
  /** Whether to write a new baseline. */
  writeBaseline?: string;
  /** Maximum number of annotations (0 = unlimited). */
  maxAnnotations?: number;
}

// ─── Output Types ──────────────────────────────────────────────────────────

/** Action output values. */
export interface ActionOutputs {
  /** Number of errors found. */
  errors: number;
  /** Number of warnings found. */
  warnings: number;
  /** Number of advice items. */
  advice: number;
  /** Number of enums scanned. */
  enums: number;
  /** Vendored core commit hash. */
  version: string;
}

// ─── Finding Types ─────────────────────────────────────────────────────────

/** A single finding from the analyzer. */
export interface Finding {
  /** Rule identifier. */
  ruleId: string;
  /** Severity level. */
  severity: "error" | "warning" | "advice";
  /** Human-readable message. */
  message: string;
  /** Source file path. */
  file: string;
  /** Line number. */
  line: number;
  /** Column number. */
  column: number;
  /** Related enum name. */
  enumName?: string;
  /** Related variant name. */
  variantName?: string;
  /** The offending value. */
  value?: number;
  /** Additional context data. */
  data?: Record<string, unknown>;
}

// ─── Baseline Types ────────────────────────────────────────────────────────

/** A baseline entry. */
export interface BaselineEntry {
  /** Rule identifier. */
  ruleId: string;
  /** Source file path. */
  file: string;
  /** Line number. */
  line: number;
  /** Column number. */
  column: number;
  /** Enum name. */
  enumName?: string;
  /** Variant name. */
  variantName?: string;
}

/** A complete baseline. */
export interface Baseline {
  /** Baseline entries. */
  entries: BaselineEntry[];
  /** Timestamp when the baseline was created. */
  createdAt?: string;
}

// ─── Public API ────────────────────────────────────────────────────────────

/**
 * Run the Codepact action.
 *
 * @param inputs - Action input configuration.
 * @returns Action output values.
 * @throws {Error} If inputs are invalid or paths cannot be read.
 */
export declare function run(inputs: ActionInputs): ActionOutputs;

/**
 * Parse Rust source and extract contract error enums.
 *
 * @param source - The Rust source code.
 * @param filename - The filename (for error messages).
 * @returns Array of parsed contract error enums.
 */
export declare function parseContractErrors(
  source: string,
  filename?: string,
): Array<{
  name: string;
  file: string;
  isPublic: boolean;
  line: number;
  column: number;
  variants: Array<{
    name: string;
    value: number;
    hasDiscriminant: boolean;
    line: number;
    column: number;
    expression?: string;
  }>;
  attributeArgs?: string;
  attributeSpan: { start: number; end: number };
  bodySpan: { start: number; end: number };
}>;

/**
 * Analyze parsed enums and produce findings.
 *
 * @param enums - Parsed contract error enums.
 * @param config - Optional configuration.
 * @returns Array of findings.
 */
export declare function analyze(
  enums: ReturnType<typeof parseContractErrors>,
  config?: {
    ranges?: Record<string, { min: number; max: number; exclusive?: boolean }>;
    ignore?: string[];
    strict?: boolean;
  },
): Finding[];

/**
 * Summarize findings into counts by severity.
 *
 * @param findings - Array of findings.
 * @returns Summary with error/warning/advice counts.
 */
export declare function summarize(findings: Finding[]): {
  errors: number;
  warnings: number;
  advice: number;
  total: number;
};

/**
 * Format findings as GitHub Actions annotations.
 *
 * @param findings - Array of findings.
 * @returns Array of annotation objects.
 */
export declare function toAnnotations(findings: Finding[]): Array<{
  level: "error" | "warning" | "notice";
  message: string;
  file: string;
  line: number;
  col?: number;
  title?: string;
}>;

/**
 * Format findings as Markdown.
 *
 * @param findings - Array of findings.
 * @returns Formatted Markdown output.
 */
export declare function toMarkdown(findings: Finding[]): string;

/**
 * Create a baseline from findings.
 *
 * @param findings - Array of findings to baseline.
 * @returns Baseline object.
 */
export declare function createBaseline(findings: Finding[]): Baseline;

/**
 * Compare findings against a baseline.
 *
 * @param findings - Current findings.
 * @param baseline - Baseline to compare against.
 * @returns Comparison result with suppressed/new/stale entries.
 */
export declare function compareBaseline(
  findings: Finding[],
  baseline: Baseline,
): {
  suppressed: Finding[];
  new: Finding[];
  stale: BaselineEntry[];
};

/**
 * Expand a glob path to matching files.
 *
 * @param pattern - Glob pattern.
 * @returns Array of matching file paths.
 */
export declare function expandPath(pattern: string): string[];
