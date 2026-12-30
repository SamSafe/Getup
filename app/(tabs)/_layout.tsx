import * as Picker from 'expo-image-picker';
import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { Icon, type IconName } from '../../components/Icon';
import { color, radius } from '../../components/theme';

const tab = (title: string, icon: IconName) => ({title, tabBarIcon: ({focused}: {focused: boolean}) =>
  <View style={{width: 56, height: 30, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center',
    backgroundColor: focused ? color.sun : 'transparent'}}><Icon name={icon} size={22} /></View>});

export default function TabLayout() {
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    // Android can close the app while the camera is open. Pick the photo up again on the next launch.
    Picker.getPendingResultAsync().then(result => {
      if (result && 'assets' in result && result.assets?.length) {
        router.push({pathname: '/add', params: {uri: result.assets[0].uri}});
      }
    }).catch(() => {});
  }, []);
  return <Tabs screenOptions={{headerShown: false, tabBarActiveTintColor: color.ink, tabBarInactiveTintColor: color.muted,
    tabBarStyle: {backgroundColor: color.white, borderTopWidth: 0, elevation: 0}, tabBarLabelStyle: {fontWeight: '600'}}}>
    <Tabs.Screen name="index" options={tab('Today', 'sun')} />
    <Tabs.Screen name="dress" options={tab('Dress', 'hanger')} />
    <Tabs.Screen name="outfits" options={tab('Outfits', 'heart')} />
    <Tabs.Screen name="week" options={tab('Week', 'calendar')} />
  </Tabs>;
}
