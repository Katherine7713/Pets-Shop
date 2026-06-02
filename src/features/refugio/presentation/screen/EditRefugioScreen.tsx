import MapScreen from '@/src/features/map/presentation/screen/MapSacreen';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useRefugio } from '../hooks/UseRefugio';

export default function EditRefugioScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { refugio, isLoading, updateRefugio, isUpdating } = useRefugio(id);

    const [form, setForm] = useState({
        nombre:    '',
        nit:       '',
        direccion: '',
        telefono:  '',
        email:     '',
    });
    const [coords, setCoords]       = useState({ lat: 0, lng: 0 });
    const [coordsSet, setCoordsSet] = useState(false);

    useEffect(() => {
        if (!refugio) return;
        setForm({
            nombre:    refugio.nombre    ?? '',
            nit:       refugio.nit       ?? '',
            direccion: refugio.direccion ?? '',
            telefono:  refugio.telefono  ?? '',
            email:     refugio.email     ?? '',
        });
        if (refugio.latitud && refugio.longitud) {
            setCoords({ lat: refugio.latitud, lng: refugio.longitud });
            setCoordsSet(true);
        }
    }, [refugio]);

    const handleLocationSelect = (data: { lat: number; lng: number }) => {
        setCoords(data);
        setCoordsSet(true);
    };

    const handleUpdate = async () => {
        if (!form.nombre.trim() || !form.email.trim()) {
            Alert.alert('Error', 'Nombre y email son obligatorios');
            return;
        }
        try {
            await updateRefugio(id, {
                ...form,
                latitud:  coords.lat,
                longitud: coords.lng,
            });
            Alert.alert('Éxito', 'Refugio actualizado correctamente');
            router.back();
        } catch {
            Alert.alert('Error', 'No se pudo actualizar el refugio');
        }
    };

    if (isLoading && !form.nombre) {
        return <ActivityIndicator style={{ flex: 1 }} color="#1A3A5C" />;
    }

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

                <Text style={styles.sectionLabel}>Información general</Text>
                <TextInput style={styles.input}
                    placeholder="Nombre del refugio *" value={form.nombre}
                    onChangeText={(v) => setForm({ ...form, nombre: v })}
                />
                <TextInput style={styles.input}
                    placeholder="NIT" value={form.nit}
                    onChangeText={(v) => setForm({ ...form, nit: v })}
                    keyboardType="numeric"
                />
                <TextInput style={styles.input}
                    placeholder="Teléfono" value={form.telefono}
                    onChangeText={(v) => setForm({ ...form, telefono: v })}
                    keyboardType="phone-pad"
                />
                <TextInput style={styles.input}
                    placeholder="Email *" value={form.email}
                    onChangeText={(v) => setForm({ ...form, email: v })}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <Text style={styles.sectionLabel}>Ubicación</Text>
                <TextInput style={styles.input}
                    placeholder="Dirección (referencia)" value={form.direccion}
                    onChangeText={(v) => setForm({ ...form, direccion: v })}
                />
                <Text style={styles.mapHint}>
                    📍 Toca el mapa para actualizar la ubicación del refugio
                </Text>
                {coordsSet && (
                    <View style={styles.coordsBadge}>
                        <Text style={styles.coordsText}>
                            ✓ Ubicación marcada — {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                        </Text>
                    </View>
                )}
                <View style={styles.mapContainer}>
                    <MapScreen
                        espacioLocation={coordsSet ? coords : undefined}
                        onLocationSelect={handleLocationSelect}
                    />
                </View>

                <TouchableOpacity style={styles.btnSave} onPress={handleUpdate} disabled={isUpdating}>
                    {isUpdating
                        ? <ActivityIndicator color="white" />
                        : <Text style={styles.btnText}>Guardar cambios</Text>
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
    sectionLabel: { fontSize: 13, fontWeight: '700', color: '#02a810', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10, marginTop: 6 },
    input:        { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#eee', fontSize: 15 },
    mapHint:      { fontSize: 13, color: '#6B7280', marginBottom: 8 },
    coordsBadge:  { backgroundColor: '#ECFDF5', borderRadius: 8, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#6EE7B7' },
    coordsText:   { fontSize: 12, color: '#065F46', fontWeight: '600' },
    mapContainer: { height: 250, borderRadius: 14, overflow: 'hidden', marginBottom: 20, borderWidth: 1, borderColor: '#eee' },
    btnSave:      { backgroundColor: '#02a810', padding: 18, borderRadius: 12, alignItems: 'center', marginBottom: 40 },
    btnText:      { color: 'white', fontWeight: 'bold', fontSize: 16 },
});