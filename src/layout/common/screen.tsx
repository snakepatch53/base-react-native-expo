import { Text } from '@/ui/common/text';
import type { PropsWithChildren, ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

const StyledSafeAreaView = withUniwind(SafeAreaView);

export function Screen({ children }: PropsWithChildren) {
    return (
        <StyledSafeAreaView className="flex-1 bg-surface dark:bg-surface-dark">
            {children}
        </StyledSafeAreaView>
    );
}

type ScreenHeaderProps = {
    title: string;
    subtitle?: string;
    action?: ReactNode;
};

export function ScreenHeader({ title, subtitle, action }: ScreenHeaderProps) {
    return (
        <View className="mx-auto w-full max-w-3xl flex-row items-start justify-between gap-4 px-4 pt-6">
            <View className="flex-1 gap-1">
                <Text className="text-3xl font-bold text-brand-navy dark:text-white">{title}</Text>
                {subtitle ? (
                    <Text className="text-sm text-ink-muted dark:text-ink-muted-dark">
                        {subtitle}
                    </Text>
                ) : null}
            </View>
            {action}
        </View>
    );
}
