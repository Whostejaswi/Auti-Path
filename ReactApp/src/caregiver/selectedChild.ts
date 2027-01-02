import AsyncStorage from '@react-native-async-storage/async-storage';

const CHILD_KEY = 'autipath_child_id';

export const getSelectedChild = () => AsyncStorage.getItem(CHILD_KEY);

export const setSelectedChild = (id: string | null) =>
  id ? AsyncStorage.setItem(CHILD_KEY, id) : AsyncStorage.removeItem(CHILD_KEY);
