export interface EndpointCounts {
  [endpoint: string]: number;
}

export interface CodeDetail {
  total: number;
  endpoints: EndpointCounts;
}

export interface ReportBucket {
  period: string;
  total: number;
  codes: { [code: string]: CodeDetail };
}

export interface ErrorReportResponse {
  start: string;
  end: string;
  total: number;
  codes: { [code: string]: number };
  reports: ReportBucket[];
}

/** Endpoint total for one code, aggregated over the whole selected range */
export interface EndpointTotal {
  endpoint: string;
  total: number;
}

/** code -> selected endpoints under that code */
export type SelectedEndpoints = Record<string, string[]>;

/** One row in the line chart */
export interface ChartRow {
  period: Date;
  total: number;
  codes: { [code: string]: CodeDetail };
}