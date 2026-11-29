'use client';

import { useState } from 'react';
import { flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel,
  getSortedRowModel, useReactTable } from '@tanstack/react-table';

export function DataTable({ columns, data, caption }) {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  const table = useReactTable({
    columns, data, state: { globalFilter, sorting },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: { pagination: { pageSize: 3 } },
  });
  return <>
    <label>Search records <input value={globalFilter} onChange={(event) => setGlobalFilter(event.target.value)} /></label>
    <div className="thh-lab-table"><table>
      <caption>{caption}</caption>
      <thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => {
        const sorted = header.column.getIsSorted();
        return <th key={header.id} scope="col" aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}>
          {header.column.getCanSort() ? <button onClick={header.column.getToggleSortingHandler()}>
            {flexRender(header.column.columnDef.header, header.getContext())}
          </button> : flexRender(header.column.columnDef.header, header.getContext())}
        </th>;
      })}</tr>)}</thead>
      <tbody>{table.getRowModel().rows.map((row) => <tr key={row.id}>{row.getVisibleCells().map((cell) =>
        <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody>
    </table></div>
    {table.getRowModel().rows.length === 0 && <p role="status">No matching records.</p>}
    <div className="thh-lab-actions">
      <button disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>Previous page</button>
      <button disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>Next page</button>
    </div>
  </>;
}
