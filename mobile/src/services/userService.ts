import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

export async function updateUserProfile(
  userId: string,
  fields: { displayName?: string; block?: string; skills?: string[]; attributes?: string[] }
): Promise<void> {
  await updateDoc(doc(db, 'users', userId), fields);
}
