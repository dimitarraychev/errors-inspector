import { useReportContext } from "../../context/ReportContext";
import type { ChartRow } from "../../types/ReportTypes";
import { formatDate } from "../../utils/date";
import "./CustomTooltip.css";

const formatSeriesName = (name: unknown) => {
  const str = String(name ?? "");
  return str === "total" ? "Total" : str;
};

const CustomTooltip = ({ active, payload, label }: any) => {
  const { selectedCodes } = useReportContext();

  if (!active || !payload?.length) return null;

  const row = payload[0].payload as ChartRow;
  const codes = row?.codes ?? {};

  const singleCode = selectedCodes.length === 1 ? selectedCodes[0] : null;
  const endpoints = singleCode ? codes[singleCode]?.endpoints : null;

  return (
    <div className="custom-tooltip">
      <p>
        <span className="time-label">Time: </span>
        {formatDate(label)}
      </p>

      {payload.map((p: any, i: number) => (
        <p key={`${p.name}-${i}`} className="payload-value">
          <span
            className="data-key"
            style={p.name !== "total" ? { color: p.stroke } : {}}
          >
            {formatSeriesName(p.name)}:{" "}
          </span>
          {p.value}
        </p>
      ))}

      {endpoints ? (
        <div className="endpoints-wrapper">
          <p className="endpoints-title">Endpoints:</p>
          <div className="endpoints-list">
            {Object.entries(endpoints)
              .sort(([, a], [, b]) => b - a)
              .map(([ep, count]) => (
                <p key={ep}>
                  <span className="endpoint-name">{ep}:</span>
                  <span className="endpoint-count">{count}</span>
                </p>
              ))}
          </div>
        </div>
      ) : (
        selectedCodes.length === 0 &&
        Object.keys(codes).length > 0 && (
          <div className="endpoints-wrapper">
            <p className="endpoints-title">Codes:</p>
            <div className="endpoints-list">
              {Object.entries(codes)
                .sort(([, a], [, b]) => b.total - a.total)
                .map(([code, details]) => (
                  <p key={code}>
                    <span className="endpoint-name">{code}:</span>
                    <span className="endpoint-count">{details.total}</span>
                  </p>
                ))}
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default CustomTooltip;