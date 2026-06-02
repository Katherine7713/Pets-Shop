import * as Speech from 'expo-speech';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { Message } from '../../domain/entities/Message';

interface Props {
    message: Message;
}

export const MessageBubble: React.FC<Props> = ({ message }) => {
    const isUser = message.role === 'user';
    const [isSpeaking, setIsSpeaking] = useState(false);

    const handleSpeak = () => {
        if (isSpeaking) {
            Speech.stop();
            setIsSpeaking(false);
        } else {
            setIsSpeaking(true);
            Speech.speak(message.content, {
                language: 'es-ES',
                pitch: 1.0,
                rate: 1.0,
                onDone:    () => setIsSpeaking(false),
                onStopped: () => setIsSpeaking(false),
                onError:   () => setIsSpeaking(false),
            });
        }
    };

    const ts = message.timestamp instanceof Date
        ? message.timestamp
        : new Date(message.timestamp);

    const timeLabel = isNaN(ts.getTime())
        ? ''
        : ts.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });

    return (
        <View style={[styles.container, isUser ? styles.userContainer : styles.aiContainer]}>
            <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>

                {message.content ? (
                    isUser ? (
                        <Text style={[styles.text, styles.userText]}>{message.content}</Text>
                    ) : (
                        <Markdown style={markdownStyles}>{message.content}</Markdown>
                    )
                ) : null}

                {!isUser && (
                    <TouchableOpacity onPress={handleSpeak} style={styles.speakBtn}>
                        <Text style={styles.speakIcon}>{isSpeaking ? '⏹' : '🔊'}</Text>
                    </TouchableOpacity>
                )}
            </View>

            <Text style={styles.timestamp}>{timeLabel}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container:     { marginVertical: 4, marginHorizontal: 12, maxWidth: '80%' },
    userContainer: { alignSelf: 'flex-end', alignItems: 'flex-end' },
    aiContainer:   { alignSelf: 'flex-start', alignItems: 'flex-start' },
    bubble:        { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, overflow: 'hidden' },
    userBubble:    { backgroundColor: '#0F766E', borderBottomRightRadius: 4 },
    aiBubble:      { backgroundColor: '#CCFBF1', borderBottomLeftRadius: 4 },
    text:          { fontSize: 15, lineHeight: 21 },
    userText:      { color: '#FFFFFF' },
    timestamp:     { fontSize: 10, color: '#94A3B8', marginTop: 2 },
    speakBtn:      { alignSelf: 'flex-end', marginTop: 6 },
    speakIcon:     { fontSize: 16 },
});

const markdownStyles = {
    body:        { color: '#134E4A', fontSize: 15, lineHeight: 21 },
    paragraph:   { marginTop: 0, marginBottom: 4 },
    heading1:    { fontSize: 20, fontWeight: '700' as const, color: '#0F172A', marginBottom: 6 },
    heading2:    { fontSize: 17, fontWeight: '700' as const, color: '#0F172A', marginBottom: 4 },
    heading3:    { fontSize: 15, fontWeight: '600' as const, color: '#0F172A', marginBottom: 4 },
    strong:      { fontWeight: '700' as const, color: '#0F172A' },
    em:          { fontStyle: 'italic' as const },
    code_inline: { backgroundColor: '#CCFBF1', borderRadius: 4, paddingHorizontal: 4, fontFamily: 'monospace', fontSize: 13, color: '#0F766E' },
    fence:       { backgroundColor: '#134E4A', borderRadius: 8, padding: 12, marginVertical: 6 },
    code_block:  { color: '#CCFBF1', fontFamily: 'monospace', fontSize: 13 },
    bullet_list: { marginVertical: 4 },
    ordered_list:{ marginVertical: 4 },
    list_item:   { marginVertical: 2 },
    blockquote:  { backgroundColor: '#F0FDFA', borderLeftWidth: 3, borderLeftColor: '#0F766E', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4 },
    link:        { color: '#0F766E', textDecorationLine: 'underline' as const },
    hr:          { backgroundColor: '#99F6E4', height: 1, marginVertical: 8 },
};