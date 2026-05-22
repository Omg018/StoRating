import React, { useState, useEffect } from 'react';

const Table = ({
  columns = [],
  data = [],
  initialSortBy = '',
  initialSortOrder = 'ASC',
  pageSize = 5,
  emptyMessage = 'No data available.',
}) => {
  const [sortBy, setSortBy] = useState(initialSortBy);
  const [sortOrder, setSortOrder] = useState(initialSortOrder);
  const [currentPage, setCurrentPage] = useState(1);
  const [processedData, setProcessedData] = useState([]);

  useEffect(() => {
    setCurrentPage(1);
  }, [data]);

  useEffect(() => {
    if (!data || data.length === 0) {
      setProcessedData([]);
      return;
    }

    let sorted = [...data];

    if (sortBy) {
      sorted.sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];

        if (sortBy.includes('.')) {
          const keys = sortBy.split('.');
          valA = keys.reduce((acc, k) => (acc ? acc[k] : undefined), a);
          valB = keys.reduce((acc, k) => (acc ? acc[k] : undefined), b);
        }

        if (valA === undefined || valA === null) return 1;
        if (valB === undefined || valB === null) return -1;

        if (typeof valA === 'string') {
          valA = valA.toLowerCase();
          valB = valB.toLowerCase();
        }

        if (valA < valB) return sortOrder === 'ASC' ? -1 : 1;
        if (valA > valB) return sortOrder === 'ASC' ? 1 : -1;
        return 0;
      });
    }

    setProcessedData(sorted);
  }, [data, sortBy, sortOrder]);

  const handleHeaderClick = (column) => {
    if (!column.sortable) return;

    if (sortBy === column.key) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(column.key);
      setSortOrder('ASC');
    }
    setCurrentPage(1);
  };

  const totalItems = processedData.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = processedData.slice(startIndex, startIndex + pageSize);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1rem' }}>
      <div className="table-wrapper">
        <table className="premium-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleHeaderClick(col)}
                  style={{
                    cursor: col.sortable ? 'pointer' : 'default',
                    width: col.width || 'auto',
                  }}
                >
                  {col.label}
                  {col.sortable && sortBy === col.key && (
                    <span className="sort-indicator">
                      {sortOrder === 'ASC' ? '▲' : '▼'}
                    </span>
                  )}
                  {col.sortable && sortBy !== col.key && (
                    <span className="sort-indicator" style={{ opacity: 0.25 }}>
                      ▲
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, rIndex) => (
                <tr key={row.id || rIndex}>
                  {columns.map((col) => (
                    <td key={col.key}>
                      {col.render
                        ? col.render(row, row[col.key])
                        : row[col.key] !== undefined
                        ? String(row[col.key])
                        : '-'}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: 'center', padding: '3rem' }}>
                  <div className="empty-placeholder">
                    <div className="empty-placeholder-icon">📭</div>
                    <div className="empty-placeholder-title">{emptyMessage}</div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '1.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid hsl(var(--border))',
          }}
        >
          <div style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
            Showing {startIndex + 1} to {Math.min(startIndex + pageSize, totalItems)} of {totalItems} items
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentPage === 1}
              onClick={handlePrevPage}
              style={{ opacity: currentPage === 1 ? 0.4 : 1, cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
            >
              Previous
            </button>
            <span style={{ fontSize: '0.9rem', color: '#ffffff', padding: '0 0.5rem' }}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentPage === totalPages}
              onClick={handleNextPage}
              style={{ opacity: currentPage === totalPages ? 0.4 : 1, cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
