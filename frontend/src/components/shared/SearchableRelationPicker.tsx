import { AutocompleteCombobox, type AutocompleteComboboxProps, type AutocompleteOption } from "@/components/shared/AutocompleteCombobox";

export type SearchableRelationOption = AutocompleteOption;
export type SearchableRelationPickerProps = AutocompleteComboboxProps;

export function SearchableRelationPicker(props: SearchableRelationPickerProps) {
  return <AutocompleteCombobox {...props} />;
}
