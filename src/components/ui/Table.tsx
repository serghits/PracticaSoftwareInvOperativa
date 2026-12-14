import type { IterationTable } from '../../domain/types/method.types';

interface TableProps {
  table: IterationTable;
}

export function Table({ table }: TableProps) {
  return (
    <div className="table-scroll">
      <table className="io-table">
        <thead>
          <tr>
            {table.headers.map((h, i) => (
              <th key={`${h}-${i}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rIdx) => {
            const rowCls = row.highlight === 'optimal' ? 'cell-optimal' : '';
            return (
              <tr key={rIdx} className={rowCls}>
                {row.cells.map((cell, cIdx) => {
                  let cls = '';
                  if (row.pivRow && cIdx === row.pivColIdx) cls = 'cell-pivot-elem';
                  else if (row.pivRow) cls = 'cell-pivot-row';
                  else if (cIdx === row.pivColIdx) cls = 'cell-pivot-col';
                  else if (row.isOptCell === cIdx || row.optColIdx === cIdx) cls = 'cell-optimal';
                  return (
                    <td key={cIdx} className={cls}>
                      {cell}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
