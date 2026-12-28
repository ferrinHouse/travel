'use client';

import { useId, useState } from 'react';
import styles from '../trip.module.css';

export default function GroceryItemRow({ item, categoryOptions, canEdit, canToggle, onToggle, onUpdate, onDelete }) {
  const [draft, setDraft] = useState(null); // { name, category } while editing
  const [saving, setSaving] = useState(false);
  const checkboxId = useId();
  const editing = canEdit && draft !== null;

  const cancel = () => setDraft(null);

  const save = async () => {
    const name = draft.name.trim();
    if (saving || !name) return;
    if (name === item.name && draft.category === item.category) {
      cancel();
      return;
    }
    setSaving(true);
    const saved = await onUpdate({ name, category: draft.category });
    setSaving(false);
    if (saved) cancel();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') cancel();
    else if (e.key === 'Enter' && e.target.tagName === 'INPUT') save();
  };

  return (
    <div className={`checklist-item ${styles.checkRow}`}>
      <div className={styles.checkMain}>
        <input
          id={checkboxId}
          type="checkbox"
          className="checkbox-custom"
          checked={item.isBought}
          onChange={onToggle}
          disabled={!canToggle}
          aria-label={editing ? item.name : undefined}
        />
        {editing ? (
          <div className={styles.groceryEdit}>
            <input
              type="text"
              className={`edit-input ${styles.groceryName}`}
              aria-label="Edit item name"
              value={draft.name}
              onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
              onKeyDown={onKeyDown}
              autoFocus
            />
            <select
              className={`edit-input ${styles.grocerySelect}`}
              aria-label="Edit item category"
              value={draft.category}
              onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))}
              onKeyDown={onKeyDown}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <label htmlFor={checkboxId} className={`${styles.checkLabel} ${item.isBought ? 'completed-text' : ''}`}>
            {item.name}
          </label>
        )}
      </div>
      {canEdit && (
        <div className={styles.rowActions}>
          {editing ? (
            <>
              <button type="button" className="btn btn-secondary btn-sm" onClick={save} disabled={saving || !draft.name.trim()}>
                Save
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={cancel}>
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setDraft({ name: item.name, category: item.category })}
                aria-label={`Edit “${item.name}”`}
              >
                ✏️
              </button>
              <button type="button" className="btn-icon" onClick={onDelete} aria-label={`Delete “${item.name}”`}>
                ❌
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
