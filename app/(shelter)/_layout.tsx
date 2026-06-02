import { Stack } from 'expo-router';

export default function RefugioLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="refugio/RegistrarRefugio" options={{ headerShown: false }} />
            <Stack.Screen name="refugio/EditRefugio" options={{ headerShown: false }} />
        </Stack>
    );
}