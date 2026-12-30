import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ToastProvider } from '../components/Toast';
import { color } from '../components/theme';
import { WardrobeProvider } from '../lib/Wardrobe';

export const unstable_settings = {initialRouteName: '(tabs)'};

export default function Layout() {
  return <ToastProvider><WardrobeProvider>
    <StatusBar style="dark" />
    <Stack screenOptions={{headerTintColor: color.ink, headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal',
      headerStyle: {backgroundColor: color.paper}, headerTitleStyle: {fontWeight: '700'},
      contentStyle: {backgroundColor: color.paper}}}>
      <Stack.Screen name="(tabs)" options={{headerShown: false}} />
      <Stack.Screen name="closet" options={{title: 'My closet'}} />
      <Stack.Screen name="garment/[id]" options={{title: 'Garment'}} />
      <Stack.Screen name="outfit/[id]" options={{title: 'Outfit'}} />
      <Stack.Screen name="swap" options={{title: 'Find replacements'}} />
      <Stack.Screen name="sample" options={{title: 'Sample clothes', headerStyle: {backgroundColor: color.sun}}} />
      <Stack.Screen name="add" options={{title: 'Add clothes', presentation: 'modal', gestureEnabled: false}} />
      <Stack.Screen name="pick" options={{title: 'Pick an outfit', presentation: 'modal'}} />
    </Stack>
  </WardrobeProvider></ToastProvider>;
}
