import { cn } from '@/lib/utils';
import { Text } from '@/ui/common/text';
import type { TextInputProps } from 'react-native';
import { TextInput, View } from 'react-native';

type TextFieldProps = TextInputProps & {
    label?: string;
    error?: string;
    className?: string;
};

export function TextField({ label, error, className = '', ...props }: TextFieldProps) {
    return (
        <View className="gap-1">
            {label ? (
                <Text className="text-xs font-semibold text-ink-muted dark:text-ink-muted-dark">
                    {label}
                </Text>
            ) : null}

            <TextInput
                accessibilityLabel={label}
                placeholderTextColorClassName="accent-ink-muted dark:accent-ink-muted-dark"
                className={cn(
                    'rounded-xl border bg-surface px-4 py-3 font-sans text-base text-ink dark:bg-white/5 dark:text-ink-dark',
                    error
                        ? 'border-red-500 dark:border-red-400'
                        : 'border-black/10 dark:border-white/10',
                    className,
                )}
                {...props}
            />

            {error ? <Text className="text-xs text-red-600 dark:text-red-400">{error}</Text> : null}
        </View>
    );
}
