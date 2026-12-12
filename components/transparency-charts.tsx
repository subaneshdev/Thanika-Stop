"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const INK = "#111111";

export function BarList({ data, label }: { data: { name: string; n: number }[]; label: string }) {
  return (
    <figure aria-label={label}>
      <div style={{ height: Math.max(220, data.length * 34) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24 }}>
            <CartesianGrid horizontal={false} stroke="#e3ddd2" />
            <XAxis type="number" allowDecimals={false} stroke={INK} fontSize={12} />
            <YAxis type="category" dataKey="name" width={150} stroke={INK} fontSize={13} />
            <Tooltip cursor={{ fill: "#ffe9a8" }} />
            <Bar dataKey="n" fill="#C8161D" radius={[0, 6, 6, 0]} name={label} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.name}>
              <th scope="row">{d.name}</th>
              <td>{d.n}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export function MonthlyChart({
  data,
  receivedLabel,
  resolvedLabel,
  label,
}: {
  data: { month: string; received: number; resolved: number }[];
  receivedLabel: string;
  resolvedLabel: string;
  label: string;
}) {
  return (
    <figure aria-label={label}>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: 0, right: 16, top: 8 }}>
            <CartesianGrid stroke="#e3ddd2" />
            <XAxis dataKey="month" stroke={INK} fontSize={12} />
            <YAxis allowDecimals={false} stroke={INK} fontSize={12} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="received"
              name={receivedLabel}
              stroke="#C8161D"
              strokeWidth={3}
              dot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="resolved"
              name={resolvedLabel}
              stroke="#3E7D3A"
              strokeWidth={3}
              dot={{ r: 4 }}
              strokeDasharray="6 4"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th>Month</th>
            <th>{receivedLabel}</th>
            <th>{resolvedLabel}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.month}>
              <td>{d.month}</td>
              <td>{d.received}</td>
              <td>{d.resolved}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
