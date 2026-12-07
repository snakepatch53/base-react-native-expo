import { NativeTabs } from 'expo-router/native-tabs';
import { useResolveClassNames } from 'uniwind';

export default function AppTabs() {
    const background = useResolveClassNames('bg-surface dark:bg-surface-dark') as {
        backgroundColor?: string;
    };
    const indicator = useResolveClassNames('bg-brand-green-soft dark:bg-white/10') as {
        backgroundColor?: string;
    };
    const selected = useResolveClassNames('text-brand-navy dark:text-white') as {
        color?: string;
    };

    return (
        <NativeTabs
            backgroundColor={background.backgroundColor}
            indicatorColor={indicator.backgroundColor}
            labelStyle={{ selected: { color: selected.color } }}
        >
            <NativeTabs.Trigger name="index">
                <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
                    src={require('@/assets/images/tabIcons/home.png')}
                    renderingMode="template"
                />
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="notes">
                <NativeTabs.Trigger.Label>Notas</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
                    src={require('@/assets/images/tabIcons/notes.png')}
                    renderingMode="template"
                />
            </NativeTabs.Trigger>
        </NativeTabs>
    );
}
