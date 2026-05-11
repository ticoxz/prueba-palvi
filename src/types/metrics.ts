export interface MetricDefinition {
  key: string;
  label: string;
  unit: string;
  direction: 'higher_is_better' | 'lower_is_better';
  description: string;
}

export interface DayData {
  date: string;
  metrics: Record<string, number | null>;
}

export interface DatasetMetadata {
  start_date: string;
  end_date: string;
  days: number;
  metrics: MetricDefinition[];
}

export interface Dataset {
  metadata: DatasetMetadata;
  days: DayData[];
}

export interface MetricsData {
  [key: string]: Dataset;
}
