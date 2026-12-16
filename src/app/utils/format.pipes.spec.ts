import { FormatoMonedaPipe, FormatoFechaPipe } from './format.pipes';

const sinNBSP = (t: string) => t.replace(/[\u00A0\u202F\s]+/g, ' ');

describe('pipes de formato es-ES (F4)', () => {
  const moneda = new FormatoMonedaPipe();
  const fecha = new FormatoFechaPipe();

  describe('formatoMoneda', () => {
    it('formatea 0 como 0,00 €', () => {
      expect(sinNBSP(moneda.transform(0))).toBe('0,00 €');
    });

    it('formatea decimales con coma y simbolo', () => {
      expect(sinNBSP(moneda.transform(12.5))).toBe('12,50 €');
      expect(sinNBSP(moneda.transform(1234.56))).toBe('1.234,56 €');
    });

    it('acepta strings numericos', () => {
      expect(sinNBSP(moneda.transform('49.9'))).toBe('49,90 €');
    });

    it('devuelve vacio para null/undefined/vacio/NaN', () => {
      expect(sinNBSP(moneda.transform(null))).toBe('');
      expect(sinNBSP(moneda.transform(undefined))).toBe('');
      expect(sinNBSP(moneda.transform(''))).toBe('');
      expect(sinNBSP(moneda.transform('no-es-numero'))).toBe('');
    });
  });

  describe('formatoFecha', () => {
    it('formatea una fecha ISO en formato es-ES', () => {
      expect(fecha.transform('2026-03-05')).toBe(new Intl.DateTimeFormat('es-ES').format(new Date('2026-03-05')));
    });

    it('admite objetos Date', () => {
      expect(fecha.transform(new Date('2026-12-01T00:00:00'))).toContain('2026');
    });

    it('devuelve vacio para null/undefined/invalido', () => {
      expect(fecha.transform(null)).toBe('');
      expect(fecha.transform(undefined)).toBe('');
      expect(fecha.transform('no-es-fecha')).toBe('');
    });
  });
});
