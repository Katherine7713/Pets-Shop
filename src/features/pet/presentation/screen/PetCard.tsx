import { CheckAdoptanteUseCase, CreateAdopcionUseCase } from '@/src/features/adopcion/application/use-cases/AdopcionUseCases';
import { SupabaseAdopcionRepository } from '@/src/features/adopcion/infrastructure/repositories/SupabaseAdopcionRepository';
import { useAuthStore } from '@/src/features/auth/presentation/store/authStore';
import { useRefugioNombre } from '@/src/features/refugio/presentation/hooks/UseRefugioNombre';
import { supabase } from '@/src/shared/infrastructure/client';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { PetCardProps } from '../../domain/entities/Pet';

export default function PetCard({ item, onDelete }: PetCardProps) {
    const router   = useRouter();
    const user     = useAuthStore((s) => s.user);
    const esRefugio = user?.rol === 'refugio';
    const refugioNombre = useRefugioNombre(item.refugio_id);
    const canEdit  = user?.rol === 'refugio';
    const pendingAdopcion = useRef<{ pet_id: string; refugio_id: string } | null>(null);
    const [adoptionSent, setAdoptionSent] = useState(false);

    const repo            = useMemo(() => new SupabaseAdopcionRepository(), []);
    const checkAdoptanteUC = useMemo(() => new CheckAdoptanteUseCase(repo), [repo]);
    const createAdopcionUC = useMemo(() => new CreateAdopcionUseCase(repo), [repo]);

    useFocusEffect(
        useCallback(() => {
            const pending = pendingAdopcion.current;
            if (!pending) return;

            (async () => {
                const { data: { user: su } } = await supabase.auth.getUser();
                if (!su) return;

                try {
                    const isRegistered = await checkAdoptanteUC.execute(su.id);
                    if (!isRegistered) return; // aún no completó el formulario
                    pendingAdopcion.current = null;
                    setAdoptionSent(true);
                } catch (_) {
                    pendingAdopcion.current = null;
                }
            })();
        }, [checkAdoptanteUC]),
    );

    const handleDelete = () => {
        Alert.alert(
            'Eliminar mascota',
            `¿Estás seguro de que deseas eliminar "${item.name}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Eliminar', style: 'destructive', onPress: () => onDelete?.(item.id) },
            ],
        );
    };

    const handleAdoption = async () => {
        const { data: { user: supabaseUser } } = await supabase.auth.getUser();
        if (!supabaseUser) return router.push('/(auth)/login' as any);

        try {
            const isRegistered = await checkAdoptanteUC.execute(supabaseUser.id);

            if (!isRegistered) {
                pendingAdopcion.current = { pet_id: item.id, refugio_id: item.refugio_id };
                return router.push({
                    pathname: '/(pet)/pet/RegistrarAdoptante' as any,
                    params: { pet_id: item.id, refugio_id: item.refugio_id },
                });
            }

            await createAdopcionUC.execute({
                pet_id:    item.id,
                refugio_id: item.refugio_id,
                message:   '¡Hola! Estoy muy interesado en adoptar a esta mascota.',
            });

            setAdoptionSent(true);
            Alert.alert(
                '¡Solicitud enviada! 🐾',
                'Tu solicitud ha sido registrada. El refugio se pondrá en contacto contigo pronto.',
                [
                    {
                        text: 'Ver mis solicitudes',
                        onPress: () => router.push('/(tabs)/Adopcion' as any),
                    },
                    { text: 'OK', style: 'cancel' },
                ],
            );
        } catch (error: any) {
            Alert.alert('Error', error.message ?? 'No se pudo enviar la solicitud.');
        }
    };

    const isAdopted = item.status === 'adopted' || adoptionSent;
    const canAdopt  = !esRefugio;

    const renderRightActions = () => (
        <TouchableOpacity style={styles.swipeDelete} onPress={handleDelete} activeOpacity={0.8}>
            <Ionicons name="trash-outline" size={22} color="#fff" />
            <Text style={styles.swipeDeleteText}>Eliminar</Text>
        </TouchableOpacity>
    );

    return (
        <Swipeable renderRightActions={canEdit && onDelete ? renderRightActions : undefined}>
            <TouchableOpacity
                style={styles.tarjeta}
                onPress={() => canEdit && router.push(`/(pet)/pet/EditPet?id=${item.id}` as any)}
                activeOpacity={canEdit ? 0.8 : 1}
            >
                {item.image_url ? (
                    <Image source={{ uri: item.image_url }} style={styles.imagen} />
                ) : (
                    <View style={styles.imagenPlaceholder}>
                        <Ionicons name="paw-outline" size={40} color="#D1D5DB" />
                    </View>
                )}

                {isAdopted && (
                    <View style={styles.adoptedBadge}>
                        <Ionicons name="heart" size={12} color="#fff" />
                        <Text style={styles.adoptedBadgeText}>Adoptado</Text>
                    </View>
                )}

                <View style={styles.header}>
                    <Text style={styles.titulo} numberOfLines={1}>{item.name}</Text>
                </View>

                <Text style={styles.subtitulo}>
                    {item.species}{item.breed ? ` • ${item.breed}` : ''}
                </Text>

                <View style={styles.personalityBadge}>
                    <Ionicons size={12} color="#8d5409" />
                    <Text style={styles.personalityText}>{item.personality}</Text>
                </View>

                {refugioNombre && (
                    <View style={styles.refugioBadge}>
                        <Ionicons name="home-outline" size={12} color="#0D9488" />
                        <Text style={styles.refugioText}>{refugioNombre}</Text>
                    </View>
                )}

                <View style={styles.footer}>
                    {item.age != null && (
                        <View style={styles.infoBadge}>
                            <Ionicons name="calendar-outline" size={14} color="#6B7280" />
                            <Text style={styles.textoFooter}>{item.age} {item.age_unit}</Text>
                        </View>
                    )}
                    {item.size && (
                        <View style={[styles.infoBadge, { marginLeft: 12 }]}>
                            <Text style={styles.textoFooter}>Tamaño: {item.size}</Text>
                        </View>
                    )}
                </View>

                {canAdopt && (
                    <TouchableOpacity
                        style={[styles.botonAdoptar, isAdopted && styles.botonDeshabilitado]}
                        onPress={handleAdoption}
                        disabled={isAdopted}
                        activeOpacity={0.85}
                    >
                        <Ionicons
                            name={isAdopted ? 'heart' : 'heart-outline'}
                            size={16}
                            color="#fff"
                            style={{ marginRight: 6 }}
                        />
                        <Text style={styles.textoBoton}>
                            {isAdopted ? 'Solicitud enviada' : 'Solicitar Adopción'}
                        </Text>
                    </TouchableOpacity>
                )}
            </TouchableOpacity>
        </Swipeable>
    );
}

const styles = StyleSheet.create({
    tarjeta:          { backgroundColor: '#FFFFFF', borderRadius: 24, marginHorizontal: 16, marginVertical: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5, borderWidth: 1, borderColor: '#F3F4F6' },
    imagen:           { width: '100%', height: 180, resizeMode: 'cover', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    imagenPlaceholder:{ width: '100%', height: 180, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    adoptedBadge:     { position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: '#10B981', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, gap: 4 },
    adoptedBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
    header:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16 },
    titulo:           { fontSize: 20, fontWeight: '800', color: '#1A3A5C', flex: 1 },
    subtitulo:        { fontSize: 14, color: '#6B7280', marginTop: 4, fontWeight: '500', paddingHorizontal: 20 },
    footer:           { flexDirection: 'row', alignItems: 'center', marginTop: 16, paddingHorizontal: 20 },
    infoBadge:        { flexDirection: 'row', alignItems: 'center' },
    textoFooter:      { fontSize: 13, color: '#6B7280', marginLeft: 6 },
    botonAdoptar:     { margin: 20, backgroundColor: '#3B82F6', paddingVertical: 13, borderRadius: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
    botonDeshabilitado:{ backgroundColor: '#9CA3AF' },
    textoBoton:       { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
    refugioBadge:     { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginHorizontal: 20, backgroundColor: '#F0FDFA', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, gap: 5, borderWidth: 1, borderColor: '#99F6E4' },
    refugioText:      { fontSize: 12, color: '#0D9488', fontWeight: '600' },
    personalityBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 5, marginHorizontal: 20, backgroundColor: 'rgb(248, 233, 220)', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, gap: 5, borderWidth: 1, borderColor: '#8d5409' },
    personalityText:  { fontSize: 12, color: '#8d5409', fontWeight: '600' },
    swipeDelete:      { backgroundColor: '#EF4444', justifyContent: 'center', alignItems: 'center', width: 80, borderRadius: 24, marginVertical: 8, marginRight: 16, gap: 4 },
    swipeDeleteText:  { color: '#fff', fontSize: 12, fontWeight: '700' },
});