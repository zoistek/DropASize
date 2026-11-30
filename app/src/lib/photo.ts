import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

// Picks or takes a photo and shrinks it before upload: smaller, faster, cheaper to store.
// Food photos: 1024 px wide, JPEG 60%. Progress photos: longest side 560 px, JPEG 72% (Android's size).
// Returns base64 JPEG, or null if the member cancelled. Throws 'denied' when permission is refused.
export async function pickPhoto(source: 'camera' | 'library', size: { maxSide?: number; width?: number; quality: number }): Promise<string | null> {
  const perm =
    source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error('denied');
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, allowsEditing: false };
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  const a = res.canceled ? null : res.assets[0];
  if (!a?.uri) return null;
  let resize: { width?: number; height?: number } = { width: size.width ?? 1024 };
  if (size.maxSide) {
    const scale = Math.min(1, size.maxSide / Math.max(a.width || size.maxSide, a.height || size.maxSide));
    resize = a.width >= a.height ? { width: Math.round((a.width || size.maxSide) * scale) } : { height: Math.round((a.height || size.maxSide) * scale) };
  }
  const img = await ImageManipulator.manipulate(a.uri).resize(resize).renderAsync();
  const out = await img.saveAsync({ format: SaveFormat.JPEG, compress: size.quality, base64: true });
  return out.base64 ?? null;
}

export const pickFoodPhoto = (source: 'camera' | 'library') => pickPhoto(source, { width: 1024, quality: 0.6 });
export const pickProgressPhoto = async (source: 'camera' | 'library') => {
  const b64 = await pickPhoto(source, { maxSide: 560, quality: 0.72 });
  return b64 ? `data:image/jpeg;base64,${b64}` : null;
};
