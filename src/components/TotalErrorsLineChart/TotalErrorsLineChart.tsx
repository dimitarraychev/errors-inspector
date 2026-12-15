import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useReportContext } from "../../context/ReportContext";
import { shortFormatDate } from "../../utils/date";
import { useMemo } from "react";
import { getCodeColor, getEndpointColor } from "../../utils/codeColors";
import CustomTooltip from "./CustomTooltip";
import { useHoverClickTooltip } from "../../hooks/useHoverClickTooltip";
import type { ChartRow  } from "../../types/ReportTypes";

const TotalErrorsLineChart = () => {
  const { data, selectedCodes, selectedEndpoints, showTotal } = useReportContext();
  const { tooltipTrigger, handleChartClick } = useHoverClickTooltip();

  // Rows keep the raw codes object; lines read from it via accessor functions.
  // This avoids Recharts treating dots in names (e.g. "Inbet.BG") as paths
  // and avoids codes colliding with "total"/"period".
  const chartData = useMemo<ChartRow[]>(
    () =>
      data.reports.map((bucket) => ({
        period: new Date(bucket.period),
        total: bucket.total,
        codes: bucket.codes ?? {},
      })),
    [data.reports],
  );

  // Memoized so accessor functions keep a stable identity between renders
  const codeLines = useMemo(
    () =>
      selectedCodes.map((code) => ({
        id: code,
        name: code,
        color: getCodeColor(code),
        accessor: (row: ChartRow) => row.codes[code]?.total ?? 0,
      })),
    [selectedCodes],
  );

  const endpointLines = useMemo(
    () =>
      selectedCodes.flatMap((code) =>
        (selectedEndpoints[code] ?? []).map((endpoint) => ({
          id: `${code}::${endpoint}`,
          name: endpoint,
          color: getEndpointColor(code, endpoint),
          accessor: (row: ChartRow) =>
            row.codes[code]?.endpoints?.[endpoint] ?? 0,
        })),
      ),
    [selectedCodes, selectedEndpoints],
  );

  return (
    <LineChart
      width={"100%"}
      height={"95%"}
      data={chartData}
      margin={{ bottom: 80, right: 30, top: 30 }}
      responsive={true}
      onClick={handleChartClick}
    >
      <CartesianGrid
        stroke="rgba(255,255,255,0.2)"
        vertical={false}
        strokeDasharray="5 5"
        horizontal={true}
      />
      <XAxis
        dataKey="period"
        interval="preserveStartEnd"
        angle={-90}
        textAnchor="end"
        dy={46}
        dx={-5}
        tickFormatter={(time) => shortFormatDate(time)}
        tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
      />
      <YAxis
        tickCount={12}
        tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
      />
      <Tooltip content={<CustomTooltip />} trigger={tooltipTrigger} />

      {showTotal && (
        <Line
          type="monotone"
          dataKey="total"
          name="total"
          stroke="var(--orange)"
          strokeWidth={2.5}
          dot={false}
          filter="url(#glow)"
        />
      )}

      {codeLines.map((line) => (
        <Line
          key={line.id}
          type="monotone"
          name={line.name}
          dataKey={line.accessor}
          stroke={line.color}
          strokeWidth={2.5}
          dot={false}
          filter="url(#glow)"
        />
      ))}

      {endpointLines.map((line) => (
        <Line
          key={line.id}
          type="monotone"
          name={line.name}
          dataKey={line.accessor}
          stroke={line.color}
          strokeWidth={1.5}
          strokeDasharray="5 4"
          dot={false}
        />
      ))}

      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </LineChart>
  );
};

export default TotalErrorsLineChart;