import { GetMyAdopcionesUseCase, GetRefugioAdopcionesUseCase, UpdateAdopcionStatusUseCase } from '@/src/features/adopcion/application/use-cases/AdopcionUseCases';
import { Adopcion, AdopcionStatus } from '@/src/features/adopcion/domain/entities/Adopcion';
import { SupabaseAdopcionRepository } from '@/src/features/adopcion/infrastructure/repositories/SupabaseAdopcionRepository';
import { useAuthStore } from '@/src/features/auth/presentation/store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const STATUS_CONFIG: Record<
    AdopcionStatus,
    { label: string; color: string; bg: string; icon: keyof typeof Ionicons.glyphMap }
> = {
    pendiente: { label: 'Pendiente', color: '#D97706', bg: '#FEF3C7', icon: 'time-outline' },
    aceptado:  { label: 'Aceptado',  color: '#059669', bg: '#D1FAE5', icon: 'checkmark-circle-outline' },
    denegado:  { label: 'Denegado',  color: '#DC2626', bg: '#FEE2E2', icon: 'close-circle-outline' },
};

function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' });
}

function InfoRow({
    icon, label, value, lines = 1, accent = false,
}: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value: string;
    lines?: number;
    accent?: boolean;
}) {
    return (
        <View style={styles.infoRow}>
            <Ionicons name={icon} size={15} color={accent ? '#DC2626' : '#6B7280'} style={{ marginTop: 1 }} />
            <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={[styles.infoValue, accent && { color: '#DC2626' }]} numberOfLines={lines}>
                    {value}
                </Text>
            </View>
        </View>
    );
}

interface RechazarModalProps {
    visible: boolean;
    onConfirm: (razon: string) => void;
    onCancel: () => void;
    loading: boolean;
}

function RechazarModal({ visible, onConfirm, onCancel, loading }: RechazarModalProps) {
    const [razon, setRazon] = useState('');

    const handleConfirm = () => {
        if (!razon.trim()) {
            Alert.alert('Campo requerido', 'Por favor escribe el motivo del rechazo.');
            return;
        }
        onConfirm(razon.trim());
        setRazon('');
    };

    const handleCancel = () => {
        setRazon('');
        onCancel();
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={handleCancel}>
            <View style={styles.modalOverlay}>
                <View style={styles.modalBox}>
                    <View style={styles.modalIconRow}>
                        <View style={styles.modalIconWrapper}>
                            <Ionicons name="close-circle" size={28} color="#DC2626" />
                        </View>
                    </View>
                    <Text style={styles.modalTitle}>Motivo de rechazo</Text>
                    <Text style={styles.modalSubtitle}>
                        Explica brevemente por qué se rechaza esta solicitud.
                    </Text>
                    <TextInput
                        style={styles.modalInput}
                        value={razon}
                        onChangeText={setRazon}
                        placeholder="Ej. El solicitante no cumple con los requisitos..."
                        placeholderTextColor="#9CA3AF"
                        multiline
                        numberOfLines={3}
                        textAlignVertical="top"
                        autoFocus
                    />
                    <View style={styles.modalBtnRow}>
                        <TouchableOpacity style={styles.modalBtnCancel} onPress={handleCancel} activeOpacity={0.8}>
                            <Text style={styles.modalBtnCancelText}>Cancelar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modalBtnConfirm, loading && { opacity: 0.6 }]}
                            onPress={handleConfirm}
                            disabled={loading}
                            activeOpacity={0.85}
                        >
                            {loading
                                ? <ActivityIndicator color="#fff" size="small" />
                                : <Text style={styles.modalBtnConfirmText}>Rechazar</Text>
                            }
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

interface AdopcionCardProps {
    item: Adopcion & { pet?: { name: string; species: string }; adoptante?: { nombre_completo: string } };
    esRefugio: boolean;
    onAceptar?: (id: string) => void;
    onRechazar?: (id: string) => void;
    updatingId: string | null;
}

