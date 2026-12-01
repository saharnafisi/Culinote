type DataTableProps = {
  columns: readonly string[];
  rows: ReadonlyArray<readonly string[]>;
  caption: string;
};

/** Responsive data table; a caption is required by the authoring contract. */
export function DataTable({ columns, rows, caption }: DataTableProps) {
  return (
    <figure className="data-table">
      <div className="data-table-scroll">
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={index} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}