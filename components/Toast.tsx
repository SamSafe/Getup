import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius, space, type } from './theme';

type Action = {label: string; onPress: () => void};
type Message = {text: string; action?: Action};
const Context = createContext<(text: string, action?: Action) => void>(() => {});
export const useToast = () => useContext(Context);

export function ToastProvider({children}: {children: ReactNode}) {
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState<Message | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((text: string, action?: Action) => {
    clearTimeout(timer.current);
    setMessage({text, action});
    AccessibilityInfo.announceForAccessibility(action ? `${text}. ${action.label} available.` : text);
    timer.current = setTimeout(() => setMessage(null), action ? 8000 : 4000);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return <Context.Provider value={show}>
    {children}
    {message && <View pointerEvents="box-none" style={{position: 'absolute', left: space.lg, right: space.lg,
      // Clears the tab bar and the buttons above it.
      bottom: insets.bottom + 136, alignItems: 'center'}}>
      <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: color.ink, borderRadius: radius.card,
        paddingLeft: space.lg, minHeight: 52, maxWidth: 560}}>
        <Text style={[type.body, {color: color.white, flexShrink: 1, paddingVertical: space.md,
          paddingRight: space.lg}]}>{message.text}</Text>
        {message.action && <Pressable accessibilityRole="button" onPress={() => {
          setMessage(null);
          message.action!.onPress();
        }} style={{minHeight: 52, justifyContent: 'center', paddingHorizontal: space.lg}}>
          <Text style={[type.headline, {color: color.sun}]}>{message.action.label}</Text>
        </Pressable>}
      </View>
    </View>}
  </Context.Provider>;
}
