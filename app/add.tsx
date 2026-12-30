import * as Picker from 'expo-image-picker';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { Cropper } from '../components/Cropper';
import { color, space, type } from '../components/theme';
import { useToast } from '../components/Toast';
import { Button, Chip, Empty, Field, Notice, Page, ui } from '../components/ui';
import { preparePreview, repairPhoto, saveGarment, type Preview } from '../lib/closet';
import { fullPhoto } from '../lib/crop';
import { categories, closetCategory, garmentLabel, type Category } from '../lib/garments';

function discard(preview: Preview | null) {
  // Only touches our generated cache file. The system can reclaim it if already in use.
  try { if (preview?.file.exists) preview.file.delete(); } catch {}
}

// repair holds the id of a garment that gets a new photo and keeps everything else.
export default function Add() {
  const params = useLocalSearchParams<{category?: string; uri?: string; repair?: string}>();
  const toast = useToast();
  const [preview, setPreview] = useState<Preview | null>(null);
  const [crop, setCrop] = useState(fullPhoto);
  const [category, setCategory] = useState<Category | null>(() => closetCategory(params.category));
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [cameraOff, setCameraOff] = useState(false);
  const [added, setAdded] = useState(0);
  const owned = useRef<Preview | null>(null);
  const mounted = useRef(true);
  const working = useRef(false);

  function show(next: Preview | null) {
    if (owned.current?.file.uri !== next?.file.uri) discard(owned.current);
    owned.current = next;
    setPreview(next);
    setCrop(fullPhoto);
  }
  // One job at a time, and nothing touches the screen after it closes.
  async function run(job: () => Promise<void>, failure: string) {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    setError('');
    setCameraOff(false);
    try { await job(); }
    catch { if (mounted.current) setError(failure); }
    finally {
      working.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  async function load(uri: string) {
    const next = await preparePreview(uri);
    if (mounted.current) show(next); else discard(next);
  }
  useEffect(() => {
    mounted.current = true;
    if (params.uri) void run(() => load(params.uri!), 'Could not open that photo. Try another one.');
    return () => { mounted.current = false; discard(owned.current); owned.current = null; };
  }, []);

  const pick = (source: 'camera' | 'library') => run(async () => {
    if (source === 'camera' && !(await Picker.requestCameraPermissionsAsync()).granted) {
      if (mounted.current) setCameraOff(true);
      return;
    }
    const options: Picker.ImagePickerOptions = {mediaTypes: ['images'], allowsMultipleSelection: false};
    const result = source === 'camera' ? await Picker.launchCameraAsync(options) : await Picker.launchImageLibraryAsync(options);
    if (!result.canceled && mounted.current) await load(result.assets[0].uri);
  }, 'Could not open that photo. Try another one.');

  const save = (another: boolean) => {
    if (!params.repair && !category) { setError('Choose what type of clothing this is.'); return; }
    void run(async () => {
      const original = owned.current!;
      const trimmed = crop === fullPhoto ? original
        : await preparePreview(original.file.uri, {area: crop, width: original.width, height: original.height});
      try {
        if (!mounted.current) return;
        if (params.repair) repairPhoto(params.repair, trimmed.file);
        else saveGarment(trimmed.file, category!, name);
      } finally { if (trimmed !== original) discard(trimmed); }
      if (another) {
        show(null);
        setName('');
        setAdded(count => count + 1);
      } else if (params.repair) {
        router.back();
        toast('Photo replaced');
      } else {
        router.dismissTo('/dress');
        toast(`${garmentLabel({category: category!, name})} added`);
      }
    }, 'Could not save. Check free space and try again.');
  };
  const header = <Stack.Screen options={{title: params.repair ? 'Replace photo' : 'Add clothes', headerRight: () =>
    <Button kind="plain" label={added && !preview ? 'Done' : 'Cancel'} onPress={() => added ? router.dismissTo('/dress') : router.back()} />}} />;
  const notices = <>
    {error ? <Notice>{error}</Notice> : null}
    {cameraOff && <Notice action={<Button label="Open phone settings" onPress={() => void Linking.openSettings()} />}>
      Camera access is off. Turn it on in settings, or choose a photo instead.</Notice>}
  </>;
  if (!preview) return <Page tint={color.paper}>
    {header}
    <Empty icon="camera" title={busy ? 'Opening photo…' : added ? `${added} added. Next one?` : 'One piece per photo'}
      text="Lay it flat or hang it on a plain background. You can trim the photo next.">
      {!busy && <><Button kind="primary" icon="camera" label="Take photo" onPress={() => void pick('camera')} />
        <Button kind="plain" icon="photo" label="Choose from library" onPress={() => void pick('library')} /></>}
    </Empty>
    {notices}
  </Page>;
  return <Page tint={color.paper} footer={busy ? <View style={ui.button}><Text style={type.headline}>Working…</Text></View> : <>
    {!params.repair && <Button grow label="Save, add more" onPress={() => save(true)} />}
    <Button grow kind="primary" label={params.repair ? 'Save photo' : 'Save'} onPress={() => save(false)} /></>}>
    {header}
    {notices}
    <Cropper uri={preview.file.uri} width={preview.width} height={preview.height} crop={crop} onChange={setCrop} />
    <View style={[ui.row, {justifyContent: 'space-between'}]}>
      <Text style={[type.caption, {flex: 1}]}>Drag the corners to trim the background.</Text>
      <Button kind="plain" label="Change photo" onPress={() => show(null)} />
    </View>
    {!params.repair && <>
      <View style={{gap: space.sm}}>
        <Text accessibilityRole="header" style={type.headline}>What is it?</Text>
        <View style={ui.row}>{categories.map(value => <Chip key={value} label={value} selected={category === value}
          onPress={() => { setCategory(value); setError(''); }} />)}</View>
      </View>
      <Field label="Name" placeholder="Navy shirt" value={name} onChangeText={setName}
        hint="Optional. Helps when something is in the wash." />
    </>}
  </Page>;
}
