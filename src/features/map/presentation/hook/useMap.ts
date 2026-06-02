import { useEffect, useState } from 'react';
import { SupabaseMapRepository } from '../../infrastructure/repositories/SupabaseMapRepository';

export const useMap = () => {
    const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
    const repo = new SupabaseMapRepository();

    useEffect(() => {
        const { startWatching, stopWatching } = repo.watchUserLocation(setUserLocation);
        startWatching();
        return () => stopWatching();
    }, []);

    return { userLocation };
};