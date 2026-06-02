import { useAuthStore } from '@/src/features/auth/presentation/store/authStore';
import { useAvailablePets } from '@/src/features/pet/presentation/hooks/UsePets';
import PetCard from '@/src/features/pet/presentation/screen/PetCard';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const FILTROS = ['Todas', 'Perro', 'Gato', 'Ave'];

export default function HomeScreen() {
    const router = useRouter();
    const { pets, isLoading, deletePet } = useAvailablePets();
    const user = useAuthStore((s) => s.user);
    const [search, setSearch] = useState('');
    const [filtro, setFiltro] = useState('Todas');
    const esRefugio = user?.rol === 'refugio';

    const petsFiltradas = pets.filter((p) => {
        const coincideBusqueda = p.name.toLowerCase().includes(search.toLowerCase()) || p.breed?.toLowerCase().includes(search.toLowerCase());
        const coincideFiltro = filtro === 'Todas' || p.species?.toLowerCase() === filtro.toLowerCase();
        return coincideBusqueda && coincideFiltro;
    });

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#1A3A5C" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.searchRow}>
                <View style={styles.searchBox}>
                    <Ionicons name="search-outline" size={18} color="#9CA3AF" style={{ marginRight: 8 }} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Buscar por raza o nombre..."
                        placeholderTextColor="#9CA3AF"
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
                {esRefugio && (
                    <TouchableOpacity style={styles.addButton} onPress={() => router.push('/(pet)/pet/RegistrarPet' as any)} activeOpacity={0.8}>
                        <Ionicons name="add" size={24} color="#fff" />
                    </TouchableOpacity>
                )}
            </View>

            <View style={styles.filtrosRow}>
                {FILTROS.map((f) => (
                    <TouchableOpacity
                        key={f}
                        style={[styles.filtroChip, filtro === f && styles.filtroChipActivo]}
                        onPress={() => setFiltro(f)}
                        activeOpacity={0.8}
                    >
                        <Text style={[styles.filtroTexto, filtro === f && styles.filtroTextoActivo]}>{f}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {!petsFiltradas.length ? (
                <View style={styles.emptyWrapper}>
                    <Text style={styles.emptyTitle}>Sin mascotas aún</Text>
                    <Text style={styles.emptySubtitle}>
                        Cuando se crean mascotas aparecerá aquí.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={petsFiltradas}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 24 }}
                    renderItem={({ item }) => (
                        <PetCard
                            item={item}
                            onDelete={esRefugio ? deletePet : undefined}
                        />
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F0FDFA' },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0FDFA' },
    emptyText: { fontSize: 16, color: '#6B7280' },
    searchRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 10, gap: 10 },
    searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
    searchInput: { flex: 1, fontSize: 14, color: '#1A3A5C' },
    addButton: { backgroundColor: '#3B82F6', borderRadius: 14, width: 46, height: 46, alignItems: 'center', justifyContent: 'center', elevation: 3 },
    filtrosRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 },
    filtroChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#E0F2FE' },
    filtroChipActivo: { backgroundColor: '#0F766E' },
    filtroTexto: { fontSize: 13, fontWeight: '600', color: '#0F766E' },
    filtroTextoActivo: { color: '#fff' },
    emptyWrapper:   { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
    emptyTitle:     { fontSize: 20, fontWeight: '800', color: '#1A3A5C', marginBottom: 8 },
    emptySubtitle:  { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 21, marginBottom: 24 }
});