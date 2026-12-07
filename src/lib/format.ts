/**
 * Iniciales para avatares: primeras letras de las dos primeras palabras.
 *
 * "Ana Torres" → "AT"; "Ana" → "A"; "   " → "".
 */
export function getInitials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}
