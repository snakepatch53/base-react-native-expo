import { cn } from '@/lib/utils';
import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

type CardProps = PropsWithChildren<{
    className?: string;
}>;

export function Card({ children, className }: CardProps) {
    return (
        <View
            className={cn(
                'rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-card-dark',
                className,
            )}
        >
            {children}
        </View>
    );
}
