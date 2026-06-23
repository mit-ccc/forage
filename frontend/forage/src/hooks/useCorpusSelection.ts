import type { Corpus } from "@/api/types";
import type { SelectedCorpusEntry } from "@/stores/searchStore";
import { useSearchSettings } from "@/stores/searchStore";
import { useEffect, useMemo } from "react";

/******************************************
 *
 * useCorpusSelection
 * - Handle selecting corpora with modules
 *
 ******************************************/

export type SelectedModulesByCorpus = Record<string, string[]>;

/**
 *
 */
const getModuleIds = (corpus?: Corpus) =>
  (corpus?.modules || []).map((module) => String(module.id));

const getModuleNameById = (corpus?: Corpus) =>
  new Map((corpus?.modules || []).map((module) => [String(module.id), module.name] as const));

const getModuleIdByName = (corpus?: Corpus) =>
  new Map((corpus?.modules || []).map((module) => [module.name, String(module.id)] as const));

const toDisplayNames = (moduleIds: string[], nameById: Map<string, string>) =>
  moduleIds.map((id) => nameById.get(id) ?? id);

/**
 *
 */
const areSelectionEntriesEqual = (a: SelectedCorpusEntry[], b: SelectedCorpusEntry[]) => {
  if (a.length !== b.length) return false;
  return a.every((entry, index) => {
    const other = b[index];
    if (!other || entry.name !== other.name) return false;
    const entryModuleIds = entry.moduleIds || [];
    const otherModuleIds = other.moduleIds || [];
    if (entryModuleIds.length !== otherModuleIds.length) return false;
    if (
      !entryModuleIds.every((moduleId, moduleIndex) => moduleId === otherModuleIds[moduleIndex])
    ) {
      return false;
    }
    const entryModules = entry.modules || [];
    const otherModules = other.modules || [];
    if (entryModules.length !== otherModules.length) return false;
    return entryModules.every(
      (moduleName, moduleIndex) => moduleName === otherModules[moduleIndex],
    );
  });
};

/**
 *
 */
const upsertSelectionEntry = (
  entries: SelectedCorpusEntry[],
  corpusName: Corpus["name"],
  nextEntry?: SelectedCorpusEntry,
) => {
  let replaced = false;
  const next = entries.flatMap((entry) => {
    if (entry.name !== corpusName) return [entry];
    replaced = true;
    return nextEntry ? [nextEntry] : [];
  });

  if (!replaced && nextEntry) {
    next.push(nextEntry);
  }

  return next;
};

/**
 * Handle selecting corpora with modules
 */
