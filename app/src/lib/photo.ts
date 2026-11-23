import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

// Picks or takes a food photo and shrinks it (1024 px, JPEG 60%) before upload: smaller, faster, cheaper.
// Returns base64 JPEG, or null if the member cancelled. Throws 'denied' when permission is refused.
export async function pickFoodPhoto(source: 'camera' | 'library'): Promise<string | null> {
  const perm =
    source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error('denied');
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, allowsEditing: false };
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  const uri = res.canceled ? null : res.assets[0]?.uri;
  if (!uri) return null;
  const img = await ImageManipulator.manipulate(uri).resize({ width: 1024 }).renderAsync();
  const out = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.6, base64: true });
  return out.base64 ?? null;
}
