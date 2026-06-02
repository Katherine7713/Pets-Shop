import { pickAndUploadImage } from "@/src/shared/infrastructure/StorageService";
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { usePetDetail } from '../hooks/UsePets';

export default function EditPetScreen() {
    const { id }   = useLocalSearchParams<{ id: string }>();
    const router   = useRouter();
    const { pet, isLoading, updatePet, isUpdating } = usePetDetail(id);

    const [form, setForm] = useState({
        name:        '',
        species:     '',
        breed:       '',
        age:         '',
        description: '',
    });
    const [size, setSize] = useState<'P' | 'M' | 'G'>('M');
    const [personality, setPersonality] = useState<'Sociable' | 'Activo' | 'Protector'>('Sociable');
    const [imageUrl, setImageUrl]   = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    const handlePickImage = async () => {
        try {
            setUploading(true);
            const url = await pickAndUploadImage();
            if (url) setImageUrl(url);
        } catch (e: any) {
            Alert.alert('Error', e.message);
        } finally {
            setUploading(false);
        }
    };

    useEffect(() => {
        if (pet) {
            setForm({
                name:        pet.name,
                species:     pet.species,
                breed:       pet.breed   ?? '',
                age:         pet.age != null ? String(pet.age) : '',
                description: pet.description ?? '',
            });
            if (pet.size) setSize(pet.size);
            if (pet.personality) setPersonality(pet.personality);
            if (pet.image_url) setImageUrl(pet.image_url);
        }
    }, [pet]);

    const handleUpdate = () => {
        updatePet(
            {
                name:        form.name.trim(),
                species:     form.species.trim(),
                breed:       form.breed.trim() || undefined,
                age:         form.age ? parseInt(form.age) : undefined,
                size,
                description: form.description.trim() || undefined,
                personality,
                status:      'available',
                image_url:   imageUrl ?? undefined,
            },
            {
                onSuccess: () => {
                    Alert.alert("Éxito", "Mascota actualizada correctamente");
                    router.back();
                },
                onError: (e) => Alert.alert("Error", e.message),
            },
        );
    };

    if (isLoading) return <ActivityIndicator style={{ flex: 1 }} color="#1A3A5C" />;

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
        >
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color="#1A3A5C" />
                    </TouchableOpacity>
                    <View style={styles.headerTextContainer}>
                        <Text style={styles.headerTitle}>Editar Mascota</Text>
                    </View>
                </View>

                <Text style={styles.sectionLabel}>Foto</Text>
                <TouchableOpacity style={styles.imagePicker} onPress={handlePickImage} disabled={uploading}>
                    {uploading ? (
                        <ActivityIndicator color="#1A3A5C" />
                    ) : imageUrl ? (
                        <Image source={{ uri: imageUrl }} style={styles.imagePreview} />
                    ) : (
                        <View style={styles.imagePlaceholder}>
                            <Text style={styles.imagePlaceholderText}>📷  Agregar foto</Text>
                        </View>
                    )}
                </TouchableOpacity>

                <TextInput style={styles.input}
                    placeholder="Nombre"
                    value={form.name}
                    onChangeText={
                        (v) => setForm({ ...form, name: v })
                    }
                />
                <TextInput style={styles.input}
                    placeholder="Especie"
                    value={form.species}
                    onChangeText={
                        (v) => setForm({ ...form, species: v })
                    }
                />
                <TextInput style={styles.input}
                    placeholder="Raza"
                    value={form.breed}
                    onChangeText={
                        (v) => setForm({ ...form, breed: v })
                    }
                />
                <TextInput style={styles.input}
                    placeholder="Edad"
                    value={form.age}
                    onChangeText={
                        (v) => setForm({ ...form, age: v })
                    }
                    keyboardType="numeric"
                />
                <TextInput style={styles.input}
                    placeholder="Descripción"
                    value={form.description}
                    onChangeText={
                        (v) => setForm({ ...form, description: v })
                    }
                    multiline
                />

                <Text style={styles.label}>Tamaño:</Text>
                <View style={styles.row}>
                    {(['P', 'M', 'G'] as const).map((s) => (
                        <TouchableOpacity key={s} style={[styles.pill, size === s && styles.pillActive]} onPress={() => setSize(s)}>
                            <Text style={size === s ? styles.pillTextActive : styles.pillText}>{s}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                <Text style={styles.label}>Personalidad:</Text>
                <View style={styles.row}>
                    {(['Sociable','Activo','Protector'] as const).map((s) => (
                        <TouchableOpacity key={s} style={[styles.pill, personality === s && styles.pillActive]} onPress={() => setPersonality(s)}>
                            <Text style={personality === s ? styles.pillTextActive : styles.pillText}>{s}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <TouchableOpacity style={styles.btnSave} onPress={handleUpdate} disabled={isUpdating}>
                    {isUpdating
                        ? <ActivityIndicator color="white" />
                        : <Text style={styles.btnText}>Guardar Cambios</Text>
                    }
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, paddingTop: 48, paddingBottom: 48, backgroundColor: '#ffffff' },
    backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    headerTextContainer: { flex: 1 },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#02a810' },
    header: { flexDirection: 'row', alignItems: 'center', marginBottom: 28, marginTop: 8 },
    sectionLabel:         { fontSize: 13, fontWeight: '700', color: '#02a810', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10, marginTop: 6 },
    input:          { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#eee' },
    label:          { marginBottom: 10, fontWeight: '600', color: '#333' },
    row:            { flexDirection: 'row', marginBottom: 20 },
    pill:           { padding: 10, paddingHorizontal: 20, borderRadius: 20, backgroundColor: '#eee', marginRight: 10 },
    pillActive:     { backgroundColor: '#02a810' },
    pillText:       { color: '#333' },
    pillTextActive: { color: '#fff' },
    btnSave:        { backgroundColor: '#02a810', padding: 18, borderRadius: 12, alignItems: 'center' },
    btnText:        { color: 'white', fontWeight: 'bold', fontSize: 16 },
    imagePicker:          { height: 180, borderRadius: 12, overflow: 'hidden', marginBottom: 20, borderWidth: 1, borderColor: '#eee' },
    imagePreview:         { width: '100%', height: '100%', resizeMode: 'cover' },
    imagePlaceholder:     { flex: 1, backgroundColor: '#f9f9f9', alignItems: 'center', justifyContent: 'center' },
    imagePlaceholderText: { color: '#9CA3AF', fontSize: 15 },
});