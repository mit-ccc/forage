import { useEffect, useMemo } from "react";
import type { CheckboxProps, SxProps } from "@mui/material";
import { Checkbox, FormControlLabel, Stack } from "@mui/material";
import type { DatePickerProps } from "@mui/x-date-pickers";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { CustomDateRange, type DateRange } from "@/utils/dateRange";
import { setDateRange, setDateRangeEnabled, useSearchSettings } from "@/stores/searchStore";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import type { PickerValue } from "@mui/x-date-pickers/internals";

/******************************************
 *
 * DateRangeField
 * - Date range input field for filters.
 *
 ******************************************/

export const DateRangeField = function ({
  disabled,
  sx,
}: {
  disabled?: CheckboxProps["disabled"];
  sx?: SxProps;
}) {
  const settingDateRange = useSearchSettings.use.dateRange();
  const settingDateRangeEnabled = useSearchSettings.use.dateRangeEnabled();
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Stack sx={sx} alignItems="flex-start" spacing={1}>
        <FormControlLabel
          color="inherit"
          label="Restrict search date range"
          control={
            <Checkbox
              size="small"
              disabled={disabled}
              checked={settingDateRangeEnabled}
              onChange={(e) => setDateRangeEnabled(e.target.checked)}
              sx={{ mr: 0.5 }}
            />
          }
        />
        {settingDateRangeEnabled && (
          <DateRangePickerFields
            value={settingDateRange}
            enabled={settingDateRangeEnabled}
            onChange={setDateRange}
            disabled={disabled}
          />
        )}
      </Stack>
    </LocalizationProvider>
  );
};

/******************************************
 *
 * DateRangePicker
 *
 ******************************************/

interface DateRangePickerProps {
  value: DateRange | null;
  enabled: boolean;
  onChange: (range: DateRange) => void;
  disabled?: DatePickerProps["disabled"];
}

const DEFAULT_EARLIEST = dayjs("01/01/1970").startOf("day");

/**
 *
 */
const DateRangePickerFields = function ({
  value,
  enabled,
  onChange,
  disabled,
}: DateRangePickerProps) {
  const today = useMemo(() => dayjs().startOf("day"), []);
  const todayDate = useMemo(() => today.toDate(), [today]);
  const currentRange = useMemo(() => new CustomDateRange(value), [value]);
  const normalizedStart = currentRange.start ? dayjs(currentRange.start) : null;
  const normalizedEnd = currentRange.end ? dayjs(currentRange.end) : null;
  const isRangeInvalid =
    enabled && normalizedStart && normalizedEnd
      ? !normalizedStart.isBefore(normalizedEnd, "day")
      : false;

  useEffect(() => {
    if (!enabled) return;
    const nextStart = currentRange.start ?? DEFAULT_EARLIEST.toDate();
    const nextEnd = currentRange.end ?? todayDate;
    const normalized = new CustomDateRange([nextStart, nextEnd]);
    const normalizedTuple = normalized.toTuple();
    const nextRange = new CustomDateRange(normalizedTuple);
    if (!currentRange.matches(nextRange)) {
      onChange(normalizedTuple);
    }
  }, [enabled, currentRange, todayDate, onChange]);

  const handleDateChange = (index: 0 | 1, nextValue: PickerValue) => {
    const dateRange = new CustomDateRange(value);
    if (index === 0) {
      dateRange.setStart(nextValue ? nextValue.toDate() : null);
    } else {
      dateRange.setEnd(nextValue ? nextValue.toDate() : null);
    }
    onChange(dateRange.toTuple());
  };

  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 2, sm: 1 }}>
      <DatePicker
        label="Start date"
        value={normalizedStart}
        disabled={disabled}
        onChange={(pickerValue) => handleDateChange(0, pickerValue)}
        slotProps={{
          textField: {
            size: "small",
            error: isRangeInvalid,
            helperText: isRangeInvalid ? "Start date must be before end date." : undefined,
          },
        }}
        disableFuture
      />
      <DatePicker
        label="End date"
        value={normalizedEnd}
        disabled={disabled}
        onChange={(pickerValue) => handleDateChange(1, pickerValue)}
        slotProps={{
          textField: {
            size: "small",
            error: isRangeInvalid,
          },
        }}
        disableFuture
      />
    </Stack>
  );
};
