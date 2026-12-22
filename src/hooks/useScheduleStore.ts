import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DAYS,
  HOURS,
  MAX_HISTORY,
  MAX_MEMBERS,
  MEMBER_COLORS,
  MIN_MEMBERS,
  STORAGE_KEY,
  cloneMembers,
  createEmptyGrid,
  createStarterMembers,
  sanitizeName,
} from '../constants/schedule';
import { buildDemoSquad } from '../data/demoSquad';
import { computeHeatmap, evaluateWindows, inspectWindow } from '../engine/scheduler';
import { decodeStateFromHash, validateStoredSnapshot } from '../engine/shareCodec';
import type {
  AppSnapshot,
  BrushType,
  DayKey,
  HourSlot,
  MeetingDuration,
  ParsedSlotEntry,
  SelectedWindowRef,
  SlotStatus,
  TeamMember,
  ViewMode,
} from '../types/schedule';

interface InitialHydration {
  snapshot: AppSnapshot;
  openedFromShare: boolean;
}

function getInitialHydration(): InitialHydration {
  if (typeof window !== 'undefined') {
    const shared = decodeStateFromHash(window.location.hash);
    if (shared) {
      return { snapshot: shared, openedFromShare: true };
    }

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = validateStoredSnapshot(JSON.parse(saved));
        if (parsed) {
          return { snapshot: parsed, openedFromShare: false };
        }
      }
    } catch {
      // Ignore malformed localStorage data
    }
  }

  return {
    snapshot: {
      members: createStarterMembers(),
      duration: 1,
      optionalMemberIds: [],
    },
    openedFromShare: false,
  };
}

function cloneSnapshot(snap: AppSnapshot): AppSnapshot {
  return {
    members: cloneMembers(snap.members),
    duration: snap.duration,
    optionalMemberIds: [...snap.optionalMemberIds],
  };
}

