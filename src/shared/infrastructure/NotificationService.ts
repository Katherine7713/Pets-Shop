import Constants from 'expo-constants';
import { Platform } from 'react-native';

const isExpoGo = Constants.executionEnvironment === 'storeClient';

export async function requestNotificationPermissions(): Promise<boolean> {
    if (isExpoGo) return false;

    const Notifications = require('expo-notifications');

    try {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted') return false;
        
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('chat-messages', {
                name: 'Mensajes de chat',
                importance: Notifications.AndroidImportance.HIGH,
                sound: 'default',
                vibrationPattern: [0, 250, 250, 250],
            });
        }
        return true;
    } catch (e) { 
        return false; 
    }
}

export async function showMessageNotification(
    roomName: string, authorUsername: string, content: string, messageId: string
): Promise<void> {
    if (isExpoGo) return;
    const Notifications = require('expo-notifications');
    
    try {
        await Notifications.scheduleNotificationAsync({
            identifier: messageId,
            content: {
                title: `💬 ${roomName}`,
                body: `${authorUsername}: ${content}`,
                sound: 'default',
                data: { roomName },
            },
            trigger: null,
        });
    } catch (e) { 
        console.warn(e); 
    }
}

if (!isExpoGo) {
    const Notifications = require('expo-notifications');
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
            shouldShowBanner: true,
            shouldShowList: true,
        }),
    });
}