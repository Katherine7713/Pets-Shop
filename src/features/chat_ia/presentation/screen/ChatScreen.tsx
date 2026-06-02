import React, { useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageBubble } from '../components/MessageBubble';
import { useChat } from '../hooks/useChat';

export const ChatScreen: React.FC = () => {
    const [inputText, setInputText] = useState('');
    const flatListRef = useRef<FlatList>(null);
    const { messages, isLoading, error, sendMessage, clearChat } = useChat();

    const handleSend = async () => {
        if ((!inputText.trim()) || isLoading) return;
        const text = inputText;
        setInputText('');
        await sendMessage(text);
        flatListRef.current?.scrollToEnd({ animated: true });
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>🐾 Asistente de Adopción</Text>
                <TouchableOpacity onPress={clearChat} style={styles.clearBtn}>
                    <Text style={styles.clearText}>Reiniciar</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => <MessageBubble message={item} />}
                    contentContainerStyle={styles.messagesList}
                    keyboardShouldPersistTaps="handled"
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
                    onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
                />

                {isLoading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="#0F766E" />
                        <Text style={styles.loadingText}>Gemini está escribiendo..</Text>
                    </View>
                )}

                {error && (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>⚠️ {error}</Text>
                    </View>
                )}

                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        value={inputText}
                        onChangeText={setInputText}
                        placeholder="¿Buscas un perro o gato?"
                        multiline
                    />
                    <TouchableOpacity
                        style={[styles.sendButton, (!inputText.trim() || isLoading) && styles.sendButtonDisabled]}
                        onPress={handleSend}
                        disabled={!inputText.trim() || isLoading}
                    >
                        <Text style={styles.sendIcon}>Enviar</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container:          { flex: 1, backgroundColor: '#F0FDFA' },
    flex:               { flex: 1 },
    header:             { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#CCFBF1' },
    headerTitle:        { fontSize: 18, fontWeight: '700', color: '#0F766E' },
    clearBtn:           { padding: 8 },
    clearText:          { color: '#E11D48', fontSize: 14 },
    messagesList:       { padding: 16, paddingBottom: 8 },
    loadingContainer:   { flexDirection: 'row', alignItems: 'center', padding: 10, justifyContent: 'center', gap: 8 },
    loadingText:        { color: '#0F766E', fontStyle: 'italic' },
    errorContainer:     { marginHorizontal: 16, marginBottom: 8, padding: 10, backgroundColor: '#FEE2E2', borderRadius: 8 },
    errorText:          { color: '#DC2626', fontSize: 13 },
    inputContainer:     { flexDirection: 'row', alignItems: 'flex-end', gap: 6, padding: 12, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#CCFBF1' },
    input:              { flex: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#F1F5F9', fontSize: 16 },
    sendButton:         { backgroundColor: '#0F766E', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10, justifyContent: 'center' },
    sendButtonDisabled: { backgroundColor: '#105043' },
    sendIcon:           { color: '#FFFFFF', fontWeight: 'bold' },
});