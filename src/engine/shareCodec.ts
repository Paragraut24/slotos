import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import {
  DAYS,
  HOURS,
  MAX_MEMBERS,
  MAX_SHARE_HASH_LENGTH,
  MEMBER_COLORS,
  MIN_MEMBERS,
  createEmptyGrid,
  isValidHexColor,
  sanitizeName,
} from '../constants/schedule';
import type {
  AppSnapshot,
  MeetingDuration,
  MemberGrid,
  SharePayload,
  SlotStatus,
  TeamMember,
} from '../types/schedule';

const STATUS_TO_CHAR: Record<SlotStatus, string> = {
  free: '0',
  lecture: '1',
  lab: '2',
};

const CHAR_TO_STATUS: Record<string, SlotStatus> = {
  '0': 'free',
  '1': 'lecture',
  '2': 'lab',
};

function encodeGrid(grid: MemberGrid): string {
  let out = '';
  for (const day of DAYS) {
    for (const hour of HOURS) {
      out += STATUS_TO_CHAR[grid[day][hour]];
    }
  }
  return out;
}

function decodeGrid(encoded: string): MemberGrid | null {
  if (!/^[012]{66}$/.test(encoded)) return null;
  const grid = createEmptyGrid();
  let idx = 0;
  for (const day of DAYS) {
    for (const hour of HOURS) {
      grid[day][hour] = CHAR_TO_STATUS[encoded[idx]] ?? 'free';
      idx += 1;
    }
  }
  return grid;
}

export function encodeStateToHash(snapshot: AppSnapshot): string {
  const optSet = new Set(snapshot.optionalMemberIds);
  const optIndices: number[] = [];

  const members = snapshot.members.slice(0, MAX_MEMBERS).map((member, index) => {
    if (optSet.has(member.id)) optIndices.push(index);
    return {
      n: sanitizeName(member.name, `Member ${index + 1}`),
      c: isValidHexColor(member.color) ? member.color : MEMBER_COLORS[index % MEMBER_COLORS.length],
      g: encodeGrid(member.grid),
    };
  });

  const payload: SharePayload = {
    v: 1,
    d: snapshot.duration,
    opt: optIndices,
    m: members,
  };

  const compressed = compressToEncodedURIComponent(JSON.stringify(payload));
  return `#s=${compressed}`;
}

export function decodeStateFromHash(hash: string): AppSnapshot | null {
  if (!hash || hash.length > MAX_SHARE_HASH_LENGTH) return null;
  const raw = hash.startsWith('#s=')
    ? hash.slice(3)
    : hash.startsWith('s=')
      ? hash.slice(2)
      : '';
  if (!raw) return null;

  try {
    const json = decompressFromEncodedURIComponent(raw);
    if (!json) return null;
    const parsed = JSON.parse(json) as Partial<SharePayload>;

    if (parsed.v !== 1) return null;
    if (parsed.d !== 1 && parsed.d !== 2 && parsed.d !== 3) return null;
    if (!Array.isArray(parsed.m) || parsed.m.length < MIN_MEMBERS || parsed.m.length > MAX_MEMBERS) {
      return null;
    }

    const members: TeamMember[] = [];
    for (let i = 0; i < parsed.m.length; i += 1) {
      const item = parsed.m[i];
      if (!item || typeof item.g !== 'string' || typeof item.n !== 'string') return null;
      const grid = decodeGrid(item.g);
      if (!grid) return null;
      const color =
        typeof item.c === 'string' && isValidHexColor(item.c)
          ? item.c
          : MEMBER_COLORS[i % MEMBER_COLORS.length];

      members.push({
        id: `shared-${i + 1}`,
        name: sanitizeName(item.n, `Member ${i + 1}`),
        color,
        grid,
      });
    }

    const optionalMemberIds: string[] = [];
    if (Array.isArray(parsed.opt)) {
      for (const idx of parsed.opt) {
        if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 && idx < members.length) {
          optionalMemberIds.push(members[idx].id);
        }
      }
    }

    // Prevent all members from being marked optional
    const safeOptionalIds =
      optionalMemberIds.length >= members.length ? [] : optionalMemberIds;

    return {
      members,
      duration: parsed.d as MeetingDuration,
      optionalMemberIds: safeOptionalIds,
    };
  } catch {
    return null;
  }
}

export function validateStoredSnapshot(raw: unknown): AppSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<AppSnapshot>;
  if (candidate.duration !== 1 && candidate.duration !== 2 && candidate.duration !== 3) {
    return null;
  }
  if (
    !Array.isArray(candidate.members) ||
    candidate.members.length < MIN_MEMBERS ||
    candidate.members.length > MAX_MEMBERS
  ) {
    return null;
  }

  const members: TeamMember[] = [];
  const validIds = new Set<string>();

  for (let i = 0; i < candidate.members.length; i += 1) {
    const m = candidate.members[i] as Partial<TeamMember>;
    if (!m || typeof m.id !== 'string' || typeof m.name !== 'string' || !m.grid) return null;

    const grid = createEmptyGrid();
    for (const day of DAYS) {
      const dayRow = m.grid[day];
      if (!dayRow || typeof dayRow !== 'object') return null;
      for (const hour of HOURS) {
        const cell = dayRow[hour];
        if (cell !== 'free' && cell !== 'lecture' && cell !== 'lab') return null;
        grid[day][hour] = cell;
      }
    }

    const safeId = m.id.slice(0, 48);
    validIds.add(safeId);
    members.push({
      id: safeId,
      name: sanitizeName(m.name, `Member ${i + 1}`),
      color:
        typeof m.color === 'string' && isValidHexColor(m.color)
          ? m.color
          : MEMBER_COLORS[i % MEMBER_COLORS.length],
      grid,
    });
  }

  const optionalMemberIds = Array.isArray(candidate.optionalMemberIds)
    ? candidate.optionalMemberIds.filter((id): id is string => typeof id === 'string' && validIds.has(id))
    : [];

  return {
    members,
    duration: candidate.duration,
    optionalMemberIds:
      optionalMemberIds.length >= members.length ? [] : [...new Set(optionalMemberIds)],
  };
}
