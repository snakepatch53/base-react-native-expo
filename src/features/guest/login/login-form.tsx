import { Text } from '@/ui/common/text';
import { useState } from 'react';
import { View } from 'react-native';

import { useSignIn } from '@/hooks/guest/use-sign-in';
import { Button } from '@/ui/common/button';
import { Card } from '@/ui/common/card';
import { CopyButton } from '@/ui/common/copy-button';
import { TextField } from '@/ui/common/text-field';

const demoAccounts = ['ana@istsucua.edu.ec', 'luis@istsucua.edu.ec', 'maria@istsucua.edu.ec'];

export function LoginForm() {
    const { submit, loading, error } = useSignIn();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    async function handleSubmit() {
        await submit(email, password);
    }

    return (
        <Card className="gap-4">
            <TextField
                label="Correo"
                value={email}
                onChangeText={setEmail}
                placeholder="tu@correo.com"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
            />

            <TextField
                label="Contraseña"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
                textContentType="password"
                onSubmitEditing={handleSubmit}
                returnKeyType="go"
            />

            {error ? <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text> : null}

            <Button onPress={handleSubmit} disabled={loading || !email.trim() || !password}>
                {loading ? 'Ingresando…' : 'Ingresar'}
            </Button>

            <View className="gap-2 rounded-xl bg-surface p-3 dark:bg-white/5">
                <Text className="text-xs font-semibold text-ink-muted dark:text-ink-muted-dark">
                    Cuentas demo
                </Text>

                {demoAccounts.map((account) => (
                    <View key={account} className="flex-row items-center justify-between gap-2">
                        <Text
                            className="flex-1 text-xs text-ink dark:text-ink-dark"
                            numberOfLines={1}
                        >
                            {account}
                        </Text>
                        <CopyButton value={account} accessibilityLabel={`Copiar ${account}`} />
                    </View>
                ))}

                <View className="mt-1 flex-row items-center justify-between gap-2 border-t border-black/5 pt-2 dark:border-white/10">
                    <Text className="text-xs text-ink-muted dark:text-ink-muted-dark">
                        Contraseña:{' '}
                        <Text className="font-semibold text-ink dark:text-ink-dark">demo123</Text>
                    </Text>
                    <CopyButton
                        value="demo123"
                        accessibilityLabel="Copiar contraseña demo"
                        sensitive
                    />
                </View>
            </View>
        </Card>
    );
}
