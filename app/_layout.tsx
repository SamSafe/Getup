import { Stack } from 'expo-router';

import { WardrobeProvider } from '../lib/Wardrobe';

export default function Layout() {
  return <WardrobeProvider><Stack screenOptions={{ headerTitle: 'Getup', contentStyle: { backgroundColor: '#faf9f4' } }} /></WardrobeProvider>;
}
