// Unified color palette for all dashboards

export const statusColors = {
  open: "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100",
  responded: "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-900 dark:text-yellow-100",
  resolved: "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-900 dark:text-green-100",
  closed: "bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100",
  active: "bg-green-50 dark:bg-green-900/20",
  inactive: "bg-gray-50 dark:bg-gray-900/20",
};

export const riskColors = {
  low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

export const sentimentColors = {
  positive: { bg: "bg-green-50 dark:bg-green-900/20", text: "text-green-700", badge: "bg-green-600" },
  neutral: { bg: "bg-gray-50 dark:bg-gray-900/20", text: "text-gray-700", badge: "bg-gray-600" },
  negative: { bg: "bg-red-50 dark:bg-red-900/20", text: "text-red-700", badge: "bg-red-600" },
};

export const kpiCardColors = {
  primary: "bg-blue-50 dark:bg-blue-900/20",
  success: "bg-green-50 dark:bg-green-900/20",
  warning: "bg-yellow-50 dark:bg-yellow-900/20",
  danger: "bg-red-50 dark:bg-red-900/20",
  neutral: "bg-gray-50 dark:bg-gray-900/20",
};

export const chartColors = {
  positive: "#10b981",
  neutral: "#6b7280",
  negative: "#ef4444",
  primary: "#3b82f6",
  warning: "#f59e0b",
  success: "#10b981",
};

export const sectorColorMap: Record<string, string> = {
  health: "bg-red-50 dark:bg-red-900/20",
  water: "bg-blue-50 dark:bg-blue-900/20",
  education: "bg-purple-50 dark:bg-purple-900/20",
  agriculture: "bg-green-50 dark:bg-green-900/20",
  food_security: "bg-orange-50 dark:bg-orange-900/20",
};

export function getStatusColor(status: string): string {
  return (statusColors as any)[status] || statusColors.open;
}

export function getRiskColor(level: string): string {
  return (riskColors as any)[level] || riskColors.low;
}

export function getSentimentColor(sentiment: string) {
  return (sentimentColors as any)[sentiment] || sentimentColors.neutral;
}

export function getKpiColor(type: string): string {
  return (kpiCardColors as any)[type] || kpiCardColors.neutral;
}
