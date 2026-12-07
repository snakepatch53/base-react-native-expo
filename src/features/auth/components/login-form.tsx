import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TextField } from '@/components/ui/text-field';
import { useSignIn } from '@/features/auth/hooks/use-sign-in';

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

            <View className="gap-1 rounded-xl bg-surface p-3 dark:bg-white/5">
                <Text className="text-xs font-semibold text-ink-muted dark:text-ink-muted-dark">
                    Cuentas demo · contraseña: demo123
                </Text>
                {demoAccounts.map((account) => (
                    <Text key={account} className="text-xs text-ink dark:text-ink-dark">
                        {account}
                    </Text>
                ))}
            </View>
        </Card>
    );
}
