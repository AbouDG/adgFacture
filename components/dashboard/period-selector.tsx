"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { addDaysISO, getTodayISO } from "@/lib/data/mock-store";

export type PeriodMode = "all" | "today" | "week" | "month" | "calendar";

export interface DateRangeValue {
  from: string;
  to: string;
}

interface PeriodSelectorProps {
  invoicesCount: number;
  onChange: (range: DateRangeValue | null, label: string | null) => void;
}

const FULL_MONTHS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

const WEEKDAYS_FR = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

function getWeekRangeISO(todayISO: string): DateRangeValue {
  const date = new Date(`${todayISO}T12:00:00Z`);
  const day = date.getUTCDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const from = addDaysISO(todayISO, diffToMonday);
  const to = addDaysISO(from, 6);
  return { from, to };
}

function getMonthRangeISO(year: number, monthIndex: number): DateRangeValue {
  const monthStr = String(monthIndex + 1).padStart(2, "0");
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return {
    from: `${year}-${monthStr}-01`,
    to: `${year}-${monthStr}-${String(lastDay).padStart(2, "0")}`,
  };
}

function buildCalendarDays(year: number, monthIndex: number) {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const startOffset = (firstDay.getUTCDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  const cells: ({ iso: string; day: number } | null)[] = [];
  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }
  const monthStr = String(monthIndex + 1).padStart(2, "0");
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      iso: `${year}-${monthStr}-${String(day).padStart(2, "0")}`,
      day,
    });
  }
  return cells;
}

