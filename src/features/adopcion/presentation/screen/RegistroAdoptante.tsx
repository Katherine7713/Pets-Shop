import { Adoptante } from '@/src/features/adopcion/domain/entities/Adoptante';
import { SupabaseAdopcionRepository } from '@/src/features/adopcion/infrastructure/repositories/SupabaseAdopcionRepository';
import { supabase } from '@/src/shared/infrastructure/client';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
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

type Experiencia = 'primera' | 'anterior' | 'actuales';

const EXPERIENCIA_OPTIONS: { value: Experiencia; label: string; icon: string }[] = [
    { value: 'primera', label: 'Primera vez',             icon: '🐾' },
    { value: 'anterior', label: 'Tuve mascotas antes',    icon: '🏠' },
    { value: 'actuales', label: 'Tengo mascotas actualmente', icon: '🐶' },
];

export default function RegistroAdoptante() {
    const router = useRouter();
    const { pet_id, refugio_id } = useLocalSearchParams<{ pet_id: string; refugio_id: string }>();
    const repo = new SupabaseAdopcionRepository();

    const [nombreCompleto, setNombreCompleto] = useState('');
    const [cedula, setCedula]                 = useState('');
    const [profesion, setProfesion]           = useState('');
    const [experiencia, setExperiencia]       = useState<Experiencia | null>(null);
    const [telefono, setTelefono]             = useState('');
    const [hogarDescripcion, setHogarDescripcion] = useState('');
    const [mensaje, setMensaje]               = useState('');
    const [aceptoCompromiso, setAceptoCompromiso] = useState(false);
    const [loading, setLoading]               = useState(false);

    const isValid =
        nombreCompleto.trim().length > 0 &&
        cedula.trim().length > 0 &&
        telefono.trim().length > 0 &&
        experiencia !== null &&
        aceptoCompromiso;

    const handleSubmit = async () => {
        if (!isValid) {
            Alert.alert(
                'Formulario incompleto',
                'Por favor completa todos los campos requeridos y acepta el compromiso.',
            );
            return;
        }

        setLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/(auth)/login' as any);
                return;
            }

            const adoptanteDto: Adoptante = {
                id: user.id,
                nombre_completo: nombreCompleto.trim(),
                cedula: cedula.trim(),
                profesion: profesion.trim() || undefined,
                experiencia: experiencia!,
                telefono: telefono.trim(),
                hogar_descripcion: hogarDescripcion.trim() || undefined,
                acepto_compromiso: aceptoCompromiso,
            };
            await repo.createAdoptante(adoptanteDto);

            await repo.createAdopcion({
                pet_id:    pet_id!,
                refugio_id: refugio_id!,
                message: mensaje.trim() || '¡Hola! Estoy muy interesado en adoptar a esta mascota.',
            });

            Alert.alert(
                '¡Solicitud enviada! 🐾',
                'Tu perfil y solicitud han sido registrados. El refugio revisará tu solicitud pronto.',
                [
                    {
                        text: 'Ver mis solicitudes',
                        onPress: () => router.replace('/(tabs)/mis-adopciones' as any),
                    },
                    {
                        text: 'Cerrar',
                        style: 'cancel',
                        onPress: () => router.back(),
                    },
                ],
            );
        } catch (error: any) {
            Alert.alert('Error', error.message ?? 'Ocurrió un error al enviar la solicitud.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: '#F8FAFC' }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color="#1A3A5C" />
                    </TouchableOpacity>
                    <View style={styles.headerTextContainer}>
                        <Text style={styles.headerTitle}>Solicitud de Adopción</Text>
                    </View>
                </View>

                <Text style={styles.sectionLabel}>Datos Personales</Text>

                <Field label="Nombre completo *">
                    <TextInput
                        style={styles.input}
                        value={nombreCompleto}
                        onChangeText={setNombreCompleto}
                        placeholder="Ej. María García López"
                        placeholderTextColor="#9CA3AF"
                        autoCapitalize="words"
                    />
                </Field>

                <Field label="Cédula de identidad *">
                    <TextInput
                        style={styles.input}
                        value={cedula}
                        onChangeText={setCedula}
                        placeholder="Ej. 1712345678"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="numeric"
                        maxLength={13}
                    />
                </Field>

                <Field label="Teléfono de contacto *">
                    <TextInput
                        style={styles.input}
                        value={telefono}
                        onChangeText={setTelefono}
                        placeholder="Ej. 0991234567"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="phone-pad"
                    />
                </Field>

                <Field label="Profesión u ocupación">
                    <TextInput
                        style={styles.input}
                        value={profesion}
                        onChangeText={setProfesion}
                        placeholder="Ej. Docente, Ingeniero, etc."
                        placeholderTextColor="#9CA3AF"
                        autoCapitalize="words"
                    />
                </Field>

                <Text style={styles.sectionLabel}>Experiencia</Text>

                <View style={styles.optionsRow}>
                    {EXPERIENCIA_OPTIONS.map((opt) => (
                        <TouchableOpacity
                            key={opt.value}
                            style={[styles.optionCard, experiencia === opt.value && styles.optionCardSelected]}
                            onPress={() => setExperiencia(opt.value)}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.optionIcon}>{opt.icon}</Text>
                            <Text style={[styles.optionLabel, experiencia === opt.value && styles.optionLabelSelected]}>
                                {opt.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.sectionLabel}>Más información</Text>

                <Field label="¿Cómo es tu hogar? (casa, apartamento, jardín...)">
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        value={hogarDescripcion}
                        onChangeText={setHogarDescripcion}
                        placeholder="Ej. Vivo en un apartamento de 80m², en el piso 3, con terraza..."
                        placeholderTextColor="#9CA3AF"
                        multiline
                        numberOfLines={3}
                        textAlignVertical="top"
                    />
                </Field>

                <Field label="¿Por qué quieres adoptar a esta mascota?">
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        value={mensaje}
                        onChangeText={setMensaje}
                        placeholder="Cuéntanos un poco sobre ti y por qué serías un buen hogar..."
                        placeholderTextColor="#9CA3AF"
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                    />
                </Field>

                <TouchableOpacity
                    style={styles.compromisoRow}
                    onPress={() => setAceptoCompromiso(!aceptoCompromiso)}
                    activeOpacity={0.8}
                >
                    <View style={[styles.checkbox, aceptoCompromiso && styles.checkboxChecked]}>
                        {aceptoCompromiso && <Ionicons name="checkmark" size={14} color="#fff" />}
                    </View>
                    <Text style={styles.compromisoText}>
                        Acepto el compromiso de adopción responsable y confirmo que la información
                        proporcionada es verídica.
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.botonEnviar, (!isValid || loading) && styles.botonDeshabilitado]}
                    onPress={handleSubmit}
                    disabled={!isValid || loading}
                    activeOpacity={0.85}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Ionicons name="paw" size={18} color="#fff" style={{ marginRight: 8 }} />
                            <Text style={styles.textoBoton}>Enviar Solicitud</Text>
                        </>
                    )}
                </TouchableOpacity>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}


