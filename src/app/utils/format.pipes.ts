import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formatea importes en EUR segun el locale es-ES (WIG F4 / M6).
 * Unica fuente de verdad para precios en la app Angular.
 */
// useGrouping: true fuerza el separador de miles (los datos ICU minimos de
// algunos entornos devuelven agrupacion vacia con el 'auto' por defecto).
const FORMATO_MONEDA = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: true });

/** Formatea fechas ISO del backend a es-ES; null/undefined/invalido -> ''. */
const FORMATO_FECHA = new Intl.DateTimeFormat('es-ES');

@Pipe({ name: 'formatoMoneda', standalone: true })
export class FormatoMonedaPipe implements PipeTransform {
  transform(valor: number | string | null | undefined): string {
    if (valor === null || valor === undefined || valor === '') {
      return '';
    }
    const numero = typeof valor === 'string' ? Number(valor) : valor;
    return Number.isFinite(numero) ? FORMATO_MONEDA.format(numero) : '';
  }
}

@Pipe({ name: 'formatoFecha', standalone: true })
export class FormatoFechaPipe implements PipeTransform {
  transform(valor: string | Date | null | undefined): string {
    if (!valor) {
      return '';
    }
    const fecha = valor instanceof Date ? valor : new Date(valor);
    return Number.isNaN(fecha.getTime()) ? '' : FORMATO_FECHA.format(fecha);
  }
}
