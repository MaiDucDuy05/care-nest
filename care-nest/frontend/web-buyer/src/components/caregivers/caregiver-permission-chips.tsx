'use client';

import { useState } from 'react';
import { Eye, Bell, Settings2, Pencil, X, Check } from 'lucide-react';

export interface CaregiverPermissions {
  viewHealth: boolean;
  receiveAlerts: boolean;
  manageDevices: boolean;
}

const LABELS: Record<keyof CaregiverPermissions, { icon: typeof Eye; text: string }> = {
  viewHealth: { icon: Eye, text: 'Xem sinh hiệu' },
  receiveAlerts: { icon: Bell, text: 'Nhận SOS' },
  manageDevices: { icon: Settings2, text: 'Quản lý thiết bị' },
};

interface CaregiverPermissionChipsProps {
  permissions: CaregiverPermissions;
  /** When provided, shows an edit affordance that opens an inline checkbox popover. */
  onSave?: (next: CaregiverPermissions) => Promise<void>;
}

export function CaregiverPermissionChips({ permissions, onSave }: CaregiverPermissionChipsProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<CaregiverPermissions>(permissions);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const keys = Object.keys(LABELS) as (keyof CaregiverPermissions)[];

  if (editing) {
    return (
      <div className="flex flex-col gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs">
        {keys.map((key) => {
          const { icon: Icon, text } = LABELS[key];
          return (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={draft[key]}
                onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.checked }))}
              />
              <Icon size={13} className="text-slate-400" />
              <span>{text}</span>
            </label>
          );
        })}
        {error && <span className="text-rose-600">{error}</span>}
        <div className="flex items-center gap-2 mt-1">
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              if (!onSave) return;
              setSaving(true);
              setError(null);
              try {
                await onSave(draft);
                setEditing(false);
              } catch (err: any) {
                setError(err?.message || 'Không thể cập nhật quyền lúc này');
              } finally {
                setSaving(false);
              }
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-600 text-white font-semibold disabled:opacity-60"
          >
            <Check size={12} /> Lưu
          </button>
          <button
            type="button"
            onClick={() => {
              setDraft(permissions);
              setEditing(false);
              setError(null);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-300 text-slate-600"
          >
            <X size={12} /> Hủy
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {keys
        .filter((key) => permissions[key])
        .map((key) => {
          const { icon: Icon, text } = LABELS[key];
          return (
            <span
              key={key}
              className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500"
            >
              <Icon size={11} /> {text}
            </span>
          );
        })}
      {onSave && (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
          title="Sửa quyền"
        >
          <Pencil size={10} /> Sửa
        </button>
      )}
    </div>
  );
}
