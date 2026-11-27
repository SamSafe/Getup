import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as Picker from 'expo-image-picker';
import type { File } from 'expo-file-system';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Image, Text, View } from 'react-native';
import { Button, ui } from '../components/ui';
import { garmentUri, listGarments, preparePreview, repairPhoto, saveGarment, setGarmentStatuses, wearGarment } from '../lib/closet';
import { categories, closetCategory, type Category, type Garment } from '../lib/garments';

import { statuses, type Status } from '../lib/availability';

type Filter = Category | 'All';
function discardPreview(file: File | null) {
  // Only touches our generated cache file. The system can reclaim it if already in use.
  try { if (file?.exists) file.delete(); } catch {}
}

function GarmentTile({item, onWear, onStatus, onSelect, selected, onRepair}: {
  item: Garment; onWear: () => void; onStatus: (status: Status) => void; onSelect?: () => void; selected: boolean; onRepair: () => void
}) {
  const [editing, setEditing] = useState(false);
  const [missing, setMissing] = useState(false);
  return <View style={{flex: 1, maxWidth:'50%', padding: 5}}>
    {missing ? <View><Text>Photo unavailable</Text><Button label="Repair photo" onPress={onRepair} /></View> :
      <Image source={{uri: garmentUri(item.id)}} resizeMode="contain"
        accessibilityLabel={item.category + ' garment'} onError={() => setMissing(true)}
        style={{height:140, backgroundColor:'#eee9dc', borderRadius:10}} />}
    <Text>{item.category}</Text>
    {onSelect && <Button label={selected ? 'Selected for return' : 'Select for return'} selected={selected} onPress={onSelect} />}
    <Button label={item.status} onPress={() => setEditing(!editing)} />
    {editing && statuses.filter(status => status !== item.status).map(status =>
      <Button key={status} label={status === 'Available' ? 'Back in closet' : status}
        onPress={() => { setEditing(false); onStatus(status); }} />)}
    {!missing && item.status === 'Available' && <Button label={'Wear ' + item.category} onPress={onWear} />}
  </View>;
}

