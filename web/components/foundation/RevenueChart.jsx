'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function RevenueChart({ data }) {
  return <>
    <div className="thh-lab-chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} aria-label="Sample monthly revenue in rupees">
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis width={52} />
          <Tooltip formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']} />
          <Bar dataKey="revenue" fill="#16766f" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
    <details><summary>Revenue values</summary><ul>{data.map(({ month, revenue }) =>
      <li key={month}>{month} ₹{revenue.toLocaleString('en-IN')}</li>)}</ul></details>
  </>;
}