export function useScheduleStore() {
  const initialRef = useRef<InitialHydration | null>(null);
  if (!initialRef.current) {
    initialRef.current = getInitialHydration();
  }

  const [snapshot, setSnapshot] = useState<AppSnapshot>(initialRef.current.snapshot);
  const [past, setPast] = useState<AppSnapshot[]>([]);
  const [future, setFuture] = useState<AppSnapshot[]>([]);
  const [activeMemberId, setActiveMemberId] = useState<string>(
    initialRef.current.snapshot.members[0].id
  );
  const [brush, setBrush] = useState<BrushType>('lecture');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [selectedWindow, setSelectedWindow] = useState<SelectedWindowRef>({
    day: 'Wed',
    startHour: 10,
  });

  const paintStartSnapshotRef = useRef<AppSnapshot | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota issues
    }
  }, [snapshot]);

  const commitChange = useCallback((updater: (prev: AppSnapshot) => AppSnapshot) => {
    setSnapshot((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cloneSnapshot(prev)]);
      setFuture([]);
      return next;
    });
  }, []);

  const beginPaintStroke = useCallback(() => {
    if (!paintStartSnapshotRef.current) {
      paintStartSnapshotRef.current = cloneSnapshot(snapshot);
    }
  }, [snapshot]);

  const paintCell = useCallback(
    (memberId: string, day: DayKey, hour: HourSlot, status: SlotStatus) => {
      setSnapshot((prev) => {
        const target = prev.members.find((m) => m.id === memberId);
        if (!target || target.grid[day][hour] === status) return prev;
        return {
          ...prev,
          members: prev.members.map((m) =>
            m.id === memberId
              ? {
                  ...m,
                  grid: {
                    ...m.grid,
                    [day]: { ...m.grid[day], [hour]: status },
                  },
                }
              : m
          ),
        };
      });
    },
    []
  );

  const endPaintStroke = useCallback(() => {
    const startSnap = paintStartSnapshotRef.current;
    paintStartSnapshotRef.current = null;
    if (!startSnap) return;
    setSnapshot((current) => {
      if (JSON.stringify(startSnap.members) !== JSON.stringify(current.members)) {
        setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), startSnap]);
        setFuture([]);
      }
      return current;
    });
  }, []);

  const setDuration = useCallback(
    (duration: MeetingDuration) => {
      commitChange((prev) => (prev.duration === duration ? prev : { ...prev, duration }));
      setSelectedWindow((w) => ({
        ...w,
        startHour: Math.min(w.startHour, 19 - duration) as HourSlot,
      }));
    },
    [commitChange]
  );

  const addMember = useCallback(() => {
    commitChange((prev) => {
      if (prev.members.length >= MAX_MEMBERS) return prev;
      const usedColors = new Set(prev.members.map((m) => m.color));
      const color =
        MEMBER_COLORS.find((c) => !usedColors.has(c)) ??
        MEMBER_COLORS[prev.members.length % MEMBER_COLORS.length];
      const newMember: TeamMember = {
        id: `member-${Date.now()}-${prev.members.length}`,
        name: `Member ${prev.members.length + 1}`,
        color,
        grid: createEmptyGrid(),
      };
      setActiveMemberId(newMember.id);
      return { ...prev, members: [...prev.members, newMember] };
    });
  }, [commitChange]);

  const removeMember = useCallback(
    (memberId: string) => {
      commitChange((prev) => {
        if (prev.members.length <= MIN_MEMBERS) return prev;
        const remaining = prev.members.filter((m) => m.id !== memberId);
        const remainingOpt = prev.optionalMemberIds.filter((id) => id !== memberId);
        const safeOpt = remainingOpt.length >= remaining.length ? [] : remainingOpt;
        if (activeMemberId === memberId) {
          setActiveMemberId(remaining[0].id);
        }
        return { ...prev, members: remaining, optionalMemberIds: safeOpt };
      });
    },
    [activeMemberId, commitChange]
  );

  const renameMember = useCallback(
    (memberId: string, rawName: string) => {
      commitChange((prev) => ({
        ...prev,
        members: prev.members.map((m, idx) =>
          m.id === memberId ? { ...m, name: sanitizeName(rawName, `Member ${idx + 1}`) } : m
        ),
      }));
    },
    [commitChange]
  );

  const toggleOptionalMember = useCallback(
    (memberId: string) => {
      commitChange((prev) => {
        const exists = prev.optionalMemberIds.includes(memberId);
        if (exists) {
          return {
            ...prev,
            optionalMemberIds: prev.optionalMemberIds.filter((id) => id !== memberId),
          };
        }
        // Always keep at least 1 required member
        if (prev.optionalMemberIds.length + 1 >= prev.members.length) {
          return prev;
        }
        return {
          ...prev,
          optionalMemberIds: [...prev.optionalMemberIds, memberId],
        };
      });
    },
    [commitChange]
  );

  const copyDayToOtherDays = useCallback(
    (memberId: string, sourceDay: DayKey, targetDays: DayKey[]) => {
      if (targetDays.length === 0) return;
      commitChange((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const nextGrid = { ...m.grid };
          for (const target of targetDays) {
            if (target !== sourceDay) {
              nextGrid[target] = { ...m.grid[sourceDay] };
            }
          }
          return { ...m, grid: nextGrid };
        }),
      }));
    },
    [commitChange]
  );

  const clearMemberGrid = useCallback(
    (memberId: string) => {
      commitChange((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId ? { ...m, grid: createEmptyGrid() } : m
        ),
      }));
    },
    [commitChange]
  );

  const applyImportedSlots = useCallback(
    (memberId: string, slots: ParsedSlotEntry[], mode: 'merge' | 'replace') => {
      commitChange((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const baseGrid =
            mode === 'replace'
              ? createEmptyGrid()
              : DAYS.reduce(
                  (acc, day) => {
                    acc[day] = { ...m.grid[day] };
                    return acc;
                  },
                  {} as TeamMember['grid']
                );
          for (const entry of slots) {
            for (let h = entry.startHour; h < entry.endHour; h += 1) {
              if (HOURS.includes(h as HourSlot)) {
                baseGrid[entry.day][h as HourSlot] = entry.type;
              }
            }
          }
          return { ...m, grid: baseGrid };
        }),
      }));
    },
    [commitChange]
  );

  const loadDemoSquad = useCallback(() => {
    const demoMembers = buildDemoSquad();
    commitChange(() => ({
      members: demoMembers,
      duration: 1,
      optionalMemberIds: [],
    }));
    setActiveMemberId(demoMembers[0].id);
    setSelectedWindow({ day: 'Wed', startHour: 10 });
  }, [commitChange]);

  const undo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setFuture((f) => [cloneSnapshot(snapshot), ...f.slice(0, MAX_HISTORY - 1)]);
      setSnapshot(previous);
      if (!previous.members.some((m) => m.id === activeMemberId)) {
        setActiveMemberId(previous.members[0].id);
      }
      return prevPast.slice(0, -1);
    });
  }, [activeMemberId, snapshot]);

  const redo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cloneSnapshot(snapshot)]);
      setSnapshot(next);
      if (!next.members.some((m) => m.id === activeMemberId)) {
        setActiveMemberId(next.members[0].id);
      }
      return prevFuture.slice(1);
    });
  }, [activeMemberId, snapshot]);

  const heatmap = useMemo(
    () => computeHeatmap(snapshot.members, snapshot.optionalMemberIds),
    [snapshot.members, snapshot.optionalMemberIds]
  );

  const { rankedSlots, almostFreeSlots } = useMemo(
    () => evaluateWindows(snapshot.members, snapshot.duration, snapshot.optionalMemberIds),
    [snapshot.members, snapshot.duration, snapshot.optionalMemberIds]
  );

  const clashDetail = useMemo(
    () =>
      inspectWindow(
        snapshot.members,
        snapshot.optionalMemberIds,
        selectedWindow.day,
        selectedWindow.startHour,
        snapshot.duration
      ),
    [
      snapshot.members,
      snapshot.optionalMemberIds,
      selectedWindow.day,
      selectedWindow.startHour,
      snapshot.duration,
    ]
  );

  const activeMember = useMemo(
    () => snapshot.members.find((m) => m.id === activeMemberId) ?? snapshot.members[0],
    [activeMemberId, snapshot.members]
  );

  return {
    snapshot,
    members: snapshot.members,
    duration: snapshot.duration,
    optionalMemberIds: snapshot.optionalMemberIds,
    activeMember,
    activeMemberId: activeMember.id,
    setActiveMemberId,
    brush,
    setBrush,
    viewMode,
    setViewMode,
    selectedWindow,
    setSelectedWindow,
    heatmap,
    rankedSlots,
    almostFreeSlots,
    clashDetail,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    initialOpenedFromShare: initialRef.current.openedFromShare,
    beginPaintStroke,
    paintCell,
    endPaintStroke,
    setDuration,
    addMember,
    removeMember,
    renameMember,
    toggleOptionalMember,
    copyDayToOtherDays,
    clearMemberGrid,
    applyImportedSlots,
    loadDemoSquad,
    undo,
    redo,
  };
}
