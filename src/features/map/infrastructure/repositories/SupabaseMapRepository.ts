import * as Location from "expo-location";
import { SellerLocation } from "../../domain/entities/SellerLocation";
import { IMapRepository } from "../../domain/repositories/IMapRepository";

export class SupabaseMapRepository implements IMapRepository {
    async getCurrentLocation(): Promise<SellerLocation | null> {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            
            if (status !== "granted") {
                console.warn("Permiso de ubicación denegado");
                return null;
            }
            
            const loc = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced
            });
            return { lat: loc.coords.latitude, lng: loc.coords.longitude };
        } catch (error) {
            console.error("Error al obtener ubicación:", error);
            return null;
        }
    }

    watchUserLocation(onUpdate: (loc: SellerLocation) => void, onError?: (error: any) => void) {
        let subscription: Location.LocationSubscription | null = null;

        const startWatching = async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                onError?.(new Error('Permiso de ubicación denegado'));
                return;
            }
            subscription = await Location.watchPositionAsync(
                { accuracy: Location.Accuracy.Balanced, distanceInterval: 5 },
                (loc) => onUpdate({ lat: loc.coords.latitude, lng: loc.coords.longitude })
            );
        };

        const stopWatching = () => subscription?.remove();
        return { startWatching, stopWatching };
    }
}