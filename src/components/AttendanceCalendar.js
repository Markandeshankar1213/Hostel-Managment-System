import React, { useMemo, useState } from 'react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const toISTDateKey = (value) => {
  const dt = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dt.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dt);
};

export const formatISTTime = (value) => {
  const dt = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dt.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(dt);
};

export const AttendanceCalendar = ({ records = [] }) => {
  const todayKey = useMemo(() => toISTDateKey(new Date()), []);
  const [todayYear, todayMonth] = todayKey.split('-').map(Number);

  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth - 1); // 0-indexed
  const [selectedKey, setSelectedKey] = useState(todayKey);

  // Build map: 'YYYY-MM-DD' -> record (Present takes priority if duplicates exist)
  const recordMap = useMemo(() => {
    const map = new Map();
    records.forEach((rec) => {
      const key = toISTDateKey(rec.date);
      if (!key) return;
      const existing = map.get(key);
      if (!existing || (existing.status !== 'Present' && rec.status === 'Present')) {
        map.set(key, rec);
      }
    });
    return map;
  }, [records]);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  // Monthly stats for currently viewed month
  const { presentCount, absentCount, percentage } = useMemo(() => {
    let present = 0;
    let absent = 0;
    recordMap.forEach((rec, key) => {
      if (key.startsWith(monthPrefix)) {
        if (rec.status === 'Present') present += 1;
        else absent += 1;
      }
    });
    const total = present + absent;
    return {
      presentCount: present,
      absentCount: absent,
      percentage: total > 0 ? Math.round((present / total) * 100) : 0,
    };
  }, [recordMap, monthPrefix]);

  // Calendar grid cells (leading blanks + days of month)
  const cells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list = [];
    for (let i = 0; i < firstDayOfWeek; i += 1) {
      list.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = `${monthPrefix}-${String(day).padStart(2, '0')}`;
      list.push({ day, key, record: recordMap.get(key) || null });
    }
    return list;
  }, [viewYear, viewMonth, monthPrefix, recordMap]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(todayYear);
    setViewMonth(todayMonth - 1);
    setSelectedKey(todayKey);
  };

  const selectedRecord = recordMap.get(selectedKey) || null;
  const selectedLabel = useMemo(() => {
    if (!selectedKey) return '';
    const [y, m, d] = selectedKey.split('-').map(Number);
    return `${d} ${MONTH_NAMES[m - 1]} ${y}`;
  }, [selectedKey]);

  return (
    <div className="att-cal-wrapper">
      {/* Monthly Summary Strip */}
      <div className="att-cal-stats">
        <div className="att-cal-stat stat-present">
          <span className="att-cal-stat-val">{presentCount}</span>
          <span className="att-cal-stat-lbl">Present</span>
        </div>
        <div className="att-cal-stat stat-absent">
          <span className="att-cal-stat-val">{absentCount}</span>
          <span className="att-cal-stat-lbl">Absent</span>
        </div>
        <div className="att-cal-stat stat-pct">
          <span className="att-cal-stat-val">{percentage}%</span>
          <span className="att-cal-stat-lbl">Rate</span>
        </div>
      </div>

      {/* Calendar Header */}
      <div className="att-cal-header">
        <button type="button" className="att-cal-nav" onClick={goPrevMonth} aria-label="Previous month">
          ‹
        </button>
        <div className="att-cal-title-group">
          <span className="att-cal-month">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          {(viewYear !== todayYear || viewMonth !== todayMonth - 1) && (
            <button type="button" className="att-cal-today-btn" onClick={goToday}>
              Today
            </button>
          )}
        </div>
        <button type="button" className="att-cal-nav" onClick={goNextMonth} aria-label="Next month">
          ›
        </button>
      </div>

      {/* Weekday Labels */}
      <div className="att-cal-weekdays">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="att-cal-weekday">
            {wd}
          </div>
        ))}
      </div>

      {/* Date Grid */}
      <div className="att-cal-grid">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="att-cal-day empty" />;
          }
          const isToday = cell.key === todayKey;
          const isSelected = cell.key === selectedKey;
          const statusClass = cell.record
            ? cell.record.status === 'Present'
              ? 'is-present'
              : 'is-absent'
            : '';

          return (
            <button
              key={cell.key}
              type="button"
              className={`att-cal-day ${statusClass} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}
              onClick={() => setSelectedKey(cell.key)}
              title={
                cell.record
                  ? `${cell.key}: ${cell.record.status} at ${formatISTTime(cell.record.date)}`
                  : cell.key
              }
            >
              <span>{cell.day}</span>
              {cell.record && <i className="att-cal-dot" />}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="att-cal-legend">
        <span>
          <i className="att-legend-dot dot-present" /> Present
        </span>
        <span>
          <i className="att-legend-dot dot-absent" /> Absent
        </span>
        <span>
          <i className="att-legend-dot dot-today" /> Today
        </span>
      </div>

      {/* Selected Date Details */}
      <div className="att-cal-detail">
        <div className="att-cal-detail-date">{selectedLabel}</div>
        {selectedRecord ? (
          <div className={`att-cal-detail-badge ${selectedRecord.status === 'Present' ? 'badge-present' : 'badge-absent'}`}>
            {selectedRecord.status} · {formatISTTime(selectedRecord.date)}
          </div>
        ) : (
          <div className="att-cal-detail-empty">No attendance record</div>
        )}
      </div>
    </div>
  );
};
