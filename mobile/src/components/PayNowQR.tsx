import React from 'react';
import { View, StyleSheet, Image } from 'react-native';

interface Props {
  amount: number;
  recipientPhone?: string;
  size?: number;
}

export default function PayNowQR({ size = 220 }: Readonly<Props>) {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../paynow_qr.jpg')}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
});
