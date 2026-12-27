import { useDocumentStore } from './documentStore';
import { useEditorStore } from './editorStore';

/** Actions on whatever is selected. Shared by the toolbar, panel and keyboard. */
export const deleteSelection = () => {
  const { selectedIds, selectMany } = useEditorStore.getState();
  if (!selectedIds.length) return;
  useDocumentStore.getState().removeElements(selectedIds);
  selectMany([]);
};

export const duplicateSelection = () => {
  const { selectedIds, selectMany } = useEditorStore.getState();
  if (!selectedIds.length) return;
  selectMany(useDocumentStore.getState().duplicateElements(selectedIds));
};