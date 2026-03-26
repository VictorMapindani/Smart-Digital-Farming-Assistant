import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Text } from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';
import { AppNotification, notificationService } from '../../services/notificationService';

const NotificationsScreen = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (!user?.id) {
            setNotifications([]);
            setLoading(false);
            return;
        }

        const unsubscribe = notificationService.watchUserNotificationHistory(
            user.id,
            items => {
                setNotifications(items);
                setLoading(false);
            },
            () => {
                setLoading(false);
            },
        );

        return unsubscribe;
    }, [user?.id]);

    const onRefresh = () => {
        setRefreshing(true);
        setRefreshing(false);
    };

    const markAllRead = async () => {
        if (!user?.id) return;
        await notificationService.markAllAsRead(user.id);
    };

    const markOneRead = async (notification: AppNotification) => {
        if (notification.read) return;
        await notificationService.markAsRead(notification.id);
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <Text variant="titleLarge" style={styles.title}>Notifications</Text>
                <Button mode="text" onPress={markAllRead}>Mark all read</Button>
            </View>

            <FlatList
                data={notifications}
                keyExtractor={item => item.id}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text variant="titleMedium" style={styles.emptyTitle}>
                            {loading ? 'Loading notifications...' : 'No notifications yet'}
                        </Text>
                        <Text style={styles.emptyText}>
                            New marketplace events will appear here.
                        </Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <Card style={[styles.card, !item.read && styles.unreadCard]} onPress={() => markOneRead(item)}>
                        <Card.Content>
                            <View style={styles.cardTopRow}>
                                <Text variant="titleMedium" style={styles.cardTitle}>{item.title}</Text>
                                {!item.read ? <Chip compact>New</Chip> : null}
                            </View>
                            <Text style={styles.cardBody}>{item.body}</Text>
                            <Text style={styles.cardMeta}>
                                {item.created_at.toLocaleString()}
                            </Text>
                        </Card.Content>
                    </Card>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    headerRow: {
        paddingHorizontal: 12,
        paddingTop: 12,
        paddingBottom: 4,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        color: '#000',
        fontWeight: '700',
    },
    listContent: {
        padding: 12,
    },
    card: {
        marginBottom: 10,
        backgroundColor: 'white',
    },
    unreadCard: {
        borderWidth: 1,
        borderColor: '#4CAF50',
    },
    cardTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    cardTitle: {
        color: '#000',
        fontWeight: '600',
        flex: 1,
        marginRight: 8,
    },
    cardBody: {
        color: '#333',
    },
    cardMeta: {
        color: '#666',
        marginTop: 8,
        fontSize: 12,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 40,
    },
    emptyTitle: {
        color: '#000',
    },
    emptyText: {
        color: '#555',
        marginTop: 4,
    },
});

export default NotificationsScreen;
