import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { createNote, deleteNote, listNotes, toggleNote, updateNote, type Note } from '@/db/notes';
import { useTheme } from '@/hooks/use-theme';

function toMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

export default function NotesScreen() {
    const db = useSQLiteContext();
    const theme = useTheme();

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
        <ThemedView style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <KeyboardAvoidingView
                    style={styles.flex}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <ScrollView
                        contentContainerStyle={styles.content}
                        keyboardShouldPersistTaps="handled"
                    >
                        <ThemedView style={styles.header}>
                            <ThemedText type="subtitle">Notas</ThemedText>
                            <ThemedText type="small" themeColor="textSecondary">
                                Ejemplo de CRUD con SQLite local.
                            </ThemedText>
                        </ThemedView>

                        <ThemedView type="backgroundElement" style={styles.form}>
                            <TextInput
                                value={title}
                                onChangeText={setTitle}
                                onSubmitEditing={handleSubmit}
                                returnKeyType="done"
                                placeholder="Título"
                                placeholderTextColor={theme.textSecondary}
                                style={[
                                    styles.input,
                                    { color: theme.text, borderColor: theme.backgroundSelected },
                                ]}
                                accessibilityLabel="Título de la nota"
                            />

                            <TextInput
                                value={body}
                                onChangeText={setBody}
                                placeholder="Descripción (opcional)"
                                placeholderTextColor={theme.textSecondary}
                                multiline
                                style={[
                                    styles.input,
                                    styles.multiline,
                                    { color: theme.text, borderColor: theme.backgroundSelected },
                                ]}
                                accessibilityLabel="Descripción de la nota"
                            />

                            <View style={styles.formActions}>
                                {editingId !== null && (
                                    <Pressable
                                        onPress={resetForm}
                                        accessibilityRole="button"
                                        style={styles.secondaryButton}
                                    >
                                        <ThemedText type="smallBold" themeColor="textSecondary">
                                            Cancelar
                                        </ThemedText>
                                    </Pressable>
                                )}

                                <Pressable
                                    onPress={handleSubmit}
                                    disabled={!canSubmit}
                                    accessibilityRole="button"
                                    style={[styles.primaryButton, !canSubmit && styles.disabled]}
                                >
                                    <ThemedText type="smallBold" style={styles.primaryLabel}>
                                        {editingId === null ? 'Agregar' : 'Guardar'}
                                    </ThemedText>
                                </Pressable>
                            </View>

                            {error && (
                                <ThemedText type="small" style={styles.error}>
                                    {error}
                                </ThemedText>
                            )}
                        </ThemedView>

                        {loading ? (
                            <ActivityIndicator />
                        ) : notes.length === 0 ? (
                            <ThemedText themeColor="textSecondary">
                                No hay notas todavía. Crea la primera arriba.
                            </ThemedText>
                        ) : (
                            notes.map((note) => (
                                <ThemedView
                                    key={note.id}
                                    type="backgroundElement"
                                    style={styles.note}
                                >
                                    <Pressable
                                        onPress={() => handleToggle(note)}
                                        accessibilityRole="checkbox"
                                        accessibilityState={{ checked: note.done }}
                                        style={styles.noteMain}
                                    >
                                        <ThemedText
                                            type="small"
                                            themeColor={note.done ? 'textSecondary' : 'text'}
                                            style={note.done && styles.done}
                                        >
                                            {note.done ? '✓' : '○'} {note.title}
                                        </ThemedText>

                                        {note.body ? (
                                            <ThemedText
                                                type="small"
                                                themeColor="textSecondary"
                                                style={note.done && styles.done}
                                            >
                                                {note.body}
                                            </ThemedText>
                                        ) : null}
                                    </Pressable>

                                    <View style={styles.noteActions}>
                                        <Pressable
                                            onPress={() => handleEdit(note)}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Editar ${note.title}`}
                                        >
                                            <ThemedText type="link">Editar</ThemedText>
                                        </Pressable>

                                        <Pressable
                                            onPress={() => handleDelete(note)}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Eliminar ${note.title}`}
                                        >
                                            <ThemedText type="link" style={styles.delete}>
                                                Eliminar
                                            </ThemedText>
                                        </Pressable>
                                    </View>
                                </ThemedView>
                            ))
                        )}
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        flexDirection: 'row',
    },
    safeArea: {
        flex: 1,
        width: '100%',
        maxWidth: MaxContentWidth,
        paddingHorizontal: Spacing.three,
    },
    flex: {
        flex: 1,
    },
    content: {
        gap: Spacing.three,
        paddingTop: Spacing.four,
        paddingBottom: BottomTabInset + Spacing.four,
    },
    header: {
        gap: Spacing.one,
    },
    form: {
        gap: Spacing.two,
        padding: Spacing.three,
        borderRadius: Spacing.three,
    },
    input: {
        borderWidth: 1,
        borderRadius: Spacing.two,
        paddingHorizontal: Spacing.three,
        paddingVertical: Spacing.two,
        fontSize: 16,
    },
    multiline: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    formActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: Spacing.two,
    },
    primaryButton: {
        backgroundColor: '#3c87f7',
        paddingHorizontal: Spacing.four,
        paddingVertical: Spacing.two,
        borderRadius: Spacing.two,
    },
    primaryLabel: {
        color: '#ffffff',
    },
    secondaryButton: {
        paddingHorizontal: Spacing.three,
        paddingVertical: Spacing.two,
    },
    disabled: {
        opacity: 0.5,
    },
    error: {
        color: '#d92d20',
    },
    note: {
        gap: Spacing.two,
        padding: Spacing.three,
        borderRadius: Spacing.three,
    },
    noteMain: {
        gap: Spacing.one,
    },
    noteActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: Spacing.three,
    },
    done: {
        textDecorationLine: 'line-through',
    },
    delete: {
        color: '#d92d20',
    },
});
