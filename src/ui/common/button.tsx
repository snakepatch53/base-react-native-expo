import { cn } from '@/lib/utils';
import { Text } from '@/ui/common/text';
import { Pressable } from 'react-native';

type Variant = 'primary' | 'secondary' | 'danger';

const variants: Record<Variant, string> = {
    primary: 'bg-brand-green-dark active:bg-brand-green',
    secondary:
        'border border-black/10 bg-transparent active:bg-black/5 dark:border-white/10 dark:active:bg-white/5',
    danger: 'bg-red-600 active:bg-red-500',
};

const labels: Record<Variant, string> = {
    primary: 'text-white',
    secondary: 'text-ink dark:text-ink-dark',
    danger: 'text-white',
};

type ButtonProps = {
    children: string;
    onPress?: () => void;
    disabled?: boolean;
    variant?: Variant;
    className?: string;
};

export function Button({
    children,
    onPress,
    disabled = false,
    variant = 'primary',
    className = '',
}: ButtonProps) {
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
            className={cn(
                'flex-row items-center justify-center rounded-xl px-5 py-3',
                variants[variant],
                disabled && 'opacity-40',
                className,
            )}
        >
            <Text className={cn('text-sm font-semibold', labels[variant])}>{children}</Text>
        </Pressable>
    );
}
