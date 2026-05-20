import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  getDocs,
  Timestamp,
  limit,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { PoopRecord, FeedRecord, SupplyRecord, RabbitPhoto } from '../types';

const toDate = (v: unknown): Date => {
  if (v instanceof Timestamp) return v.toDate();
  if (v instanceof Date) return v;
  return new Date(v as string);
};

// ---- Poop ----
export const addPoop = async (userId: string, data: Omit<PoopRecord, 'id' | 'userId' | 'createdAt'>) => {
  const ref = await addDoc(collection(db, 'users', userId, 'poops'), {
    ...data,
    userId,
    timestamp: Timestamp.fromDate(data.timestamp),
    createdAt: Timestamp.now(),
  });
  return ref.id;
};

export const getPoops = async (userId: string, limitCount = 100): Promise<PoopRecord[]> => {
  const q = query(
    collection(db, 'users', userId, 'poops'),
    orderBy('timestamp', 'desc'),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { ...data, id: d.id, timestamp: toDate(data.timestamp), createdAt: toDate(data.createdAt) } as PoopRecord;
  });
};

export const deletePoop = async (userId: string, id: string) => {
  await deleteDoc(doc(db, 'users', userId, 'poops', id));
};

// ---- Feed ----
export const addFeed = async (userId: string, data: Omit<FeedRecord, 'id' | 'userId' | 'createdAt'>) => {
  const ref = await addDoc(collection(db, 'users', userId, 'feeds'), {
    ...data,
    userId,
    timestamp: Timestamp.fromDate(data.timestamp),
    createdAt: Timestamp.now(),
  });
  return ref.id;
};

export const getFeeds = async (userId: string, limitCount = 100): Promise<FeedRecord[]> => {
  const q = query(
    collection(db, 'users', userId, 'feeds'),
    orderBy('timestamp', 'desc'),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { ...data, id: d.id, timestamp: toDate(data.timestamp), createdAt: toDate(data.createdAt) } as FeedRecord;
  });
};

export const deleteFeed = async (userId: string, id: string) => {
  await deleteDoc(doc(db, 'users', userId, 'feeds', id));
};

// ---- Supply ----
export const addSupply = async (userId: string, data: Omit<SupplyRecord, 'id' | 'userId' | 'createdAt'>) => {
  const ref = await addDoc(collection(db, 'users', userId, 'supplies'), {
    ...data,
    userId,
    purchaseDate: Timestamp.fromDate(data.purchaseDate),
    createdAt: Timestamp.now(),
  });
  return ref.id;
};

export const getSupplies = async (userId: string, limitCount = 200): Promise<SupplyRecord[]> => {
  const q = query(
    collection(db, 'users', userId, 'supplies'),
    orderBy('purchaseDate', 'desc'),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { ...data, id: d.id, purchaseDate: toDate(data.purchaseDate), createdAt: toDate(data.createdAt) } as SupplyRecord;
  });
};

export const deleteSupply = async (userId: string, id: string) => {
  await deleteDoc(doc(db, 'users', userId, 'supplies', id));
};

// ---- Photos ----
export const addPhoto = async (userId: string, data: Omit<RabbitPhoto, 'id' | 'userId' | 'createdAt'>) => {
  const ref = await addDoc(collection(db, 'users', userId, 'photos'), {
    ...data,
    userId,
    timestamp: Timestamp.fromDate(data.timestamp),
    createdAt: Timestamp.now(),
  });
  return ref.id;
};

export const getPhotos = async (userId: string, limitCount = 200): Promise<RabbitPhoto[]> => {
  const q = query(
    collection(db, 'users', userId, 'photos'),
    orderBy('timestamp', 'desc'),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { ...data, id: d.id, timestamp: toDate(data.timestamp), createdAt: toDate(data.createdAt) } as RabbitPhoto;
  });
};

export const updatePhoto = async (userId: string, id: string, data: Partial<RabbitPhoto>) => {
  await updateDoc(doc(db, 'users', userId, 'photos', id), data);
};

export const deletePhoto = async (userId: string, id: string) => {
  await deleteDoc(doc(db, 'users', userId, 'photos', id));
};

export const getWeekPhotos = async (userId: string): Promise<RabbitPhoto[]> => {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const q = query(
    collection(db, 'users', userId, 'photos'),
    where('timestamp', '>=', Timestamp.fromDate(weekAgo)),
    orderBy('timestamp', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { ...data, id: d.id, timestamp: toDate(data.timestamp), createdAt: toDate(data.createdAt) } as RabbitPhoto;
  });
};
