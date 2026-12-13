import { describe, expect, it } from 'vitest';
import { computeReadiness } from '../src/lib/readiness.js';

describe('Dispatch Readiness Meter (computeReadiness)', () => {
  it('scores 5/5 for a full emergency report with GPS', () => {
    const result = computeReadiness(
      {
        primary_category: 'accident',
        people_affected: 2,
        injuries: '1 person unconscious',
        hazard: 'engine smoke'
      },
      true
    );

    expect(result.score).toBe(5);
    expect(result.max).toBe(5);
    expect(result.items.every((item) => item.done)).toBe(true);
  });

  it('scores 0/5 for an empty report without GPS', () => {
    const result = computeReadiness(null, false);

    expect(result.score).toBe(0);
    expect(result.max).toBe(5);
    expect(result.items.every((item) => !item.done)).toBe(true);
  });

  it('counts explicit "none" for injuries and hazard (and "0" for people) as collected', () => {
    const result = computeReadiness(
      {
        primary_category: 'flood_disaster',
        landmark: 'Near Central School Gate',
        people_affected: '0',
        injuries: 'none',
        hazard: 'none'
      },
      false
    );

    expect(result.score).toBe(5);
    expect(result.items.find((i) => i.key === 'injuries')?.done).toBe(true);
    expect(result.items.find((i) => i.key === 'hazard')?.done).toBe(true);
    expect(result.items.find((i) => i.key === 'people')?.done).toBe(true);
  });
});
