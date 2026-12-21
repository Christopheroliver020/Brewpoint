import type { PageResult } from "../types";

type Props = { pagination: PageResult<unknown>["pagination"]; onPageChange: (page: number) => void };

export default function Pagination({ pagination, onPageChange }: Props) {
  if (pagination.totalPages <= 1) return null;
  const first = (pagination.page - 1) * pagination.limit + 1;
  const last = Math.min(pagination.page * pagination.limit, pagination.total);
  return <nav className="pagination" aria-label="Pagination">
    <span className="pagination-summary">Showing {first}–{last} of {pagination.total}</span>
    <div className="pagination-controls">
      <button className="secondary-btn" onClick={() => onPageChange(pagination.page - 1)} disabled={pagination.page <= 1}>Previous</button>
      <span>Page {pagination.page} of {pagination.totalPages}</span>
      <button className="secondary-btn" onClick={() => onPageChange(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages}>Next</button>
    </div>
  </nav>;
}
