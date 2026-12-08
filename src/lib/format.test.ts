import { getInitials } from '../format';

describe('getInitials', () => {
    it('usa las iniciales de las dos primeras palabras', () => {
        expect(getInitials('Ana Torres')).toBe('AT');
    });

    it('ignora espacios extra', () => {
        expect(getInitials('  Ana   Torres  ')).toBe('AT');
    });

    it('usa una sola inicial si hay una palabra', () => {
        expect(getInitials('Ana')).toBe('A');
    });

    it('devuelve vacío para un nombre vacío', () => {
        expect(getInitials('   ')).toBe('');
    });
});