export default function Closet() {
  const params = useLocalSearchParams<{category?: string}>();
  const [items, setItems] = useState<Garment[] | null>(null);
  const [filter, setFilter] = useState<Filter>(() => closetCategory(params.category));
  const [statusFilter, setStatusFilter] = useState<Status | 'Any status'>('Any status');
  const [category, setCategory] = useState<Category | null>(null);
  const [preview, setPreview] = useState<File | null>(null);
  const [repair, setRepair] = useState<Garment | null>(null);
  const owned = useRef<File | null>(null);
  const mounted = useRef(false);
  const picking = useRef(false);
  const [sourceUsed, setSourceUsed] = useState<'library' | 'camera'>('library');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const [lastChange, setLastChange] = useState<Garment[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  function changeStatus(changes: Garment[], undo = false) {
    if (!items || !changes.length) return;
    const next = new Map(changes.map(item => [item.id, item]));
    try {
      setGarmentStatuses(changes);
      setLastChange(undo ? [] : items.filter(item => next.has(item.id)));
      setItems(items.map(item => next.get(item.id) ?? item));
      setSelectedIds([]);
      setMessage('');
    } catch { setMessage('Could not change garment status. Try again.'); }
  }

  function reload() {
    try { setItems(listGarments()); setMessage(''); }
    catch { setMessage('Could not open your closet. Try again.'); }
  }
  useEffect(() => {
    mounted.current = true;
    reload();
    return () => {
      mounted.current = false;
      discardPreview(owned.current);
      owned.current = null;
    };
  }, []);

  async function pick(source: 'library' | 'camera', target = repair) {
    if (picking.current) return;
    picking.current = true;
    setBusy(true);
    setMessage('');
    try {
      const options: Picker.ImagePickerOptions = {mediaTypes: ['images'], allowsMultipleSelection: false};
      if (source === 'camera') {
        const permission = await Picker.requestCameraPermissionsAsync();
        if (!mounted.current) return;
        if (!permission.granted) {
          setMessage('Camera access is off. Choose a photo from your library instead.');
          return;
        }
      }
      const result = source === 'camera'
        ? await Picker.launchCameraAsync(options) : await Picker.launchImageLibraryAsync(options);
      if (result.canceled || !mounted.current) return;
      const file = await preparePreview(result.assets[0].uri);
      if (!mounted.current) { discardPreview(file); return; }
      const previous = owned.current;
      owned.current = file;
      setRepair(target);
      setPreview(file);
      setSourceUsed(source);
      if (!previous) setCategory(filter === 'All' ? null : filter);
      if (previous?.uri !== file.uri) discardPreview(previous);
    } catch {
      if (mounted.current) setMessage('Could not open that photo. Try the library or choose another image.');
    } finally {
      picking.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  function clearPreview() {
    discardPreview(owned.current);
    owned.current = null;
    setPreview(null);
    setRepair(null);
  }

  function save() {
    if (!owned.current) return;
    try {
      if (repair) {
        repairPhoto(repair.id, owned.current);
        clearPreview();
        reload();
        setMessage('Photo repaired.');
        return;
      }
      if (!category) return;
      const item = saveGarment(owned.current, category);
      clearPreview();
      setItems(previous => [item, ...(previous ?? [])]);
      if (filter !== 'All') setFilter(category);
      router.dismissTo('/');
    } catch { setMessage('Could not save this garment. Check free space and try again.'); }
  }

  const visible = (items ?? []).filter(item => (filter === 'All' || item.category === filter) &&
    (statusFilter === 'Any status' || item.status === statusFilter));
  return <>
    <Stack.Screen options={{headerTitle: 'My closet'}} />
    <FlatList data={preview ? [] : visible} numColumns={2} keyExtractor={item => garmentUri(item.id)}
      contentContainerStyle={ui.page} renderItem={({item}) => <GarmentTile item={item} onRepair={() => void pick('library', item)}
        selected={selectedIds.includes(item.id)}
        onSelect={statusFilter === 'In wash' ? () => setSelectedIds(ids =>
          ids.includes(item.id) ? ids.filter(id => id !== item.id) : [...ids, item.id]) : undefined}
        onStatus={status => changeStatus([{...item, status}])} onWear={() => {
        try { wearGarment(item); router.dismissTo('/'); }
        catch { setMessage('Could not wear this garment. Try again.'); }
      }} />}
      ListHeaderComponent={<View style={{gap:12}}>
        <Text accessibilityRole="header" style={ui.title}>{preview ? (repair ? 'Repair garment photo' : 'Review garment') : 'My closet'}</Text>
        {message ? <Text accessibilityLiveRegion="polite">{message}</Text> : null}
        {lastChange.length > 0 && !preview && <Button label="Undo status change"
          onPress={() => changeStatus(lastChange, true)} />}
        {preview ? <>
          <Image source={{uri:preview.uri}} resizeMode="contain" accessibilityLabel="Garment photo to save"
            style={{height:240,backgroundColor:'#eee9dc',borderRadius:12}} />
          {repair ? <Text>{repair.category}</Text> : <>
          <Text>Original photo · choose a clothing type</Text>
          <View style={ui.row}>{categories.map(c =>
            <Button key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />)}</View></>}
          {busy ? <Text>Opening photo…</Text> : <>
            {(repair || category) && <Button primary label={repair ? "Save repaired photo" : "Save and wear"} onPress={save} />}
            <View style={ui.row}>
              {sourceUsed === 'camera' && <Button label="Retake photo" onPress={() => void pick('camera')} />}
              <Button label="Choose another photo" onPress={() => void pick('library')} />
              <Button label="Cancel" onPress={() => { clearPreview(); setMessage(''); }} />
            </View>
          </>}
        </> : items === null ? <Button label="Reload closet" onPress={reload} /> : <>
          {busy ? <Text>Opening photo…</Text> : <View style={ui.row}>
            <Button label="Choose photo" onPress={() => void pick('library')} />
            <Button label="Take photo" onPress={() => void pick('camera')} />
          </View>}
          <View style={ui.row}>{(['All', ...categories] as const).map(c =>
            <Button key={c} label={c} selected={filter === c} onPress={() => { setSelectedIds([]); setFilter(c); }} />)}</View>
          <View style={ui.row}>{(['Any status', ...statuses] as const).map(status =>
            <Button key={status} label={status} selected={statusFilter === status}
              onPress={() => { setSelectedIds([]); setStatusFilter(status); }} />)}</View>
          {selectedIds.length > 0 && <Button label={'Return selected (' + selectedIds.length + ')'}
            onPress={() => changeStatus(visible.filter(item => selectedIds.includes(item.id))
              .map(item => ({...item, status: 'Available'})))} />}
          {visible.length === 0 && <Text>{items.length === 0
            ? 'Add a photo of one piece of clothing to start your closet.' : 'No garments match these filters.'}</Text>}
        </>}
      </View>} />
  </>;
}
