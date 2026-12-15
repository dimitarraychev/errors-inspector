import { useReportContext } from "../../context/ReportContext";
import { getEndpointColor } from "../../utils/codeColors";
import "./EndpointsList.css";

interface EndpointsListProps {
  code: string;
}

const EndpointsList = ({ code }: EndpointsListProps) => {
  const { endpointsByCode, selectedEndpoints, toggleEndpoint } =
    useReportContext();

  const endpoints = endpointsByCode[code] ?? [];
  const selected = selectedEndpoints[code] ?? [];

  return (
    <li className="endpoints-group">
      {endpoints.length === 0 ? (
        <p className="endpoints-empty">No endpoints</p>
      ) : (
        <ul>
          {endpoints.map(({ endpoint, total }) => {
            const isOn = selected.includes(endpoint);

            return (
              <li
                key={endpoint}
                className={`endpoint-nav ${isOn ? "active" : ""}`}
                onClick={() => toggleEndpoint(code, endpoint)}
                title={endpoint}
              >
                <span
                className={`color-dot ${isOn ? "on" : ""}`}
                style={
                    isOn
                    ? { backgroundColor: getEndpointColor(code, endpoint) }
                    : undefined
                }
                />
                <span className="endpoint-name">{endpoint}</span>
                <span>{total}</span>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
};

export default EndpointsList;