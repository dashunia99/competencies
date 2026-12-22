import { describe, expect, it } from 'vitest';

import { STATUS_LABELS, STATUS_STYLES } from './taskStatus';

describe('task status presentation', () => {
  it('has a label and style for every supported status', () => {
    const statuses = Object.keys(STATUS_LABELS);

    expect(statuses).toEqual([
      'approved',
      'pending',
      'returned',
      'needs_help',
      'in_progress',
      'not_started',
    ]);
    expect(Object.keys(STATUS_STYLES)).toEqual(statuses);
    statuses.forEach((status) => {
      expect(STATUS_LABELS[status]).toBeTruthy();
      expect(STATUS_STYLES[status]).toMatch(/border-/);
    });
  });
});
