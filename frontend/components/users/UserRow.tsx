'use client';

import { useState, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import type { Profile, Team, UserType } from '@/types/api';
import type { UserDTO, UpdateUserPayload } from '@/lib/api/users';

const PROFILES: Profile[]   = ['Admin', 'Leadership', 'Frontline'];
const TEAMS:    Team[]      = ['Pre-Sales', 'Post-Sales'];
const TYPES:    UserType[]  = ['Tech', 'Business'];

interface UserRowProps {
  user:      UserDTO;
  onUpdate:  (payload: UpdateUserPayload) => void;
  isPending: boolean;
}

function MultiSelectCell<T extends string>({
  values,
  options,
  onClose,
  saving,
}: {
  values:   T[];
  options:  T[];
  onClose:  (next: T[]) => void;
  saving:   boolean;
}) {
  const [open, setOpen]         = useState(false);
  const [selected, setSelected] = useState<T[]>(values ?? []);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const ref                     = useRef<HTMLDivElement>(null);
  const buttonRef               = useRef<HTMLButtonElement>(null);

  function toggle(item: T) {
    setSelected(prev =>
      prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item],
    );
  }

  function handleBlur(e: React.FocusEvent<HTMLDivElement>) {
    if (!ref.current?.contains(e.relatedTarget as Node)) {
      setOpen(false);
      onClose(selected);
    }
  }

  function handleOpen() {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: 'fixed',
        top: rect.bottom + 4,
        left: rect.left,
        minWidth: rect.width,
        zIndex: 9999,
      });
    }
    setOpen(o => !o);
  }

  return (
    <div ref={ref} className="relative" onBlur={handleBlur} tabIndex={-1}>
      <button
        ref={buttonRef}
        type="button"
        className="flex flex-wrap gap-1 min-w-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        onClick={handleOpen}
      >
        {saving && <Loader2 className="h-3 w-3 animate-spin" />}
        {selected.length === 0
          ? <span className="text-muted-foreground">Not assigned</span>
          : selected.map(v => <Badge key={v} variant="secondary">{v}</Badge>)
        }
      </button>

      {open && (
        <div
          style={dropdownStyle}
          className="rounded-md border bg-[var(--color-bg-card)] p-1 shadow-md"
        >
          {options.map(opt => (
            <label
              key={opt}
              className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground"
            >
              <input
                type="checkbox"
                checked={selected.includes(opt)}
                onChange={() => toggle(opt)}
                className="h-3.5 w-3.5"
              />
              {opt}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export function UserRow({ user, onUpdate, isPending }: UserRowProps) {
  return (
    <tr className="border-b border-[var(--color-border)]">
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          <img
            src={user.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=28`}
            alt={user.name}
            width={28}
            height={28}
            className="rounded-full"
            referrerPolicy="no-referrer"
          />
          <span className="text-sm" style={{ color: 'var(--color-text-primary)' }}>
            {user.name}
          </span>
        </div>
      </td>

      <td className="py-3 px-4 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        {user.email}
      </td>

      <td className="py-3 px-4">
        <Select
          value={user.profile}
          onValueChange={(val) => onUpdate({ profile: val as Profile })}
          disabled={isPending}
        >
          <SelectTrigger className="w-[130px] h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PROFILES.map(p => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </td>

      <td className="py-3 px-4">
        <MultiSelectCell<Team>
          values={user.team}
          options={TEAMS}
          saving={isPending}
          onClose={(next) => onUpdate({ team: next })}
        />
      </td>

      <td className="py-3 px-4">
        <MultiSelectCell<UserType>
          values={user.type}
          options={TYPES}
          saving={isPending}
          onClose={(next) => onUpdate({ type: next })}
        />
      </td>
    </tr>
  );
}
