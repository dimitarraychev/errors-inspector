import {
  createContext,
  useState,
  useEffect,
  useContext,
  useMemo,
  useCallback,
  type ReactNode,
} from "react";
import type {
  EndpointTotal,
  ErrorReportResponse,
  SelectedEndpoints,
} from "../types/ReportTypes";
import { getDefaultRange, parsePeriodToHours } from "../utils/date";
// import { reportsExample } from "./reportsExample";

interface ReportContextType {
  data: ErrorReportResponse;
  loading: boolean;
  error: string | null;
  selectedCodes: string[];
  setSelectedCodes: React.Dispatch<React.SetStateAction<string[]>>;
  selectedEndpoints: SelectedEndpoints;
  toggleEndpoint: (code: string, endpoint: string) => void;
  endpointsByCode: Record<string, EndpointTotal[]>;
  timePeriodStart: string;
  setTimePeriodStart: React.Dispatch<React.SetStateAction<string>>;
  timePeriodEnd: string;
  setTimePeriodEnd: React.Dispatch<React.SetStateAction<string>>;
    showTotal: boolean;
}

interface ReportContextProviderProps {
  children: ReactNode;
}

const EMPTY_REPORT: ErrorReportResponse = {
  start: "",
  end: "",
  total: 0,
  codes: {},
  reports: [],
};

const ReportContext = createContext<ReportContextType | undefined>(undefined);

const ReportContextProvider = ({ children }: ReportContextProviderProps) => {
  const [data, setData] = useState<ErrorReportResponse>(EMPTY_REPORT);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [selectedEndpoints, setSelectedEndpoints] = useState<SelectedEndpoints>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const defaultRange = getDefaultRange("6h");

  const [timePeriodStart, setTimePeriodStart] = useState(defaultRange.start);
  const [timePeriodEnd, setTimePeriodEnd] = useState(defaultRange.end);

  const BASE_URL = "/report-api/error-report";

  const getReport = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();

      if (timePeriodStart) params.append("start", timePeriodStart);
      if (timePeriodEnd) params.append("end", timePeriodEnd);

      if (!timePeriodEnd && timePeriodStart.includes("h")) {
        const hours = parsePeriodToHours(timePeriodStart);
        const startDate = new Date(Date.now() - hours * 60 * 60 * 1000);
        params.set("start", startDate.toISOString());
      }

      const res = await fetch(`${BASE_URL}?${params.toString()}`);

      if (!res.ok) {
        throw new Error(`Failed to fetch reports: ${res.status}`);
      }

      const data = await res.json();
      setData(data);
    } catch (error: any) {
      setError(error.message || "Failed to load report");
      setData(EMPTY_REPORT);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // return setData(reportsExample as unknown as ErrorReportResponse);
    getReport();

    const interval = setInterval(getReport, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [timePeriodStart, timePeriodEnd]);

  // Endpoints only exist when exactly one code is selected (and it's theirs).
  // Deselecting the code, clicking "All Codes", or selecting a second code
  // clears the endpoint selection.
  useEffect(() => {
    setSelectedEndpoints((prev) => {
      const codesWithEndpoints = Object.keys(prev);
      if (codesWithEndpoints.length === 0) return prev;

      const valid =
        selectedCodes.length === 1 &&
        codesWithEndpoints.length === 1 &&
        codesWithEndpoints[0] === selectedCodes[0];

      return valid ? prev : {};
    });
  }, [selectedCodes]);

  // "All Codes" (total line) is on unless the user drilled into endpoints
  const showTotal = Object.keys(selectedEndpoints).length === 0;

  // Endpoint totals per code across the whole range, sorted desc
  const endpointsByCode = useMemo(() => {
    const acc: Record<string, Record<string, number>> = {};

    for (const report of data.reports) {
      for (const [code, details] of Object.entries(report.codes ?? {})) {
        const bucket = (acc[code] ??= {});
        for (const [endpoint, count] of Object.entries(details.endpoints ?? {})) {
          bucket[endpoint] = (bucket[endpoint] ?? 0) + count;
        }
      }
    }

    const result: Record<string, EndpointTotal[]> = {};
    for (const [code, endpoints] of Object.entries(acc)) {
      result[code] = Object.entries(endpoints)
        .map(([endpoint, total]) => ({ endpoint, total }))
        .sort((a, b) => b.total - a.total);
    }
    return result;
  }, [data]);

  // Selecting an endpoint narrows the view to that single code:
  // other codes and other codes' endpoints are deselected.
  const toggleEndpoint = useCallback(
    (code: string, endpoint: string) => {
      if (!selectedCodes.includes(code)) return;

      const current = selectedEndpoints[code] ?? [];
      const isAdding = !current.includes(endpoint);
      const nextList = isAdding
        ? [...current, endpoint]
        : current.filter((e) => e !== endpoint);

      if (isAdding && (selectedCodes.length !== 1 || selectedCodes[0] !== code)) {
        setSelectedCodes([code]);
      }

      setSelectedEndpoints(nextList.length ? { [code]: nextList } : {});
    },
    [selectedCodes, selectedEndpoints],
  );

  const contextValue: ReportContextType = {
    data,
    loading,
    error,
    selectedCodes,
    setSelectedCodes,
    selectedEndpoints,
    toggleEndpoint,
    endpointsByCode,
    timePeriodStart,
    setTimePeriodStart,
    timePeriodEnd,
    setTimePeriodEnd,
    showTotal,
  };

  return (
    <ReportContext.Provider value={contextValue}>
      {children}
    </ReportContext.Provider>
  );
};

export default ReportContextProvider;

export const useReportContext = () => {
  const context = useContext(ReportContext);

  if (!context) {
    throw new Error(
      "ReportContext must be used within a ReportContextProvider",
    );
  }

  return context;
};