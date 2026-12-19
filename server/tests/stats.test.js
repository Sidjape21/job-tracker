const { computeStats } = require('../src/utils/stats');

describe('computeStats', () => {
  test('returns zeros for an empty tracker', () => {
    const s = computeStats({});
    expect(s.total).toBe(0);
    expect(s.responseRate).toBe(0);
    expect(s.byStatus.offer).toBe(0);
  });

  test('wishlist items are not counted as submitted', () => {
    const s = computeStats({ wishlist: 4, applied: 6 });
    expect(s.total).toBe(10);
    expect(s.submitted).toBe(6);
    expect(s.responseRate).toBe(0);
  });

  test('response rate counts any reply, including rejections', () => {
    // 10 submitted, 4 replied (1 assessment + 1 interview + 1 offer + 1 rejected)
    const s = computeStats({ wishlist: 2, applied: 6, assessment: 1, interview: 1, offer: 1, rejected: 1 });
    expect(s.submitted).toBe(10);
    expect(s.responded).toBe(4);
    expect(s.responseRate).toBe(40);
    expect(s.active).toBe(8);
  });

  test('ignores unknown statuses and bad numbers', () => {
    const s = computeStats({ applied: 'x', ghost: 5, interview: 2 });
    expect(s.total).toBe(2);
  });
});