function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <View style={styles.fieldContainer}>
            <Text style={styles.label}>{label}</Text>
            {children}
        </View>
    );
}


const styles = StyleSheet.create({
    container:          { padding: 20, paddingBottom: 48 },
    header:             { flexDirection: 'row', alignItems: 'center', marginBottom: 28, marginTop: 8 },
    backButton:         { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    headerTextContainer:{ flex: 1 },
    headerTitle:        { fontSize: 22, fontWeight: '800', color: '#1A3A5C' },

    sectionLabel:       { fontSize: 13, fontWeight: '700', color: '#02a810', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10, marginTop: 6 },
    fieldContainer:     { marginBottom: 14 },
    label:              { fontSize: 13, color: '#374151', fontWeight: '600', marginBottom: 6 },
    input:              { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#111827' },
    textArea:           { minHeight: 90, paddingTop: 12 },

    optionsRow:         { gap: 10 },
    optionCard:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, padding: 14, marginBottom: 2 },
    optionCardSelected: { borderColor: '#02a810', backgroundColor: '#EFF6FF' },
    optionIcon:         { fontSize: 22, marginRight: 12 },
    optionLabel:        { fontSize: 14, color: '#6B7280', fontWeight: '500', flex: 1 },
    optionLabelSelected:{ color: '#1D4ED8', fontWeight: '700' },

    compromisoRow:      { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FFF7ED', borderWidth: 1.5, borderColor: '#FED7AA', borderRadius: 12, padding: 14, marginTop: 20, marginBottom: 24 },
    checkbox:           { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center', marginRight: 12, marginTop: 1, flexShrink: 0, backgroundColor: '#fff' },
    checkboxChecked:    { backgroundColor: '#02a8106e', borderColor: '#02a810e0' },
    compromisoText:     { fontSize: 13, color: '#78350F', flex: 1, lineHeight: 20 },

    botonEnviar:        { backgroundColor: '#02a810', paddingVertical: 15, borderRadius: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
    botonDeshabilitado: { backgroundColor: '#02a81080' },
    textoBoton:         { color: '#fff', fontWeight: '800', fontSize: 16 },

    verSolicitudesBtn:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 16, paddingVertical: 12 },
    verSolicitudesText: { fontSize: 14, color: '#02a810', fontWeight: '600' },
});