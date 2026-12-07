import {
    Tabs,
    TabList,
    TabTrigger,
    TabSlot,
    TabTriggerSlotProps,
    TabListProps,
} from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import type { ComponentRef, Ref } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useResolveClassNames } from 'uniwind';

import { ExternalLink } from './external-link';
import { ThemeToggle } from './theme-toggle';

export default function AppTabs() {
    return (
        <Tabs>
            <TabSlot style={{ height: '100%' }} />
            <TabList asChild>
                <CustomTabList>
                    <TabTrigger name="home" href="/" asChild>
                        <TabButton>Inicio</TabButton>
                    </TabTrigger>
                    <TabTrigger name="notes" href="/notes" asChild>
                        <TabButton>Notas</TabButton>
                    </TabTrigger>
                </CustomTabList>
            </TabList>
        </Tabs>
    );
}

export function TabButton({ children, isFocused, ref, ...props }: TabTriggerSlotProps) {
    return (
        <Pressable
            {...props}
            ref={ref as Ref<ComponentRef<typeof Pressable>>}
            className="rounded-lg active:opacity-70"
        >
            <View
                className={
                    isFocused
                        ? 'rounded-lg bg-brand-green-soft px-4 py-1 dark:bg-white/10'
                        : 'rounded-lg px-4 py-1'
                }
            >
                <Text
                    className={
                        isFocused
                            ? 'text-sm font-semibold text-brand-navy dark:text-white'
                            : 'text-sm text-ink-muted dark:text-ink-muted-dark'
                    }
                >
                    {children}
                </Text>
            </View>
        </Pressable>
    );
}

export function CustomTabList(props: TabListProps) {
    const icon = useResolveClassNames('text-ink-muted dark:text-ink-muted-dark') as {
        color?: string;
    };

    return (
        <View {...props} className="absolute inset-x-0 top-0 p-4">
            <View className="mx-auto w-full max-w-3xl flex-row items-center gap-2 rounded-full border border-black/5 bg-white/90 px-4 py-2 sm:px-6 dark:border-white/10 dark:bg-card-dark/90">
                <Text className="mr-auto text-sm font-bold text-brand-navy dark:text-white">
                    IST Sucúa
                </Text>

                {props.children}

                <ExternalLink href="https://docs.expo.dev" asChild>
                    <Pressable className="ml-4 hidden flex-row items-center justify-center gap-1 active:opacity-70 sm:flex">
                        <Text className="text-sm text-ink-muted dark:text-ink-muted-dark">
                            Docs
                        </Text>
                        <SymbolView
                            tintColor={icon.color}
                            name={{ ios: 'arrow.up.right.square', web: 'link' }}
                            size={12}
                        />
                    </Pressable>
                </ExternalLink>

                <ThemeToggle />
            </View>
        </View>
    );
}