export function PeriodSelector({
  invoicesCount,
  onChange,
}: PeriodSelectorProps) {
  const todayISO = useMemo(() => getTodayISO(), []);
  const [todayYearStr, todayMonthStr] = todayISO.split("-");
  const currentYear = Number(todayYearStr);
  const currentMonthIndex = Number(todayMonthStr) - 1;

  const [mode, setMode] = useState<PeriodMode>("all");
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonthIndex);

  const initialWeek = useMemo(() => getWeekRangeISO(todayISO), [todayISO]);
  const [calFrom, setCalFrom] = useState<string>(initialWeek.from);
  const [calTo, setCalTo] = useState<string>(initialWeek.to);
  const [selectingRangeEnd, setSelectingRangeEnd] = useState(false);
  const [hoveredISO, setHoveredISO] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [viewYear, setViewYear] = useState<number>(currentYear);
  const [viewMonth, setViewMonth] = useState<number>(currentMonthIndex);

  const calendarWrapRef = useRef<HTMLDivElement>(null);

  const yearOptions = useMemo(
    () => [currentYear - 1, currentYear, currentYear + 1],
    [currentYear]
  );

  const { activeRange, activeLabel } = useMemo(() => {
    if (mode === "all") {
      return { activeRange: null, activeLabel: null };
    }
    if (mode === "today") {
      return {
        activeRange: { from: todayISO, to: todayISO },
        activeLabel: `Aujourd'hui (${formatDate(todayISO)})`,
      };
    }
    if (mode === "week") {
      const week = getWeekRangeISO(todayISO);
      return {
        activeRange: week,
        activeLabel: `du ${formatDate(week.from)} au ${formatDate(week.to)}`,
      };
    }
    if (mode === "month") {
      const range = getMonthRangeISO(selectedYear, selectedMonth);
      return {
        activeRange: range,
        activeLabel: `${FULL_MONTHS[selectedMonth]} ${selectedYear}`,
      };
    }
    const ordered =
      calFrom <= calTo
        ? { from: calFrom, to: calTo }
        : { from: calTo, to: calFrom };
    const label =
      ordered.from === ordered.to
        ? `le ${formatDate(ordered.from)}`
        : `du ${formatDate(ordered.from)} au ${formatDate(ordered.to)}`;
    return { activeRange: ordered, activeLabel: label };
  }, [mode, todayISO, selectedYear, selectedMonth, calFrom, calTo]);

  useEffect(() => {
    onChange(activeRange, activeLabel);
  }, [activeRange, activeLabel, onChange]);

  useEffect(() => {
    if (!calendarOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        calendarWrapRef.current &&
        !calendarWrapRef.current.contains(event.target as Node)
      ) {
        setCalendarOpen(false);
        setSelectingRangeEnd(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCalendarOpen(false);
        setSelectingRangeEnd(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [calendarOpen]);

  const handleModeChange = (nextMode: PeriodMode) => {
    setMode(nextMode);
    if (nextMode === "calendar") {
      const base = calFrom || todayISO;
      const [y, m] = base.split("-");
      setViewYear(Number(y));
      setViewMonth(Number(m) - 1);
      setSelectingRangeEnd(false);
      setCalendarOpen(true);
    } else {
      setCalendarOpen(false);
      setSelectingRangeEnd(false);
    }
  };

  const handlePrevCalendarMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextCalendarMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (iso: string) => {
    if (!selectingRangeEnd) {
      setCalFrom(iso);
      setCalTo(iso);
      setSelectingRangeEnd(true);
      return;
    }

    if (iso < calFrom) {
      setCalTo(calFrom);
      setCalFrom(iso);
    } else {
      setCalTo(iso);
    }
    setSelectingRangeEnd(false);
  };

  const calendarCells = useMemo(
    () => buildCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const previewRange = useMemo(() => {
    if (selectingRangeEnd && hoveredISO) {
      return hoveredISO < calFrom
        ? { from: hoveredISO, to: calFrom }
        : { from: calFrom, to: hoveredISO };
    }
    return calFrom <= calTo
      ? { from: calFrom, to: calTo }
      : { from: calTo, to: calFrom };
  }, [selectingRangeEnd, hoveredISO, calFrom, calTo]);

  return (
    <section
      aria-label="Sélecteur de période"
      className="animate-fade-in-up relative z-20 rounded-xl border border-[#E7E7E9] bg-[#FAFAFA] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <label
          htmlFor="dashboard-period-select"
          className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#18181B]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-[#E7E7E9] text-[#F2542D]">
            <CalendarDays className="h-3.5 w-3.5" />
          </span>
          Période
        </label>

        {/* Main Period Dropdown */}
        <select
          id="dashboard-period-select"
          value={mode}
          onChange={(e) => handleModeChange(e.target.value as PeriodMode)}
          className="h-9 rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] font-medium text-[#18181B] focus:outline-none focus:border-[#F2542D] transition-colors"
        >
          <option value="all">Toutes les périodes</option>
          <option value="today">Aujourd&apos;hui</option>
          <option value="week">Cette semaine</option>
          <option value="month">Par mois</option>
          <option value="calendar">Calendrier</option>
        </select>

        {/* All 12 Months List + Year */}
        {mode === "month" && (
          <div className="flex items-center gap-2 animate-fade-in-down">
            <select
              id="dashboard-month-select"
              aria-label="Choisir le mois"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="h-9 rounded-lg border border-[#E7E7E9] bg-white px-3 text-[13px] font-medium text-[#18181B] focus:outline-none focus:border-[#F2542D] transition-colors"
            >
              {FULL_MONTHS.map((monthName, index) => (
                <option key={monthName} value={index}>
                  {monthName}
                </option>
              ))}
            </select>

            <select
              id="dashboard-year-select"
              aria-label="Choisir l'année"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="h-9 rounded-lg border border-[#E7E7E9] bg-white px-2.5 text-[13px] font-medium text-[#18181B] tabular-nums focus:outline-none focus:border-[#F2542D] transition-colors"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Visual Calendar Picker Trigger & Popover */}
        {mode === "calendar" && (
          <div ref={calendarWrapRef} className="relative">
            <button
              type="button"
              onClick={() => setCalendarOpen((prev) => !prev)}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium tabular-nums transition-colors",
                calendarOpen
                  ? "border-[#F2542D] bg-[#FFF1EB] text-[#C93B18]"
                  : "border-[#E7E7E9] bg-white text-[#18181B] hover:border-[#D4D4D8]"
              )}
            >
              <CalendarDays className="h-3.5 w-3.5 text-[#F2542D]" />
              {calFrom === calTo
                ? formatDate(calFrom)
                : `${formatDate(calFrom)} → ${formatDate(calTo)}`}
            </button>

            {calendarOpen && (
              <div className="animate-fade-in-down absolute left-0 top-11 z-40 w-[296px] max-w-[calc(100vw-3rem)] rounded-2xl border border-[#E7E7E9] bg-white p-3.5 shadow-xl">
                {/* Calendar Header */}
                <div className="flex items-center justify-between pb-2.5 border-b border-[#F4F4F5]">
                  <button
                    type="button"
                    onClick={handlePrevCalendarMonth}
                    aria-label="Mois précédent"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E7E7E9] bg-white text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#18181B] transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <span className="text-[13.5px] font-semibold text-[#18181B]">
                    {FULL_MONTHS[viewMonth]} {viewYear}
                  </span>

                  <button
                    type="button"
                    onClick={handleNextCalendarMonth}
                    aria-label="Mois suivant"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E7E7E9] bg-white text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#18181B] transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 gap-1 pt-2.5 pb-1 text-center text-[11px] font-semibold text-[#71717A]">
                  {WEEKDAYS_FR.map((day) => (
                    <div key={day}>{day}</div>
                  ))}
                </div>

                {/* Days Grid */}
                <div
                  className="grid grid-cols-7 gap-1"
                  onMouseLeave={() => setHoveredISO(null)}
                >
                  {calendarCells.map((cell, idx) => {
                    if (!cell) {
                      return <div key={`empty-${idx}`} className="h-8" />;
                    }

                    const isStart = cell.iso === previewRange.from;
                    const isEnd = cell.iso === previewRange.to;
                    const inRange =
                      cell.iso >= previewRange.from &&
                      cell.iso <= previewRange.to;
                    const isToday = cell.iso === todayISO;

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        onClick={() => handleDayClick(cell.iso)}
                        onMouseEnter={() =>
                          selectingRangeEnd && setHoveredISO(cell.iso)
                        }
                        className={cn(
                          "h-8 rounded-lg text-[12.5px] tabular-nums transition-colors",
                          isStart || isEnd
                            ? "bg-[#F2542D] text-white font-semibold shadow-sm"
                            : inRange
                              ? "bg-[#FFF1EB] text-[#C93B18] font-medium"
                              : "text-[#18181B] hover:bg-[#F4F4F5]",
                          isToday &&
                            !isStart &&
                            !isEnd &&
                            "ring-1 ring-[#F2542D]/50 font-semibold"
                        )}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>

                {/* Calendar Footer */}
                <div className="mt-3 pt-2.5 border-t border-[#F4F4F5] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#71717A]">
                    {selectingRangeEnd
                      ? "Cliquez une 2e date pour la plage"
                      : "1 clic = jour • 2 clics = plage"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCalFrom(todayISO);
                        setCalTo(todayISO);
                        setSelectingRangeEnd(false);
                        setViewYear(currentYear);
                        setViewMonth(currentMonthIndex);
                      }}
                      className="rounded-md px-2 py-1 text-[11px] font-medium text-[#52525B] hover:bg-[#F4F4F5]"
                    >
                      Auj.
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCalendarOpen(false);
                        setSelectingRangeEnd(false);
                      }}
                      className="rounded-md bg-[#18181B] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-black"
                    >
                      OK
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Filter Summary */}
      <div className="flex flex-wrap items-center gap-2 text-[12px]">
        {activeLabel && (
          <span className="rounded-md bg-white border border-[#E7E7E9] px-2 py-0.5 font-medium text-[#52525B] tabular-nums">
            {activeLabel}
          </span>
        )}
        <span className="text-[#71717A] tabular-nums">
          {invoicesCount} {invoicesCount > 1 ? "factures" : "facture"}
        </span>
        {mode !== "all" && (
          <button
            type="button"
            onClick={() => handleModeChange("all")}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-[#71717A] hover:text-[#F2542D] transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Tout
          </button>
        )}
      </div>
    </section>
  );
}
