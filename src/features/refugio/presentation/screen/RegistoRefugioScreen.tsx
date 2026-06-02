import { useAuthStore } from '@/src/features/auth/presentation/store/authStore';
import MapScreen from '@/src/features/map/presentation/screen/MapSacreen';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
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

export default function RegistroScreen() {
    const router = useRouter();
    const user   = useAuthStore((s) => s.user);
    const { createRefugio, isCreating } = useRefugio();

    const [form, setForm] = useState({
        nombre:   '',
        nit:      '',
        direccion:'',
        telefono: '',
        email:    '',
    });
    const [coords, setCoords]           = useState({ lat: 0, lng: 0 });
    const [coordsSet, setCoordsSet]     = useState(false);
    const [aceptoTerminos, setAceptoTerminos] = useState(false);

    const handleLocationSelect = (data: { lat: number; lng: number }) => {
        if (data.lat !== 0 && data.lng !== 0) {
            setCoords(data);
            setCoordsSet(true);
        }
    };

    const handleSave = async () => {
        if (!form.nombre.trim() || !form.email.trim()) {
            Alert.alert('Error', 'El nombre y el email son obligatorios');
            return;
        }
        if (!coordsSet) {
            Alert.alert('Ubicación requerida', 'Por favor toca el mapa para marcar la ubicación del refugio');
            return;
        }
        if (!aceptoTerminos) {
            Alert.alert('Términos', 'Debes aceptar los términos para continuar');
            return;
        }

        try {
            await createRefugio({
                nombre:          form.nombre.trim(),
                nit:             form.nit.trim() || undefined,
                telefono:        form.telefono.trim() || undefined,
                email:           form.email.trim(),
                direccion:       form.direccion.trim() || undefined,
                latitud:         coords.lat,
                longitud:        coords.lng,
                acepto_terminos: aceptoTerminos,
            } as any);
            Alert.alert('Éxito', 'Refugio registrado correctamente');
            router.back();
        } catch {
            Alert.alert('Error', 'No se pudo registrar el refugio');
        }
    };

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
                    <Text style={styles.headerTitle}>Registrar Refugio</Text>
                </View>
            </View>
            <Text style={styles.sectionLabel}>Información general</Text>
            <TextInput
                style={styles.input}
                placeholder="Nombre del refugio"
                value={form.nombre}
                onChangeText={(v) => setForm({ ...form, nombre: v })}
            />
            <TextInput
                style={styles.input}
                placeholder="NIT"
                value={form.nit}
                onChangeText={(v) => setForm({ ...form, nit: v })}
                keyboardType="numeric"
            />
            <TextInput
                style={styles.input}
                placeholder="Teléfono"
                value={form.telefono}
                onChangeText={(v) => setForm({ ...form, telefono: v })}
                keyboardType="phone-pad"
            />
            <TextInput
                style={styles.input}
                placeholder="Email"
                value={form.email}
                onChangeText={(v) => setForm({ ...form, email: v })}
                keyboardType="email-address"
                autoCapitalize="none"
            />
            <Text style={styles.sectionLabel}>Ubicación</Text>
            <TextInput
                style={styles.input}
                placeholder="Dirección (referencia)"
                value={form.direccion}
                onChangeText={(v) => setForm({ ...form, direccion: v })}
            />
            <Text style={styles.mapHint}>
                📍 Toca el mapa para marcar la ubicación exacta del refugio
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
            <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setAceptoTerminos(!aceptoTerminos)}
                activeOpacity={0.7}
            >
                <View style={[styles.checkbox, aceptoTerminos && styles.checkboxActive]}>
                    {aceptoTerminos && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>
                    Acepto los términos y condiciones
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.btnSave, isCreating && styles.btnDisabled]}
                onPress={handleSave}
                disabled={isCreating}
            >
                {isCreating
                    ? <ActivityIndicator color="white" />
                    : <Text style={styles.btnText}>Registrar Refugio</Text>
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
    sectionLabel:   { fontSize: 13, fontWeight: '700', color: '#02a810', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10, marginTop: 6 },
    input:          { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#eee', fontSize: 15 },
    mapHint:        { fontSize: 13, color: '#6B7280', marginBottom: 8 },
    coordsBadge:    { backgroundColor: '#ECFDF5', borderRadius: 8, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: '#6EE7B7' },
    coordsText:     { fontSize: 12, color: '#02a810', fontWeight: '600' },
    mapContainer:   { height: 250, borderRadius: 14, overflow: 'hidden', marginBottom: 20, borderWidth: 1, borderColor: '#eee' },
    checkboxRow:    { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
    checkbox:       { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#1A3A5C', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
    checkboxActive: { backgroundColor: '#02a810' },
    checkmark:      { color: '#fff', fontSize: 13, fontWeight: 'bold' },
    checkboxLabel:  { fontSize: 14, color: '#374151' },
    btnSave:        { backgroundColor: '#02a810', padding: 18, borderRadius: 12, alignItems: 'center', marginBottom: 40 },
    btnDisabled:    { opacity: 0.6 },
    btnText:        { color: 'white', fontWeight: 'bold', fontSize: 16 },
});