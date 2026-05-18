import React from 'react';
import { Table } from 'react-bootstrap';
import MobileTable from './MobileTable';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';

const ResponsiveTable = ({ 
  data = [], 
  columns = [], 
  onRowClick = null,
  emptyMessage = "No data available",
  loading = false,
  className = "",
  ...props 
}) => {
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (isMobile) {
    return (
      <MobileTable
        data={data}
        columns={columns}
        onRowClick={onRowClick}
        emptyMessage={emptyMessage}
        loading={loading}
      />
    );
  }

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
    <div className="table-responsive">
      <Table 
        hover={!!onRowClick} 
        className={`table ${className}`} 
        {...props}
      >
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th 
                key={index}
                className={column.className || ''}
                style={column.width ? { width: column.width } : {}}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr 
              key={row.id || rowIndex}
              onClick={() => onRowClick && onRowClick(row)}
              style={{ cursor: onRowClick ? 'pointer' : 'default' }}
            >
              {columns.map((column, colIndex) => {
                const value = column.accessor ? row[column.accessor] : column.cell?.(row);
                
                return (
                  <td 
                    key={colIndex}
                    className={column.className || ''}
                  >
                    {value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};

export default ResponsiveTable;