export function useCorpusSelection(availableCorpora?: Corpus[]) {
  const settingCorpora = useSearchSettings.use.corpora();
  const updateSearchSettings = useSearchSettings.use.update();

  const availableCorporaWithModules = useMemo(
    () => [...(availableCorpora || [])].sort((a, b) => a.name.localeCompare(b.name)),
    [availableCorpora],
  );

  // If selected corpora change, merge with current selection
  useEffect(() => {
    const nextEntries = settingCorpora.map((selection) => {
      const corpus = availableCorporaWithModules.find((item) => item.name === selection.name);
      if (!corpus) return selection;

      const allModuleIds = getModuleIds(corpus);
      if (allModuleIds.length === 0) return { name: selection.name };

      const nameById = getModuleNameById(corpus);
      const idByName = getModuleIdByName(corpus);
      const selectedModuleIds = selection.moduleIds?.length
        ? selection.moduleIds.map((id) => String(id))
        : selection.modules?.length
          ? selection.modules.map((name) => idByName.get(name)).filter((id): id is string => !!id)
          : undefined;

      if (!selectedModuleIds || selectedModuleIds.length === 0) {
        return { name: selection.name };
      }

      const validIds = new Set(allModuleIds);
      const filteredIds = selectedModuleIds.filter((id) => validIds.has(id));
      if (filteredIds.length === 0 || filteredIds.length === allModuleIds.length) {
        return { name: selection.name };
      }

      return {
        name: selection.name,
        moduleIds: filteredIds,
        modules: toDisplayNames(filteredIds, nameById),
      };
    });

    if (!areSelectionEntriesEqual(nextEntries, settingCorpora)) {
      updateSearchSettings({ corpora: nextEntries });
    }
  }, [availableCorporaWithModules, settingCorpora, updateSearchSettings]);

  const selectedCorporaNames = settingCorpora.map((selection) => selection.name);
  const selectedModulesByCorpus = useMemo(() => {
    const entries = settingCorpora.flatMap((selection) =>
      selection.moduleIds?.length ? [[selection.name, selection.moduleIds] as const] : [],
    );
    return Object.fromEntries(entries) as SelectedModulesByCorpus;
  }, [settingCorpora]);

  //
  const updateSelectedCorpora = (nextCorpora: string[]) => {
    const dedupedCorpora = Array.from(new Set(nextCorpora));
    const nextEntries = dedupedCorpora.map((corpusName) => {
      const existing = settingCorpora.find((entry) => entry.name === corpusName);
      return existing ? existing : { name: corpusName };
    });
    updateSearchSettings({ corpora: nextEntries });
  };

  // Toggle on or of entire corpus
  const toggleCorpus = (corpusName: string) => {
    const isSelected = selectedCorporaNames.includes(corpusName);
    updateSelectedCorpora(
      isSelected
        ? selectedCorporaNames.filter((name) => name !== corpusName)
        : [...selectedCorporaNames, corpusName],
    );
  };

  // Toggle on or off individual module
  const toggleModule = (corpusName: string, moduleId: string) => {
    const corpus = availableCorporaWithModules.find((item) => item.name === corpusName);
    const allModuleIds = getModuleIds(corpus);
    if (allModuleIds.length === 0) return;
    const nameById = getModuleNameById(corpus);

    const normalizedModuleId = String(moduleId);
    const isCorpusSelected = selectedCorporaNames.includes(corpusName);
    const selectedModuleIds = selectedModulesByCorpus[corpusName];
    const isModuleSelected =
      isCorpusSelected && (!selectedModuleIds || selectedModuleIds.includes(normalizedModuleId));
    const currentSelectedEntry = settingCorpora.find((entry) => entry.name === corpusName);
    const currentSelectedIds = currentSelectedEntry?.moduleIds;

    // If no corpus, add corpus and individual module
    if (!isCorpusSelected) {
      const nextEntries = upsertSelectionEntry(settingCorpora, corpusName, {
        name: corpusName,
        moduleIds: [normalizedModuleId],
        modules: toDisplayNames([normalizedModuleId], nameById),
      });
      updateSearchSettings({ corpora: nextEntries });
      return;
    }

    // If corpus, but no module, add module
    if (!currentSelectedIds) {
      const nextSelectedIds = allModuleIds.filter((id) => id !== normalizedModuleId);
      if (nextSelectedIds.length === 0) {
        const nextEntries = upsertSelectionEntry(settingCorpora, corpusName);
        updateSearchSettings({ corpora: nextEntries });
        return;
      }
      const nextEntries = upsertSelectionEntry(settingCorpora, corpusName, {
        name: corpusName,
        moduleIds: nextSelectedIds,
        modules: toDisplayNames(nextSelectedIds, nameById),
      });
      updateSearchSettings({ corpora: nextEntries });
      return;
    }

    const nextSelectedIds = isModuleSelected
      ? currentSelectedIds.filter((id) => id !== normalizedModuleId)
      : [...currentSelectedIds, normalizedModuleId];

    if (nextSelectedIds.length === 0) {
      const nextEntries = upsertSelectionEntry(settingCorpora, corpusName);
      updateSearchSettings({ corpora: nextEntries });
      return;
    }

    // If all modules are selected, remove the selected modules field
    if (nextSelectedIds.length === allModuleIds.length) {
      const nextEntries = upsertSelectionEntry(settingCorpora, corpusName, {
        name: corpusName,
      });
      updateSearchSettings({ corpora: nextEntries });
      return;
    }

    const nextEntries = upsertSelectionEntry(settingCorpora, corpusName, {
      name: corpusName,
      moduleIds: nextSelectedIds,
      modules: toDisplayNames(nextSelectedIds, nameById),
    });
    updateSearchSettings({ corpora: nextEntries });
  };

  return {
    availableCorporaWithModules,
    selectedCorporaNames,
    selectedModulesByCorpus,
    toggleCorpus,
    toggleModule,
    updateSelectedCorpora,
  };
}
