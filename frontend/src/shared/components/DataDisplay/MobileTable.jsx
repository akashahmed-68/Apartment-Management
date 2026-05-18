import React from 'react';
import { Card } from 'react-bootstrap';

const MobileTable = ({ 
  data = [], 
  columns = [], 
  onRowClick = null,
  emptyMessage = "No data available",
  loading = false 
}) => {
  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
        Loading...
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          📋
        </div>
        <div className="empty-state-title">No Data</div>
        <div className="empty-state-text">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <div className="mobile-table">
      {data.map((row, index) => (
        <Card 
          key={row.id || index} 
          className="mobile-table-card mb-3"
          onClick={() => onRowClick && onRowClick(row)}
          style={{ 
            cursor: onRowClick ? 'pointer' : 'default',
            border: '1px solid var(--gray-200)',
            borderRadius: 'var(--radius-md)'
          }}
        >
          <Card.Body className="p-3">
            {columns.map((column, colIndex) => {
              const value = column.accessor ? row[column.accessor] : column.cell?.(row);
              
              if (!value && value !== 0) return null;
              
              return (
                <div 
                  key={colIndex} 
                  className={`mobile-table-row ${colIndex === 0 ? 'mobile-table-primary' : ''}`}
                >
                  <div className="mobile-table-label">
                    {column.header}
                  </div>
                  <div className="mobile-table-value">
                    {typeof value === 'string' || typeof value === 'number' ? value : value}
                  </div>
                </div>
              );
            })}
          </Card.Body>
        </Card>
      ))}
    </div>
  );
};

export default MobileTable;