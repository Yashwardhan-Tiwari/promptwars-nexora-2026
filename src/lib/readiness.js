/**
 * Computes Dispatch Readiness across 5 core dispatch details:
 * 1. location (hasGps is true OR triage has a non-empty location/landmark)
 * 2. incident (triage category is present and not 'unknown' / 'general')
 * 3. people (affected people count is reported, including explicit '0' or 'none')
 * 4. injuries (injury status is known, including explicit 'none')
 * 5. hazard (immediate hazard is known, including explicit 'none')
 */
export function computeReadiness(triage, hasGps = false) {
  const safeTriage = triage && typeof triage === 'object' ? triage : {};

  const hasLocation =
    Boolean(hasGps) ||
    hasNonEmptyValue(safeTriage.location) ||
    hasNonEmptyValue(safeTriage.landmark);

  const category = String(safeTriage.primary_category || safeTriage.category || '')
    .trim()
    .toLowerCase();
  const hasIncident = Boolean(category) && category !== 'unknown' && category !== 'general';

  const hasPeople =
    hasExplicitCountOrNone(safeTriage.people_affected) ||
    hasExplicitCountOrNone(safeTriage.peopleCount) ||
    hasExplicitCountOrNone(safeTriage.people) ||
    hasFactMatching(safeTriage, /\b(\d+|none|zero|no one|nobody|children|bachche|person|people|elderly|buzurg)\b/i);

  const hasInjuries =
    hasExplicitStatus(safeTriage.injuries) ||
    hasExplicitStatus(safeTriage.injury_status) ||
    hasFactMatching(safeTriage, /\b(injur|bleed|slumped|unconscious|fever|bukhar|breath|saans|none|no injury|no injuries|unhurt|fine)\b/i);

  const hasHazard =
    hasExplicitStatus(safeTriage.hazard) ||
    hasExplicitStatus(safeTriage.immediate_hazard) ||
    hasFactMatching(safeTriage, /\b(flood|water|paani|smoke|fire|aag|collision|crash|blocked|outage|bijli|none|no hazard)\b/i);

  const items = [
    { key: 'location', label: 'Location', done: hasLocation },
    { key: 'incident', label: 'Incident', done: hasIncident },
    { key: 'people', label: 'People', done: hasPeople },
    { key: 'injuries', label: 'Injuries', done: hasInjuries },
    { key: 'hazard', label: 'Hazard', done: hasHazard }
  ];

  const score = items.filter((item) => item.done).length;
  return { score, max: 5, items };
}

function hasNonEmptyValue(val) {
  if (typeof val === 'string') return val.trim().length > 0;
  if (val && typeof val === 'object') {
    return typeof val.lat === 'number' && typeof val.lng === 'number';
  }
  return false;
}

function hasExplicitCountOrNone(val) {
  if (typeof val === 'number') return Number.isFinite(val) && val >= 0;
  if (typeof val === 'string') return val.trim().length > 0;
  return false;
}

function hasExplicitStatus(val) {
  if (typeof val === 'boolean') return true;
  if (typeof val === 'string') return val.trim().length > 0;
  return false;
}

function hasFactMatching(triage, regex) {
  const facts = Array.isArray(triage.confirmed_facts) ? triage.confirmed_facts : [];
  for (const f of facts) {
    if (f && typeof f.text === 'string' && regex.test(f.text)) {
      return true;
    }
  }
  const summaryEn = triage.bilingual_summary?.en || '';
  return typeof summaryEn === 'string' && regex.test(summaryEn);
}
