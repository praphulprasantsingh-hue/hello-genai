import type { ReactNode } from "react";

export interface DataTableColumn<Row> {
  key: string;
  header: string;
  render: (row: Row) => ReactNode;
  numeric?: boolean;
}

interface DataTableProps<Row> {
  caption: string;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string;
  emptyMessage?: string;
}

export default function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowKey,
  emptyMessage = "No rows to display.",
}: DataTableProps<Row>) {
  if (rows.length === 0) {
    return <p className="table-empty" role="status">{emptyMessage}</p>;
  }

  return (
    <div className="table-scroll" tabIndex={0} aria-label={`${caption} table`}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>{columns.map((column) => (
            <th key={column.key} scope="col" className={column.numeric ? "is-numeric" : undefined}>
              {column.header}
            </th>
          ))}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowKey(row)}>
              {columns.map((column) => (
                <td key={column.key} className={column.numeric ? "is-numeric" : undefined}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
