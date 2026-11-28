import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formats a number as Indonesian Rupiah: "Rp 8.000.000,00"
 * (thousands separator '.', decimal separator ',').
 */
@Pipe({
  name: 'rupiah',
  standalone: true
})
export class RupiahPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return '-';
    }

    const fixed = Math.abs(value).toFixed(2);
    const [integerPart, decimalPart] = fixed.split('.');
    const withThousands = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const sign = value < 0 ? '-' : '';

    return `${sign}Rp ${withThousands},${decimalPart}`;
  }
}
