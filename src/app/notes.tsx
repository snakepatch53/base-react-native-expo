import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

import { Icon } from '@/components/icon';
import { ThemeToggle } from '@/components/theme-toggle';
import { createNote, deleteNote, listNotes, toggleNote, updateNote, type Note } from '@/db/notes';

const StyledSafeAreaView = withUniwind(SafeAreaView);

function toMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

export default function NotesScreen() {
    const db = useSQLiteContext();

    const [notes, setNotes] = useState<Note[]>([]);
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        setNotes(await listNotes(db));
    }, [db]);

    useEffect(() => {
        let active = true;

        listNotes(db)
            .then((rows) => {
                if (active) {
                    setNotes(rows);
                }
            })
            .catch((cause: unknown) => {
                if (active) {
                    setError(toMessage(cause));
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [db]);

    function resetForm() {
        setTitle('');
        setBody('');
        setEditingId(null);
    }

    async function handleSubmit() {
        if (!title.trim() || saving) {
            return;
        }

        setSaving(true);
        setError(null);

        try {
            if (editingId === null) {
                await createNote(db, { title, body });
            } else {
                await updateNote(db, editingId, { title, body });
            }
            resetForm();
            await refresh();
        } catch (cause) {
            setError(toMessage(cause));
        } finally {
            setSaving(false);
        }
    }

    async function handleToggle(note: Note) {
        setError(null);
        try {
            await toggleNote(db, note.id, !note.done);
            await refresh();
        } catch (cause) {
            setError(toMessage(cause));
        }
    }

    async function handleDelete(note: Note) {
        setError(null);
        try {
            await deleteNote(db, note.id);
            if (editingId === note.id) {
                resetForm();
            }
            await refresh();
        } catch (cause) {
            setError(toMessage(cause));
        }
    }

    function handleEdit(note: Note) {
        setEditingId(note.id);
        setTitle(note.title);
        setBody(note.body);
    }

    const canSubmit = title.trim().length > 0 && !saving;

    return (
        <StyledSafeAreaView className="flex-1 bg-surface dark:bg-surface-dark">
            <KeyboardAvoidingView
                className="flex-1"
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View className="mx-auto w-full max-w-3xl px-4 py-6">
                    <View className="flex-row items-start justify-between gap-4">
                        <View className="flex-1 gap-1">
                            <Text className="text-3xl font-bold text-brand-navy dark:text-white">
                                Notas
                            </Text>
                            <Text className="text-sm text-ink-muted dark:text-ink-muted-dark">
                                Ejemplo de CRUD con SQLite local.
                            </Text>
                        </View>
                        <ThemeToggle />
                    </View>
                </View>

                <ScrollView
                    className="flex-1"
                    contentContainerClassName="mx-auto w-full max-w-3xl gap-4 px-4 pt-4 pb-8"
                    keyboardShouldPersistTaps="handled"
                >
                    <View className="gap-3 rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-card-dark">
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            onSubmitEditing={handleSubmit}
                            returnKeyType="done"
                            placeholder="Título"
                            placeholderTextColorClassName="accent-ink-muted dark:accent-ink-muted-dark"
                            className="rounded-xl border border-black/10 bg-surface px-4 py-3 text-base text-ink dark:border-white/10 dark:bg-white/5 dark:text-ink-dark"
                            accessibilityLabel="Título de la nota"
                        />

                        <TextInput
                            value={body}
                            onChangeText={setBody}
                            placeholder="Descripción (opcional)"
                            placeholderTextColorClassName="accent-ink-muted dark:accent-ink-muted-dark"
                            multiline
                            textAlignVertical="top"
                            className="field-sizing-content min-h-24 resize-none rounded-xl border border-black/10 bg-surface px-4 py-3 text-base text-ink dark:border-white/10 dark:bg-white/5 dark:text-ink-dark"
                            accessibilityLabel="Descripción de la nota"
                        />

                        <View className="flex-row items-center justify-end gap-2">
                            {editingId !== null && (
                                <Pressable
                                    onPress={resetForm}
                                    accessibilityRole="button"
                                    className="rounded-xl px-3 py-2 active:opacity-70"
                                >
                                    <Text className="text-sm font-semibold text-ink-muted dark:text-ink-muted-dark">
                                        Cancelar
                                    </Text>
                                </Pressable>
                            )}

                            <Pressable
                                onPress={handleSubmit}
                                disabled={!canSubmit}
                                accessibilityRole="button"
                                className={
                                    canSubmit
                                        ? 'rounded-xl bg-brand-green-dark px-5 py-3 active:bg-brand-green'
                                        : 'rounded-xl bg-brand-green-dark/40 px-5 py-3'
                                }
                            >
                                <View className="flex-row items-center gap-1">
                                    <Icon name="add" size={16} color="#ffffff" />
                                    <Text className="text-sm font-semibold text-white">
                                        {editingId === null ? 'Agregar' : 'Guardar'}
                                    </Text>
                                </View>
                            </Pressable>
                        </View>

                        {error && (
                            <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text>
                        )}
                    </View>

                    {loading ? (
                        <ActivityIndicator color="#009a22" />
                    ) : notes.length === 0 ? (
                        <Text className="text-base text-ink-muted dark:text-ink-muted-dark">
                            No hay notas todavía. Crea la primera arriba.
                        </Text>
                    ) : (
                        notes.map((note) => (
                            <View
                                key={note.id}
                                className="gap-2 rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-card-dark"
                            >
                                <Pressable
                                    onPress={() => handleToggle(note)}
                                    accessibilityRole="checkbox"
                                    accessibilityState={{ checked: note.done }}
                                    className="active:opacity-70"
                                >
                                    <View className="flex-row items-start gap-2">
                                        <Icon
                                            name={
                                                note.done ? 'checkmark-circle' : 'ellipse-outline'
                                            }
                                            size={20}
                                            className={
                                                note.done
                                                    ? 'text-brand-green-dark dark:text-brand-green-soft'
                                                    : 'text-ink-muted dark:text-ink-muted-dark'
                                            }
                                        />
                                        <View className="flex-1 gap-1">
                                            <Text
                                                className={
                                                    note.done
                                                        ? 'text-base text-ink-muted line-through dark:text-ink-muted-dark'
                                                        : 'text-base font-medium text-ink dark:text-ink-dark'
                                                }
                                            >
                                                {note.title}
                                            </Text>

                                            {note.body ? (
                                                <Text
                                                    className={
                                                        note.done
                                                            ? 'text-sm text-ink-muted line-through dark:text-ink-muted-dark'
                                                            : 'text-sm text-ink-muted dark:text-ink-muted-dark'
                                                    }
                                                >
                                                    {note.body}
                                                </Text>
                                            ) : null}
                                        </View>
                                    </View>
                                </Pressable>

                                <View className="flex-row justify-end gap-4">
                                    <Pressable
                                        onPress={() => handleEdit(note)}
                                        accessibilityRole="button"
                                        accessibilityLabel={`Editar ${note.title}`}
                                        className="flex-row items-center gap-1 active:opacity-70"
                                    >
                                        <Icon
                                            name="create-outline"
                                            size={16}
                                            className="text-brand-navy dark:text-brand-green-soft"
                                        />
                                        <Text className="text-sm font-medium text-brand-navy dark:text-brand-green-soft">
                                            Editar
                                        </Text>
                                    </Pressable>

                                    <Pressable
                                        onPress={() => handleDelete(note)}
                                        accessibilityRole="button"
                                        accessibilityLabel={`Eliminar ${note.title}`}
                                        className="flex-row items-center gap-1 active:opacity-70"
                                    >
                                        <Icon
                                            name="trash-outline"
                                            size={16}
                                            className="text-red-600 dark:text-red-400"
                                        />
                                        <Text className="text-sm font-medium text-red-600 dark:text-red-400">
                                            Eliminar
                                        </Text>
                                    </Pressable>
                                </View>
                            </View>
                        ))
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </StyledSafeAreaView>
    );
}
