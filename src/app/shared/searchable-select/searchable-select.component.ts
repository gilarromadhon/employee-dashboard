import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  forwardRef,
  HostListener,
  Input
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * A searchable `<select>` replacement: shows a button with the current
 * selection, and opens a dropdown with a text input so the user can filter
 * the options by typing (e.g. searching through a long list of departments).
 *
 * Implements ControlValueAccessor, so it can be used either with
 * `[(ngModel)]` (template-driven, e.g. a filter) or `formControlName`
 * (reactive forms, e.g. inside a form).
 */
@Component({
  selector: 'app-searchable-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './searchable-select.component.html',
  styleUrl: './searchable-select.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchableSelectComponent),
      multi: true
    }
  ]
})
export class SearchableSelectComponent implements ControlValueAccessor {
  /** The list of selectable options. */
  @Input() options: string[] = [];
  /** Shown on the trigger button when nothing is selected. */
  @Input() placeholder = 'Select...';
  /** Placeholder for the search input inside the dropdown. */
  @Input() searchPlaceholder = 'Search...';
  /** When true, shows a "clear" option at the top of the list (e.g. an "All ..." filter). */
  @Input() allowClear = false;
  /** Label for the clear option, shown when allowClear is true. */
  @Input() clearLabel = 'All';
  /** Id applied to the trigger button, so a <label for="..."> can focus/open it. */
  @Input() inputId = '';

  isOpen = false;
  searchTerm = '';
  selectedValue = '';
  disabled = false;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private elementRef: ElementRef<HTMLElement>) {}

  get filteredOptions(): string[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      return this.options;
    }
    return this.options.filter((option) => option.toLowerCase().includes(term));
  }

  get displayLabel(): string {
    return this.selectedValue || this.placeholder;
  }

  toggleOpen(): void {
    if (this.disabled) {
      return;
    }
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.searchTerm = '';
    } else {
      this.onTouched();
    }
  }

  select(value: string): void {
    this.selectedValue = value;
    this.onChange(value);
    this.isOpen = false;
    this.onTouched();
  }

  clearSelection(event: Event): void {
    event.stopPropagation();
    this.select('');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isOpen && !this.elementRef.nativeElement.contains(event.target as Node)) {
      this.isOpen = false;
      this.onTouched();
    }
  }

  writeValue(value: string): void {
    this.selectedValue = value ?? '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
