import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  listAll,
} from "firebase/storage";
import { getAuthInstance } from "./index";

const storage = getStorage();

export async function uploadImage(
  file: File,
  path: string
): Promise<string> {
  if (!getAuthInstance().currentUser) throw new Error("User must be authenticated to upload images");

  const storageRef = ref(storage, `products/${path}-${Date.now()}-${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
}

export async function uploadMultipleImages(
  files: File[],
  path: string
): Promise<string[]> {
  const uploadPromises = files.map((file) => uploadImage(file, path));
  return Promise.all(uploadPromises);
}

export async function deleteImage(url: string): Promise<void> {
  if (!getAuthInstance().currentUser) throw new Error("User must be authenticated to delete images");

  // Create a reference to the file to delete
  const desertRef = ref(storage, url);
  await deleteObject(desertRef);
}

export async function listProductImages(): Promise<string[]> {
  const productsRef = ref(storage, "products");
  const result = await listAll(productsRef);
  const urlPromises = result.items.map((itemRef) => getDownloadURL(itemRef));
  return Promise.all(urlPromises);
}
