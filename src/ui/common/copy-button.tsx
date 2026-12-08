import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { Pressable } from 'react-native';

import { Icon } from '@/components/common/icon';
import { cn } from '@/lib/utils';
import { Text } from '@/ui/common/text';

type CopyButtonProps = {
    value: string;
    label?: string;
    copiedLabel?: string;
    accessibilityLabel?: string;
    sensitive?: boolean;
    className?: string;
};

export function CopyButton({
    value,
    label = 'Copiar',
    copiedLabel = 'Copiado',
    accessibilityLabel,
    sensitive = false,
    className,
}: CopyButtonProps) {
    const [copied, setCopied] = useState(false);
    const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
    const mounted = useRef(true);

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
            if (timeout.current) {
                clearTimeout(timeout.current);
            }
        };
    }, []);

    async function handleCopy() {
        let ok = false;

        try {
            ok = await Clipboard.setStringAsync(
                value,
                sensitive ? { android: { isSensitive: true } } : undefined,
            );
        } catch {
            return;
        }

        if (!mounted.current || !ok) {
            return;
        }

        setCopied(true);

        if (timeout.current) {
            clearTimeout(timeout.current);
        }

        timeout.current = setTimeout(() => {
            if (mounted.current) {
                setCopied(false);
            }
        }, 1500);
    }

    const accessibleName = accessibilityLabel ?? label;

    return (
        <Pressable
            onPress={handleCopy}
            accessibilityRole="button"
            accessibilityLabel={copied ? `${accessibleName} copiado` : accessibleName}
            className={cn(
                'flex-row items-center gap-1 rounded-lg px-2 py-1 active:bg-black/5 dark:active:bg-white/10',
                className,
            )}
        >
            <Icon
                name={copied ? 'checkmark' : 'copy-outline'}
                size={14}
                className={cn(
                    copied
                        ? 'text-brand-green-dark dark:text-brand-green-soft'
                        : 'text-ink-muted dark:text-ink-muted-dark',
                )}
            />
            <Text
                className={cn(
                    'text-xs font-semibold',
                    copied
                        ? 'text-brand-green-dark dark:text-brand-green-soft'
                        : 'text-ink-muted dark:text-ink-muted-dark',
                )}
            >
                {copied ? copiedLabel : label}
            </Text>
        </Pressable>
    );
}
