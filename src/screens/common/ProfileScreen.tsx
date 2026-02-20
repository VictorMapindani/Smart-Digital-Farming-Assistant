import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, Avatar } from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';
import Icon from 'react-native-vector-icons/MaterialIcons';

const ProfileScreen = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
          } catch (error: any) {
            Alert.alert('Error', error.message);
          }
        },
      },
    ]);
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.profileHeader}>
          <Avatar.Text
            size={80}
            label={user.name.charAt(0).toUpperCase()}
            style={styles.avatar}
          />
          <Text variant="headlineSmall" style={styles.name}>
            {user.name}
          </Text>
          <Text variant="bodyMedium" style={styles.userType}>
            {user.userType === 'farmer' ? 'Farmer' : 'Dealer'}
          </Text>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.infoRow}>
              <Icon name="email" size={20} color="#708090" style={styles.icon} />
              <Text variant="bodyLarge" style={styles.infoText}>
                {user.email}
              </Text>
            </View>
            {user.phone && (
              <View style={styles.infoRow}>
                <Icon name="phone" size={20} color="#708090" style={styles.icon} />
                <Text variant="bodyLarge" style={styles.infoText}>
                  {user.phone}
                </Text>
              </View>
            )}
            {(user.rating !== undefined && user.rating !== null) && (
              <View style={styles.infoRow}>
                <Icon name="star" size={20} color="#708090" style={styles.icon} />
                <Text variant="bodyLarge" style={styles.infoText}>
                  Rating: {user.rating.toFixed(1)} / 5.0 ({user.totalRatings || 0} ratings)
                </Text>
              </View>
            )}
          </Card.Content>
        </Card>

        <Button
          mode="contained"
          onPress={handleLogout}
          style={styles.logoutButton}
          buttonColor="#708090">
          Logout
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
    paddingTop: 20,
  },
  avatar: {
    backgroundColor: '#4CAF50',
    marginBottom: 15,
  },
  name: {
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#000',
  },
  userType: {
    color: '#000',
    textTransform: 'capitalize',
  },
  card: {
    backgroundColor: 'white',
    marginBottom: 20,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  icon: {
    marginRight: 15,
  },
  infoText: {
    flex: 1,
    color: '#000',
  },
  logoutButton: {
    marginTop: 20,
    paddingVertical: 5,
  },
});

export default ProfileScreen;

