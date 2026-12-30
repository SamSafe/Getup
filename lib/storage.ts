import Storage from 'expo-sqlite/kv-store';

const key = 'getup.sample.v1';
export const read = () => Storage.getItemSync(key);
export const write = (value: string) => Storage.setItemSync(key, value);
export const keepUnreadable = (value: string) => Storage.setItemSync(key + '.unreadable', value);
