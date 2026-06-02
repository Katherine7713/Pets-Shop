import { useAuthStore } from '@/src/features/auth/presentation/store/authStore';
import { Refugio } from '@/src/features/refugio/domain/entities/Refugio';
import { useAvailableRefugios, useRefugio } from '@/src/features/refugio/presentation/hooks/UseRefugio';
import RefugioCard from '@/src/features/refugio/presentation/screen/RefugioCard';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    ActivityIndicator, FlatList, StyleSheet, Text,
    TextInput, TouchableOpacity, View
} from 'react-native';
import { WebView } from 'react-native-webview';

export default function RefugioScreen() {
    const router = useRouter();
    const { refugios, isLoading } = useAvailableRefugios();
    const { deleteRefugio } = useRefugio();
    const user = useAuthStore((s) => s.user);
    const webviewRef = useRef<WebView>(null);
    const [search, setSearch] = useState('');
    const [mapaListo, setMapaListo] = useState(false);
    const esRefugio = user?.rol === 'refugio';
    const yaRegistrado = refugios.some((r: Refugio) => r.id === user?.id);


    const refugiosFiltrados = refugios.filter((r: Refugio) =>
        r.nombre.toLowerCase().includes(search.toLowerCase()) ||
        r.direccion?.toLowerCase().includes(search.toLowerCase()) ||
        r.email?.toLowerCase().includes(search.toLowerCase())
    );

    const handleMarkerFocus = (r: Refugio) => {
        if (r.latitud && r.longitud) {
            const js = `focusMarker(${Number(r.latitud)}, ${Number(r.longitud)}); true;`;
            webviewRef.current?.injectJavaScript(js);
        }
    };
    const handleMapaListo = () => {
        const validos = refugios
            .filter((r: Refugio) => r.latitud && r.longitud)
            .map((r: Refugio) => ({
                lat: Number(r.latitud),
                lng: Number(r.longitud),
                nombre: r.nombre,
                direccion: r.direccion ?? '',
            }));
        if (validos.length > 0) {
            const js = `addMarkers(${JSON.stringify(validos)}); true;`;
            webviewRef.current?.injectJavaScript(js);
        }
        setMapaListo(true);
    };

    const htmlMapa = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
            <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
            <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
            <style>
                html, body { height: 100%; margin: 0; padding: 0; }
                #map { height: 100%; width: 100%; }
                .leaflet-popup-content-wrapper {
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.15);
                }
                .popup-title { font-weight: 700; color: #1A3A5C; font-size: 13px; }
                .popup-dir   { color: #6B7280; font-size: 12px; margin-top: 2px; }
            </style>
        </head>
        <body>
            <div id="map"></div>
            <script>
                var map = L.map('map', { zoomControl: false }).setView([-0.1807, -78.4678], 13);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap', maxZoom: 19
                }).addTo(map);

                var icon = L.divIcon({
                    className: '',
                    html: '<div style="background:#0F766E;width:12px;height:12px;border-radius:50%;border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.3);"></div>',
                    iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -12]
                });

                function addMarkers(refugios) {
                    var bounds = [];
                    refugios.forEach(function(r) {
                        var popup = '<div class="popup-title">' + r.nombre + '</div>';
                        if (r.direccion) popup += '<div class="popup-dir">📍 ' + r.direccion + '</div>';
                        L.marker([r.lat, r.lng], { icon: icon })
                            .addTo(map)
                            .bindPopup(popup, { maxWidth: 200 });
                        bounds.push([r.lat, r.lng]);
                    });
                    if (bounds.length > 1) {
                        map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
                    } else if (bounds.length === 1) {
                        map.setView(bounds[0], 14);
                    }
                }

                function focusMarker(lat, lng) {
                    map.flyTo([lat, lng], 16, { duration: 0.8 });
                }
            </script>
        </body>
        </html>
    `;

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
                        placeholder="Buscar por nombre, dirección o email..."
                        placeholderTextColor="#9CA3AF"
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
                {esRefugio && !yaRegistrado && (
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={() => router.push('/(refugio)/refugio/RegistrarR' as any)}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="add" size={24} color="#fff" />
                    </TouchableOpacity>
                )}
            </View>

            <FlatList
                data={refugiosFiltrados}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 24, paddingHorizontal: 16 }}
                ListHeaderComponent={
                    <>
                        <View style={styles.contenedorMapa}>
                            <WebView
                                ref={webviewRef}
                                source={{ html: htmlMapa }}
                                style={{ flex: 1 }}
                                javaScriptEnabled
                                domStorageEnabled
                                onLoadEnd={handleMapaListo}
                            />
                        </View>

                        {!refugiosFiltrados.length && (
                            <View style={styles.centered}>
                                <Text style={styles.emptyText}>No hay refugios disponibles</Text>
                            </View>
                        )}
                    </>
                }
                renderItem={({ item }) => (
                    <RefugioCard
                        refugio={item}
                        onPress={() => handleMarkerFocus(item)}
                        onDelete={esRefugio ? (id) => deleteRefugio(id) : undefined}
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container:      { flex: 1, backgroundColor: '#F0FDFA' },
    centered:       { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 40 },
    emptyText:      { fontSize: 16, color: '#6B7280' },
    searchRow:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 10, gap: 10 },
    searchBox:      { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
    searchInput:    { flex: 1, fontSize: 14, color: '#1A3A5C' },
    addButton:      { backgroundColor: '#3B82F6', borderRadius: 14, width: 46, height: 46, alignItems: 'center', justifyContent: 'center', elevation: 3 },
    contenedorMapa: { height: 220, marginBottom: 12, borderRadius: 24, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
});