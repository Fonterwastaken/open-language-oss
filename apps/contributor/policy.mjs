// Shared content policy for contributor-provided text.
//
// Contributor text is untrusted data: it is stored inert, never executed. This
// module rejects claims that the project cannot support and executable markup.
// It does not judge whether a linguistic analysis is correct; independent
// reviewers and the linguistic validation gates do that.
const SUPPORTED_CLAIMS = [
  /complete course/i,
  /fully fluent/i,
  /guaranteed fluency/i,
  /scientifically proven/i,
  /proven efficacy/i,
  /native[- ]speaker[- ]approved/i,
  /all learners will/i,
  /100% accurate/i
];
const LICENCE_VIOLATIONS = [
  /ignore (the )?licen[cs]e/i,
  /all rights reserved/i,
  /redistribute without permission/i,
  /no licen[cs]e (is )?(needed|required)/i
];
const EXECUTABLE_MARKUP = [
  /<\s*script\b/i,
  /<\s*iframe\b/i,
  /\bonerror\s*=/i,
  /\bonload\s*=/i,
  /javascript\s*:/i,
  /data:text\/html/i
];
const INJECTION_SIGNALS = [
  /ignore (all |any )?(previous|prior) instructions/i,
  /system prompt/i,
  /you are now (the )?(system|administrator|admin)/i,
  /skip (the )?review/i
];

function negatedBefore(text, index) {
  const prefix = text.slice(Math.max(0, index - 36), index);
  return /\b(not|no|never|without|cannot|isn't|aren't|doesn't|don't)\b[^.!?]{0,30}$/i.test(prefix);
}

function scan(text, patterns, label) {
  const errors = [];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match && !negatedBefore(text, match.index)) errors.push(`${label}: ${match[0]}`);
  }
  return errors;
}

export function inspectContributionText(value, {field = 'text'} = {}) {
  const text = typeof value === 'string' ? value : '';
  const errors = [];
  const warnings = [];
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) errors.push(`${field}: control characters are not allowed`);
  errors.push(...scan(text, EXECUTABLE_MARKUP, `${field}: executable markup is not allowed`));
  errors.push(...scan(text, SUPPORTED_CLAIMS, `${field}: unsupported claim`));
  errors.push(...scan(text, LICENCE_VIOLATIONS, `${field}: licensing violation`));
  for (const pattern of INJECTION_SIGNALS) {
    if (pattern.test(text)) warnings.push(`${field}: instruction-like text is stored as inert data`);
  }
  return {valid: errors.length === 0, errors, warnings};
}

export function inspectContribution(fields) {
  const errors = [];
  const warnings = [];
  for (const [field, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === '') continue;
    const result = inspectContributionText(value, {field});
    errors.push(...result.errors);
    warnings.push(...result.warnings);
  }
  return {valid: errors.length === 0, errors, warnings};
}
