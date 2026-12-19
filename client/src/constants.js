// Order matters: this is the order applications move through the pipeline.
export const STATUSES = [
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'applied', label: 'Applied' },
  { value: 'assessment', label: 'Assessment' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

export const statusLabel = (value) => STATUSES.find((s) => s.value === value)?.label ?? value;

export const SORTS = [
  { value: '-updatedAt', label: 'Recently updated' },
  { value: '-appliedDate', label: 'Newest applied' },
  { value: 'appliedDate', label: 'Oldest applied' },
  { value: 'company', label: 'Company A to Z' },
];

// "2026-12-19" for <input type="date">
export const toInputDate = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : '');

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
