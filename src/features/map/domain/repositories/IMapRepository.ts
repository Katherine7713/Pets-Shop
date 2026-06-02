import { SellerLocation } from '../entities/SellerLocation';

export interface IMapRepository {
    getCurrentLocation(): Promise<SellerLocation | null>; 
    watchUserLocation(
        onUpdate: (loc: SellerLocation) => void,
        onError?: (error: any) => void
    ): { startWatching: () => Promise<void>; stopWatching: () => void };
}