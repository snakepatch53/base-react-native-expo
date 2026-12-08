import { Text } from '@/ui/common/text';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';

import { ApiError } from '@/api/client';
import { Icon } from '@/components/common/icon';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { useApiLogin, useApiMe } from '@/hooks/session/api-session/use-api-auth';
import { Screen } from '@/layout/common/screen';
import { useApiSession } from '@/stores/api-session';
import { Button } from '@/ui/common/button';
import { Card } from '@/ui/common/card';
import { TextField } from '@/ui/common/text-field';

export default function ApiAuthScreen() {
    const accessToken = useApiSession((state) => state.accessToken);
    const user = useApiSession((state) => state.user);
    const signOut = useApiSession((state) => state.signOut);

    const login = useApiLogin();
    const me = useApiMe(accessToken);

    const [username, setUsername] = useState('emilys');
    const [password, setPassword] = useState('emilyspass');

    useEffect(() => {
        if (me.error instanceof ApiError && me.error.status === 401) {
            signOut();
        }
    }, [me.error, signOut]);

    function handleLogin() {
        login.mutate({ username: username.trim(), password });
    }

    return (
        <Screen>
            <View className="mx-auto w-full max-w-3xl flex-row items-center gap-3 px-4 pt-6">
                <Pressable
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Volver"
                    className="h-9 w-9 items-center justify-center rounded-full border border-black/5 bg-white/80 active:opacity-70 dark:border-white/10 dark:bg-white/10"
                >
                    <Icon name="chevron-back" size={20} className="text-ink dark:text-ink-dark" />
                </Pressable>

                <Text className="flex-1 text-2xl font-bold text-brand-navy dark:text-white">
                    Auth API
                </Text>

                <ThemeToggle />
            </View>

            <ScrollView
                className="flex-1"
                contentContainerClassName="mx-auto w-full max-w-3xl gap-3 px-4 pt-4 pb-8"
                keyboardShouldPersistTaps="handled"
            >
                {accessToken && user ? (
                    <>
                        <Card className="gap-2">
                            <Text className="text-xs font-semibold tracking-wide text-ink-muted uppercase dark:text-ink-muted-dark">
                                Sesión API activa
                            </Text>
                            <Text className="text-lg font-bold text-ink dark:text-ink-dark">
                                {user.firstName} {user.lastName}
                            </Text>
                            <Text className="text-sm text-ink-muted dark:text-ink-muted-dark">
                                {user.email}
                            </Text>
                            <Text className="text-xs text-ink-muted dark:text-ink-muted-dark">
                                @{user.username}
                            </Text>
                        </Card>

                        <Card className="gap-2">
                            <Text className="text-xs font-semibold tracking-wide text-ink-muted uppercase dark:text-ink-muted-dark">
                                Petición autenticada · GET /auth/me
                            </Text>

                            {me.isLoading ? (
                                <ActivityIndicator color="#009a22" />
                            ) : me.isError ? (
                                <Text className="text-sm text-red-600 dark:text-red-400">
                                    {me.error instanceof Error
                                        ? me.error.message
                                        : 'El token no fue aceptado.'}
                                </Text>
                            ) : me.data ? (
                                <Text className="text-sm text-ink dark:text-ink-dark">
                                    Token aceptado. Usuario: {me.data.firstName} {me.data.lastName}
                                </Text>
                            ) : null}
                        </Card>

                        <Button variant="danger" onPress={signOut}>
                            Cerrar sesión API
                        </Button>
                    </>
                ) : (
                    <Card className="gap-4">
                        <TextField
                            label="Usuario"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                            textContentType="username"
                            autoComplete="username"
                        />

                        <TextField
                            label="Contraseña"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoCapitalize="none"
                            textContentType="password"
                            autoComplete="current-password"
                        />

                        {login.isError ? (
                            <Text className="text-sm text-red-600 dark:text-red-400">
                                {login.error instanceof Error
                                    ? login.error.message
                                    : 'No se pudo iniciar sesión.'}
                            </Text>
                        ) : null}

                        <Button
                            onPress={handleLogin}
                            disabled={login.isPending || !username.trim() || !password}
                        >
                            {login.isPending ? 'Ingresando…' : 'Ingresar con API'}
                        </Button>

                        <Text className="text-xs text-ink-muted dark:text-ink-muted-dark">
                            Demo DummyJSON: <Text className="font-semibold">emilys</Text> /{' '}
                            <Text className="font-semibold">emilyspass</Text>
                        </Text>
                    </Card>
                )}

                <Text className="text-center text-xs text-ink-muted dark:text-ink-muted-dark">
                    Demo de autenticación remota. El token se guarda en kv-store; en producción usa
                    SecureStore o cookies HttpOnly.
                </Text>
            </ScrollView>
        </Screen>
    );
}
