import { useSearchSettings } from "@/stores/searchStore";
import { formatDateTime } from "@/utils";
import { useMemo } from "react";

/******************************************
 *
 * useSettingsFormattedDateRange
 * - Format date active setting range
 *
 ******************************************/

export function useSettingsFormattedDateRange(opts?: { formatted?: boolean }) {
  const { formatted } = opts || {};
  const settingDateRangeEnabled = useSearchSettings.use.dateRangeEnabled();
  const settingDateRange = useSearchSettings.use.dateRange();

  return useMemo(() => {
    if (
      !settingDateRangeEnabled ||
      !settingDateRange ||
      !settingDateRange[0] ||
      !settingDateRange[1]
    )
      return null;
    const dateArray = [
      settingDateRange[0]?.toString() ?? null,
      settingDateRange[1]?.toString() ?? null,
    ] as [string | null, string | null];
    if (formatted && settingDateRange[0] && settingDateRange[1]) {
      return dateArray
        .map((v) =>
          formatDateTime(v as string, {
            localeStringOptions: {
              year: "numeric",
              day: "numeric",
              month: "numeric",
            },
          }),
        )
        .join(" - ");
    }
    return dateArray;
  }, [formatted, settingDateRange, settingDateRangeEnabled]);
}
