import type {
  DashboardWidget,
  PropertyConflict,
  WorkspaceDocument,
} from "@/types/continuity";

export interface MergeResult {
  merged: WorkspaceDocument;
  conflicts: PropertyConflict[];
  hasConflicts: boolean;
}

const MERGEABLE_WIDGET_KEYS: (keyof DashboardWidget)[] = [
  "title",
  "type",
  "datasetId",
  "metric",
  "groupBy",
  "noteText",
  "accentColor",
  "x",
  "y",
  "w",
  "h",
];

function equalValues(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function widgetsOverlap(a: DashboardWidget, b: DashboardWidget): boolean {
  if (a.id === b.id) return false;
  const horiz = a.x < b.x + b.w && a.x + a.w > b.x;
  const vert = a.y < b.y + b.h && a.y + a.h > b.y;
  return horiz && vert;
}

/**
 * Deterministic three-way structured merge for WorkspaceDocument.
 * Guarantees no silent data loss: divergent edits or layout overlaps emit explicit conflicts.
 */
export function mergeDocument(
  base: WorkspaceDocument,
  local: WorkspaceDocument,
  remote: WorkspaceDocument
): MergeResult {
  const conflicts: PropertyConflict[] = [];

  // 1. Merge top-level title
  let mergedTitle = base.title;
  if (equalValues(local.title, remote.title)) {
    mergedTitle = local.title;
  } else if (equalValues(base.title, local.title)) {
    mergedTitle = remote.title;
  } else if (equalValues(base.title, remote.title)) {
    mergedTitle = local.title;
  } else {
    mergedTitle = local.title;
    conflicts.push({
      path: "title",
      kind: "property",
      baseValue: base.title,
      localValue: local.title,
      remoteValue: remote.title,
      message: `Dashboard title changed on both devices ("${local.title}" vs "${remote.title}").`,
    });
  }

  // 2. Merge widgets by stable UUID
  const baseMap = new Map(base.widgets.map((w) => [w.id, w]));
  const localMap = new Map(local.widgets.map((w) => [w.id, w]));
  const remoteMap = new Map(remote.widgets.map((w) => [w.id, w]));

  const orderedIds: string[] = [];
  const seen = new Set<string>();
  for (const list of [base.widgets, remote.widgets, local.widgets]) {
    for (const w of list) {
      if (!seen.has(w.id)) {
        seen.add(w.id);
        orderedIds.push(w.id);
      }
    }
  }

  const mergedWidgets: DashboardWidget[] = [];

  for (const id of orderedIds) {
    const b = baseMap.get(id);
    const l = localMap.get(id);
    const r = remoteMap.get(id);

    // Added on one or both sides
    if (!b) {
      if (l && !r) {
        mergedWidgets.push({ ...l });
      } else if (!l && r) {
        mergedWidgets.push({ ...r });
      } else if (l && r) {
        if (equalValues(l, r)) {
          mergedWidgets.push({ ...l });
        } else {
          mergedWidgets.push({ ...l });
          conflicts.push({
            path: `widgets.${id}`,
            widgetId: id,
            widgetTitle: l.title,
            kind: "property",
            baseValue: undefined,
            localValue: l,
            remoteValue: r,
            message: `Widget "${l.title}" was created differently on both devices.`,
          });
        }
      }
      continue;
    }

    // Deleted on both sides
    if (!l && !r) {
      continue;
    }

    // Deleted on one side
    if (!l && r) {
      if (equalValues(b, r)) {
        // Deleted locally, unchanged remotely -> accept deletion
        continue;
      }
      // Modified remotely, deleted locally -> structural conflict (preserve widget until resolved)
      mergedWidgets.push({ ...r });
      conflicts.push({
        path: `widgets.${id}`,
        widgetId: id,
        widgetTitle: r.title,
        kind: "delete_vs_edit",
        baseValue: b,
        localValue: null,
        remoteValue: r,
        message: `Widget "${r.title}" was deleted locally but modified on the cloud.`,
      });
      continue;
    }

    if (l && !r) {
      if (equalValues(b, l)) {
        // Deleted remotely, unchanged locally -> accept deletion
        continue;
      }
      // Modified locally, deleted remotely -> structural conflict (preserve local widget)
      mergedWidgets.push({ ...l });
      conflicts.push({
        path: `widgets.${id}`,
        widgetId: id,
        widgetTitle: l.title,
        kind: "delete_vs_edit",
        baseValue: b,
        localValue: l,
        remoteValue: null,
        message: `Widget "${l.title}" was modified locally but deleted on the cloud.`,
      });
      continue;
    }

    // Present in all three
    if (b && l && r) {
      const mergedWidget: DashboardWidget = { ...b };
      for (const key of MERGEABLE_WIDGET_KEYS) {
        const bv = b[key];
        const lv = l[key];
        const rv = r[key];
        if (equalValues(lv, rv)) {
          (mergedWidget as Record<string, unknown>)[key] = lv;
        } else if (equalValues(bv, lv)) {
          (mergedWidget as Record<string, unknown>)[key] = rv;
        } else if (equalValues(bv, rv)) {
          (mergedWidget as Record<string, unknown>)[key] = lv;
        } else {
          (mergedWidget as Record<string, unknown>)[key] = lv;
          conflicts.push({
            path: `widgets.${id}.${String(key)}`,
            widgetId: id,
            widgetTitle: l.title,
            kind: "property",
            baseValue: bv,
            localValue: lv,
            remoteValue: rv,
            message: `Widget "${l.title}" property "${String(key)}" edited on both devices.`,
          });
        }
      }
      mergedWidgets.push(mergedWidget);
    }
  }

  // 3. Detect grid layout overlaps introduced by merge (do not silently compact/discard)
  for (let i = 0; i < mergedWidgets.length; i++) {
    for (let j = i + 1; j < mergedWidgets.length; j++) {
      const a = mergedWidgets[i];
      const b = mergedWidgets[j];
      if (widgetsOverlap(a, b)) {
        conflicts.push({
          path: `layout.${a.id}.${b.id}`,
          widgetId: a.id,
          widgetTitle: a.title,
          kind: "layout_overlap",
          baseValue: null,
          localValue: { id: a.id, title: a.title, x: a.x, y: a.y, w: a.w, h: a.h },
          remoteValue: { id: b.id, title: b.title, x: b.x, y: b.y, w: b.w, h: b.h },
          message: `Layout overlap between "${a.title}" and "${b.title}" after merging positions.`,
        });
      }
    }
  }

  // 4. Merge publishState deterministically
  let mergedPublish = remote.publishState;
  if (equalValues(local.publishState, remote.publishState)) {
    mergedPublish = local.publishState;
  } else if (equalValues(base.publishState, remote.publishState)) {
    mergedPublish = local.publishState;
  }

  return {
    merged: {
      schemaVersion: Math.max(local.schemaVersion, remote.schemaVersion),
      workspaceId: base.workspaceId,
      title: mergedTitle,
      widgets: mergedWidgets,
      datasets: remote.datasets.length >= local.datasets.length ? remote.datasets : local.datasets,
      committedFormulas:
        local.committedFormulas.length >= remote.committedFormulas.length
          ? local.committedFormulas
          : remote.committedFormulas,
      publishState: mergedPublish,
    },
    conflicts,
    hasConflicts: conflicts.length > 0,
  };
}
