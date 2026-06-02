import { Stack } from 'expo-router';

export default function ChatLayout() {
    return (
        <Stack>
            <Stack.Screen name="chatia/chat-ia" options={{ headerShown: false }} />
        </Stack>
    );
}