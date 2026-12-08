import { Tabs } from 'expo-router';

import { Icon } from '@/components/common/icon';
import { useTabTheme } from '@/hooks/session/use-tab-theme';

export default function AuthLayout() {
    const { surface, border, activeTint, inactiveTint } = useTabTheme();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarLabelPosition: 'below-icon',
                tabBarActiveTintColor: activeTint,
                tabBarInactiveTintColor: inactiveTint,
                tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
                tabBarStyle: {
                    backgroundColor: surface,
                    borderTopColor: border,
                },
            }}
        >
            <Tabs.Screen
                name="users"
                options={{
                    title: 'Usuarios',
                    tabBarIcon: ({ focused, color }) => (
                        <Icon
                            name={focused ? 'people' : 'people-outline'}
                            size={22}
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="my-tasks"
                options={{
                    title: 'Mis tareas',
                    tabBarIcon: ({ focused, color }) => (
                        <Icon
                            name={focused ? 'checkbox' : 'checkbox-outline'}
                            size={22}
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="api"
                options={{
                    title: 'API',
                    tabBarIcon: ({ focused, color }) => (
                        <Icon name={focused ? 'cloud' : 'cloud-outline'} size={22} color={color} />
                    ),
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Perfil',
                    tabBarIcon: ({ focused, color }) => (
                        <Icon
                            name={focused ? 'person' : 'person-outline'}
                            size={22}
                            color={color}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}
