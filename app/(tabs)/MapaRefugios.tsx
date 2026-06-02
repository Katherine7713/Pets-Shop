import { Refugio } from '@/src/features/refugio/domain/entities/Refugio';
import { useAvailableRefugios } from '@/src/features/refugio/presentation/hooks/UseRefugio';
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

export default function MapaRefugiosScreen() {
    const { refugios, isLoading } = useAvailableRefugios();
    const webviewRef = useRef<WebView>(null);

    useEffect(() => {
        if (!isLoading && refugios.length > 0 && webviewRef.current) {
            const validRefugios = refugios
                .filter((r: Refugio) => r.latitud && r.longitud)
                .map((r: Refugio) => ({
                    lat: Number(r.latitud),
                    lng: Number(r.longitud),
                    nombre: r.nombre,
                    direccion: r.direccion ?? '',
                    email: r.email ?? '',
                    telefono: r.telefono ?? '',
                }));

            const js = `addRefugioMarkers(${JSON.stringify(validRefugios)}); true;`;
            webviewRef.current.injectJavaScript(js);
        }
    }, [isLoading, refugios]);

    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
            <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
            <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
            <style>
                html, body { height: 100%; margin: 0; padding: 0; background: #F0FDFA; }
                #map { height: 100vh; width: 100vw; }
                .custom-popup .leaflet-popup-content-wrapper {
                    background: #fff;
                    border-radius: 12px;
                    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
                    border: none;
                }
                .custom-popup .leaflet-popup-tip { background: #fff; }
                .popup-title { font-size: 15px; font-weight: 700; color: #1A3A5C; margin-bottom: 4px; }
                .popup-row  { font-size: 13px; color: #6B7280; margin-top: 2px; }
            </style>
        </head>
        <body>
            <div id="map"></div>
            <script>
                var map = L.map('map', { zoomControl: true }).setView([-0.1807, -78.4678], 13);

                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap',
                    maxZoom: 19
                }).addTo(map);

                var refugioIcon = L.divIcon({
                    className: '',
                    html: '<div style="background:#0F766E;width:14px;height:14px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>',
                    iconSize: [20, 20],
                    iconAnchor: [10, 10],
                    popupAnchor: [0, -12]
                });

                function addRefugioMarkers(refugios) {
                    var bounds = [];
                    refugios.forEach(function(r) {
                        var popup = '<div class="popup-title">' + r.nombre + '</div>';
                        if (r.direccion) popup += '<div class="popup-row">📍 ' + r.direccion + '</div>';
                        if (r.email)    popup += '<div class="popup-row">✉️ ' + r.email + '</div>';
                        if (r.telefono) popup += '<div class="popup-row">📞 ' + r.telefono + '</div>';

                        L.marker([r.lat, r.lng], { icon: refugioIcon })
                            .addTo(map)
                            .bindPopup(popup, { className: 'custom-popup', maxWidth: 240 });

                        bounds.push([r.lat, r.lng]);
                    });

                    if (bounds.length > 0) {
                        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
                    }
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
            <WebView
                ref={webviewRef}
                source={{ html: htmlContent }}
                style={{ flex: 1 }}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                onLoadEnd={() => {
                    const validRefugios = refugios
                        .filter((r: Refugio) => r.latitud && r.longitud)
                        .map((r: Refugio) => ({
                            lat: Number(r.latitud),
                            lng: Number(r.longitud),
                            nombre: r.nombre,
                            direccion: r.direccion ?? '',
                            email: r.email ?? '',
                            telefono: r.telefono ?? '',
                        }));
                    if (validRefugios.length > 0) {
                        const js = `addRefugioMarkers(${JSON.stringify(validRefugios)}); true;`;
                        webviewRef.current?.injectJavaScript(js);
                    }
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    centered:  { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0FDFA' },
});