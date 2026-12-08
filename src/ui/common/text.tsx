import { cn } from '@/lib/utils';
import { Text as RNText, type TextProps } from 'react-native';

type AppTextProps = TextProps & {
    className?: string;
};

/**
 * Texto base de la app.
 *
 * React Native no hereda estilos, así que la tipografía se aplica aquí para no
 * repetir `font-sans` en cada `Text` de las pantallas.
 */
export function Text({ className, ...props }: AppTextProps) {
    return <RNText className={cn('font-sans', className)} {...props} />;
}
