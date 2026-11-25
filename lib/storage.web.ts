const key = 'getup.sample.v1';
export const read = () => localStorage.getItem(key);
export const write = (value: string) => localStorage.setItem(key, value);
