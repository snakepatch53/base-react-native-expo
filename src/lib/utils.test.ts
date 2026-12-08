import { cn } from './utils';

describe('cn', () => {
    it('combina clases', () => {
        expect(cn('text-sm', 'font-semibold')).toBe('text-sm font-semibold');
    });

    it('resuelve conflictos de Tailwind', () => {
        expect(cn('p-2', 'p-4')).toBe('p-4');
    });

    it('ignora valores falsy', () => {
        expect(cn('text-sm', false && 'hidden', undefined, 'font-bold')).toBe('text-sm font-bold');
    });

    it('mezcla tokens personalizados', () => {
        expect(cn('bg-white', 'bg-surface')).toBe('bg-surface');
    });
});