function AdopcionCard({ item, esRefugio, onAceptar, onRechazar, updatingId }: AdopcionCardProps) {
    const cfg = STATUS_CONFIG[item.status];
    const isUpdating = updatingId === item.id;
    const isPendiente = item.status === 'pendiente';

    return (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={styles.petIconWrapper}>
                    <Text style={styles.petEmoji}>🐾</Text>
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.petName} numberOfLines={1}>
                        {(item as any).pet?.name ?? 'Mascota'}
                    </Text>
                    <Text style={styles.petSpecies}>
                        {(item as any).pet?.species ?? '—'}
                    </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
                    <Ionicons name={cfg.icon} size={13} color={cfg.color} style={{ marginRight: 4 }} />
                    <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            <InfoRow icon="calendar-outline" label="Fecha" value={formatDate(item.created_at)} />

            {esRefugio && (item as any).adoptante?.nombre_completo && (
                <InfoRow
                    icon="person-outline"
                    label="Solicitante"
                    value={(item as any).adoptante.nombre_completo}
                />
            )}

            {item.message ? (
                <InfoRow icon="chatbubble-ellipses-outline" label="Mensaje" value={item.message} lines={2} />
            ) : null}

            {item.status === 'denegado' && item.razon_rechazo ? (
                <InfoRow icon="alert-circle-outline" label="Motivo rechazo" value={item.razon_rechazo} lines={2} accent />
            ) : null}

            {esRefugio && isPendiente && (
                <View style={styles.actionRow}>
                    <TouchableOpacity
                        style={[styles.btnRechazar, isUpdating && { opacity: 0.5 }]}
                        onPress={() => onRechazar?.(item.id)}
                        disabled={isUpdating}
                        activeOpacity={0.85}
                    >
                        {isUpdating
                            ? <ActivityIndicator color="#DC2626" size="small" />
                            : <>
                                <Ionicons name="close-circle-outline" size={16} color="#DC2626" style={{ marginRight: 5 }} />
                                <Text style={styles.btnRechazarText}>Rechazar</Text>
                            </>
                        }
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.btnAceptar, isUpdating && { opacity: 0.5 }]}
                        onPress={() => onAceptar?.(item.id)}
                        disabled={isUpdating}
                        activeOpacity={0.85}
                    >
                        {isUpdating
                            ? <ActivityIndicator color="#fff" size="small" />
                            : <>
                                <Ionicons name="checkmark-circle-outline" size={16} color="#fff" style={{ marginRight: 5 }} />
                                <Text style={styles.btnAceptarText}>Aceptar</Text>
                            </>
                        }
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}


function EmptyState({ onPress }: { onPress: () => void }) {
    return (
        <View style={styles.emptyWrapper}>
            <Text style={styles.emptyTitle}>Sin solicitudes aún</Text>
            <Text style={styles.emptySubtitle}>
                Cuando envíes una solicitud de adopción aparecerá aquí.
            </Text>
            <TouchableOpacity style={styles.emptyButton} onPress={onPress} activeOpacity={0.85}>
                <Text style={styles.emptyButtonText}>Explorar mascotas</Text>
            </TouchableOpacity>
        </View>
    );
}

