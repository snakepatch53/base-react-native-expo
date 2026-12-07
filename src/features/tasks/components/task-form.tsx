import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';

type TaskFormProps = {
    onSubmit: (title: string) => Promise<boolean>;
    saving?: boolean;
};

export function TaskForm({ onSubmit, saving = false }: TaskFormProps) {
    const [title, setTitle] = useState('');
    const canSubmit = title.trim().length > 0 && !saving;

    async function submit() {
        if (!canSubmit) {
            return;
        }

        if (await onSubmit(title)) {
            setTitle('');
        }
    }

    return (
        <View className="flex-row items-end gap-2">
            <View className="flex-1">
                <TextField
                    label="Nueva tarea"
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Ej. Terminar la práctica"
                    onSubmitEditing={submit}
                    returnKeyType="done"
                />
            </View>

            <Button onPress={submit} disabled={!canSubmit}>
                {saving ? 'Guardando…' : 'Agregar'}
            </Button>
        </View>
    );
}
