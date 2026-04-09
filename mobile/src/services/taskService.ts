import {
  collection,
  doc,
  addDoc,
  runTransaction,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase/config';

async function uriToBlob(uri: string): Promise<Blob> {
  // First attempt: fetch URI directly (works in many Expo/RN setups)
  try {
    const response = await fetch(uri);
    return await response.blob();
  } catch {
    // Fallback: XHR-based blob conversion for file/content URIs
    return await new Promise<Blob>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = () => resolve(xhr.response);
      xhr.onerror = () => reject(new Error('Could not read selected image.'));
      xhr.responseType = 'blob';
      xhr.open('GET', uri, true);
      xhr.send();
    });
  }
}

export interface CreateTaskInput {
  title: string;
  description: string;
  imageUri: string | null;
  block: string;
  scheduledDate: Date;
  paymentAmount: number;
  creatorId: string;
  creatorName: string;
}

/**
 * Creates a new task in Firestore.
 * If imageUri is provided, uploads the image to Firebase Storage first.
 */
export async function createTask(input: CreateTaskInput): Promise<string> {
  let imageUrl: string | null = null;

  if (input.imageUri) {
    try {
      const filename = `tasks/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
      const storageRef = ref(storage, filename);
      const blob = await uriToBlob(input.imageUri);
      await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
      imageUrl = await getDownloadURL(storageRef);
    } catch (error) {
      // Do not block task posting if image upload fails.
      console.error('Image upload failed; posting task without image.', error);
      imageUrl = null;
    }
  }

  const docRef = await addDoc(collection(db, 'tasks'), {
    title: input.title,
    description: input.description,
    imageUrl,
    block: input.block,
    scheduledDate: Timestamp.fromDate(input.scheduledDate),
    paymentAmount: input.paymentAmount,
    status: 'open',
    creatorId: input.creatorId,
    creatorName: input.creatorName,
    committedUserId: null,
    committedUserName: null,
    completedAt: null,
    paidAt: null,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Commits a senior to a task using a Firestore transaction.
 * Prevents two users committing to the same task simultaneously.
 */
export async function commitToTask(
  taskId: string,
  userId: string,
  userName: string
): Promise<void> {
  const taskRef = doc(db, 'tasks', taskId);

  await runTransaction(db, async (transaction) => {
    const taskSnap = await transaction.get(taskRef);
    if (!taskSnap.exists()) throw new Error('Task not found');
    if (taskSnap.data().status !== 'open') {
      throw new Error('Task is no longer available');
    }
    transaction.update(taskRef, {
      status: 'committed',
      committedUserId: userId,
      committedUserName: userName,
    });
  });
}

/**
 * Marks a task as completed.
 */
export async function completeTask(taskId: string): Promise<void> {
  const taskRef = doc(db, 'tasks', taskId);
  await updateDoc(taskRef, {
    status: 'completed',
    completedAt: serverTimestamp(),
  });
}

/**
 * Marks a completed task as paid by the requester.
 */
export async function markTaskPaid(taskId: string): Promise<void> {
  const taskRef = doc(db, 'tasks', taskId);
  await updateDoc(taskRef, {
    status: 'paid',
    paidAt: serverTimestamp(),
  });
}
