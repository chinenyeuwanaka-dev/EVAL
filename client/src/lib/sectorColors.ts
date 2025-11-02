export type Sector = "health" | "food_security" | "agriculture" | "education";

export const sectorConfig: Record<Sector, { label: string; color: string; bgColor: string; borderColor: string }> = {
  health: {
    label: "Health",
    color: "text-red-700 dark:text-red-400",
    bgColor: "bg-red-50 dark:bg-red-950",
    borderColor: "border-red-200 dark:border-red-800",
  },
  food_security: {
    label: "Food Security",
    color: "text-orange-700 dark:text-orange-400",
    bgColor: "bg-orange-50 dark:bg-orange-950",
    borderColor: "border-orange-200 dark:border-orange-800",
  },
  agriculture: {
    label: "Agriculture",
    color: "text-green-700 dark:text-green-400",
    bgColor: "bg-green-50 dark:bg-green-950",
    borderColor: "border-green-200 dark:border-green-800",
  },
  education: {
    label: "Education",
    color: "text-blue-700 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-950",
    borderColor: "border-blue-200 dark:border-blue-800",
  },
};

export function getSectorConfig(sector: string) {
  return sectorConfig[sector as Sector] || sectorConfig.health;
}

export function getSectorBadgeClasses(sector: string) {
  const config = getSectorConfig(sector);
  return `${config.color} ${config.bgColor} ${config.borderColor}`;
}
