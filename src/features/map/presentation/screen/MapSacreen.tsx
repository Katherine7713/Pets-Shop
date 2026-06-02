import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useMap } from '../hook/useMap';

export default function MapScreen({ espacioLocation, onLocationSelect }: any) {
    const { userLocation } = useMap();
    const webviewRef = useRef<WebView>(null);

    useEffect(() => {
        if (webviewRef.current && userLocation) {
            const js = `updateMapPositions(${espacioLocation?.lat || 0}, ${espacioLocation?.lng || 0}, ${userLocation.lat}, ${userLocation.lng}); true;`;
            webviewRef.current.injectJavaScript(js);
        }
    }, [userLocation, espacioLocation]);

    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
            <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
            <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
            <style>
                html, body { height: 100%; margin: 0; padding: 0; }
                #map { height: 100vh; width: 100vw; }
            </style>
        </head>
        <body>
            <div id="map"></div>
            <script>
                var quitoLat = -0.1807;
                var quitoLng = -78.4678;
                var map = L.map('map').setView([quitoLat, quitoLng], 14);

                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap'
                }).addTo(map);

                var targetMarker = L.marker([quitoLat, quitoLng]).addTo(map);
                var userMarker = null;
                var routeLine = null;

                map.on('click', function(e) {
                    var lat = e.latlng.lat;
                    var lng = e.latlng.lng;
                    targetMarker.setLatLng([lat, lng]);
                    window.ReactNativeWebView.postMessage(JSON.stringify({ lat, lng }));
                });

                function updateMapPositions(tLat, tLng, uLat, uLng) {
                    if (tLat !== 0 && tLng !== 0) {
                        targetMarker.setLatLng([tLat, tLng]);
                    }
                    
                    if (uLat && uLng) {
                        if (!userMarker) {
                            userMarker = L.marker([uLat, uLng]).addTo(map);
                        } else {
                            userMarker.setLatLng([uLat, uLng]);
                        }
                        if (routeLine) {
                            routeLine.setLatLngs([[uLat, uLng], [tLat, tLng]]);
                        } else {
                            routeLine = L.polyline([[uLat, uLng], [tLat, tLng]], { color: '#1A3A5C', weight: 4, dashArray: '5, 10' }).addTo(map);
                        }
                    }
                    setTimeout(function(){ map.invalidateSize(); }, 200);
                }
            </script>
        </body>
        </html>
    `;

    return (
        <View style={styles.container}>
            <WebView 
                ref={webviewRef} 
                source={{ html: htmlContent }} 
                style={{ flex: 1 }}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                onMessage={(e) => onLocationSelect?.(JSON.parse(e.nativeEvent.data))} 
            />
        </View>
    );
}

const styles = StyleSheet.create({ 
    container: { flex: 1, height: 250, borderRadius: 12, overflow: 'hidden' } 
});