export default function MisAdopciones() {
    const router   = useRouter();
    const user     = useAuthStore((s) => s.user);
    const esRefugio = user?.rol === 'refugio';

    const [adopciones, setAdopciones]   = useState<Adopcion[]>([]);
    const [loading, setLoading]         = useState(true);
    const [refreshing, setRefreshing]   = useState(false);
    const [updatingId, setUpdatingId]   = useState<string | null>(null);

    const [rechazarModalVisible, setRechazarModalVisible] = useState(false);
    const [rechazarTargetId, setRechazarTargetId]         = useState<string | null>(null);
    const [rechazarLoading, setRechazarLoading]           = useState(false);

    const repo          = useMemo(() => new SupabaseAdopcionRepository(), []);
    const getMisUC      = useMemo(() => new GetMyAdopcionesUseCase(repo), [repo]);
    const updateStatusUC = useMemo(() => new UpdateAdopcionStatusUseCase(repo), [repo]);

    const load = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const data = await getMisUC.execute();
            setAdopciones(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [getMisUC]);

    useEffect(() => { load(); }, [load]);

    const onRefresh = () => { setRefreshing(true); load(true); };

    const handleAceptar = (id: string) => {
        Alert.alert(
            'Aceptar solicitud',
            '¿Confirmas que deseas aceptar esta solicitud de adopción?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Aceptar',
                    onPress: async () => {
                        setUpdatingId(id);
                        try {
                            await updateStatusUC.execute(id, { status: 'aceptado' });
                            setAdopciones(prev =>
                                prev.map(a => a.id === id ? { ...a, status: 'aceptado' } : a),
                            );
                        } catch (e: any) {
                            Alert.alert('Error', e.message ?? 'No se pudo actualizar.');
                        } finally {
                            setUpdatingId(null);
                        }
                    },
                },
            ],
        );
    };

    const handleRechazar = (id: string) => {
        setRechazarTargetId(id);
        setRechazarModalVisible(true);
    };

    const handleConfirmRechazar = async (razon: string) => {
        if (!rechazarTargetId) return;
        setRechazarLoading(true);
        try {
            await updateStatusUC.execute(rechazarTargetId, { status: 'denegado', razon_rechazo: razon });
            setAdopciones(prev =>
                prev.map(a =>
                    a.id === rechazarTargetId ? { ...a, status: 'denegado', razon_rechazo: razon } : a,
                ),
            );
            setRechazarModalVisible(false);
            setRechazarTargetId(null);
        } catch (e: any) {
            Alert.alert('Error', e.message ?? 'No se pudo rechazar.');
        } finally {
            setRechazarLoading(false);
        }
    };

    const counts = {
        pendiente: adopciones.filter(a => a.status === 'pendiente').length,
        aceptado:  adopciones.filter(a => a.status === 'aceptado').length,
        denegado:  adopciones.filter(a => a.status === 'denegado').length,
    };

    return (
        <View style={styles.screen}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={21} color="#1A3A5C" />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <Text style={styles.headerTitle}>
                        {esRefugio ? 'Solicitudes recibidas' : 'Mis Adopciones'}
                    </Text>
                    <Text style={styles.headerSub}>
                        {adopciones.length} solicitud{adopciones.length !== 1 ? 'es' : ''}
                    </Text>
                </View>
            </View>
            {adopciones.length > 0 && (
                <View style={styles.pillRow}>
                    {(['pendiente', 'aceptado', 'denegado'] as AdopcionStatus[]).map(s => {
                        const c = STATUS_CONFIG[s];
                        return (
                            <View key={s} style={[styles.pill, { backgroundColor: c.bg }]}>
                                <Text style={[styles.pillCount, { color: c.color }]}>{counts[s]}</Text>
                                <Text style={[styles.pillLabel, { color: c.color }]}>{c.label}</Text>
                            </View>
                        );
                    })}
                </View>
            )}

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#02a810" />
                </View>
            ) : adopciones.length === 0 ? (
                <EmptyState onPress={() => router.replace('/(tabs)/' as any)} />
            ) : (
                <FlatList
                    data={adopciones}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => (
                        <AdopcionCard
                            item={item as any}
                            esRefugio={esRefugio}
                            onAceptar={handleAceptar}
                            onRechazar={handleRechazar}
                            updatingId={updatingId}
                        />
                    )}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#02a810"
                            colors={['#02a810']}
                        />
                    }
                />
            )}
            <RechazarModal
                visible={rechazarModalVisible}
                onConfirm={handleConfirmRechazar}
                onCancel={() => { setRechazarModalVisible(false); setRechazarTargetId(null); }}
                loading={rechazarLoading}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen:         { flex: 1, backgroundColor: '#F8FAFC' },
    header:         { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 46, paddingBottom: 12 },
    backBtn:        { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    headerTitle:    { fontSize: 22, fontWeight: '800', color: '#1A3A5C' },
    headerSub:      { fontSize: 13, color: '#6B7280', marginTop: 1 },
    pillRow:        { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 12 },
    pill:           { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    pillCount:      { fontSize: 14, fontWeight: '800' },
    pillLabel:      { fontSize: 12, fontWeight: '600' },
    list:           { paddingHorizontal: 20, paddingBottom: 40, gap: 14 },
    card:           { backgroundColor: '#fff', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
    cardHeader:     { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    petIconWrapper: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    petEmoji:       { fontSize: 22 },
    petName:        { fontSize: 16, fontWeight: '700', color: '#111827' },
    petSpecies:     { fontSize: 12, color: '#6B7280', marginTop: 2, textTransform: 'capitalize' },
    badge:          { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20 },
    badgeText:      { fontSize: 12, fontWeight: '700' },
    divider:        { height: 1, backgroundColor: '#F3F4F6', marginBottom: 12 },
    infoRow:        { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
    infoLabel:      { fontSize: 11, color: '#9CA3AF', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3 },
    infoValue:      { fontSize: 13, color: '#374151', fontWeight: '500', marginTop: 1 },
    actionRow:          { flexDirection: 'row', gap: 10, marginTop: 14 },
    btnAceptar:         { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#02a810', paddingVertical: 11, borderRadius: 12 },
    btnAceptarText:     { color: '#fff', fontWeight: '700', fontSize: 14 },
    btnRechazar:        { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FEE2E2', paddingVertical: 11, borderRadius: 12, borderWidth: 1.5, borderColor: '#FECACA' },
    btnRechazarText:    { color: '#DC2626', fontWeight: '700', fontSize: 14 },
    modalOverlay:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
    modalBox:           { backgroundColor: '#fff', borderRadius: 20, padding: 24, width: '100%', maxWidth: 400 },
    modalIconRow:       { alignItems: 'center', marginBottom: 12 },
    modalIconWrapper:   { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center' },
    modalTitle:         { fontSize: 18, fontWeight: '800', color: '#111827', textAlign: 'center', marginBottom: 6 },
    modalSubtitle:      { fontSize: 13, color: '#6B7280', textAlign: 'center', marginBottom: 16, lineHeight: 19 },
    modalInput:         { backgroundColor: '#F9FAFB', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#111827', minHeight: 80 },
    modalBtnRow:        { flexDirection: 'row', gap: 10, marginTop: 20 },
    modalBtnCancel:     { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, borderColor: '#E5E7EB', alignItems: 'center' },
    modalBtnCancelText: { color: '#374151', fontWeight: '700', fontSize: 14 },
    modalBtnConfirm:    { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#DC2626', alignItems: 'center' },
    modalBtnConfirmText:{ color: '#fff', fontWeight: '700', fontSize: 14 },
    center:         { flex: 1, alignItems: 'center', justifyContent: 'center' },
    emptyWrapper:   { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
    emptyEmoji:     { fontSize: 64, marginBottom: 16 },
    emptyTitle:     { fontSize: 20, fontWeight: '800', color: '#1A3A5C', marginBottom: 8 },
    emptySubtitle:  { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 21, marginBottom: 24 },
    emptyButton:    { backgroundColor: '#02a810', paddingHorizontal: 28, paddingVertical: 13, borderRadius: 14 },
    emptyButtonText:{ color: '#fff', fontWeight: '800', fontSize: 15 },
});