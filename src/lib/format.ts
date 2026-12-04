export const inr = (n: number): string => `₹${n.toLocaleString('en-IN')}`;

/** Reference "today" for the New tag — uses the real date. */
export const isNew = (added: string, days = 21): boolean => {
  const age = (Date.now() - new Date(added).getTime()) / 864e5;
  return age >= 0 && age <= days;
};

export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
