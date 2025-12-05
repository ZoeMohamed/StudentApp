import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';

export interface Mahasiswa {
  id?: string;
  nama: string;
  nim: string;
  jurusan: string;
  semester: number;
  email: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

const COLLECTION_NAME = 'mahasiswa';

export const FirestoreService = {
  // Add new student
  addMahasiswa: async (data: Omit<Mahasiswa, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      return docRef.id;
    } catch (error: any) {
      throw new Error(`Error adding student: ${error.message}`);
    }
  },

  // Get all students
  getMahasiswaByEmail: async (email: string): Promise<Mahasiswa[]> => {
    try {
      const q = query(collection(db, COLLECTION_NAME), where('email', '==', email));
      const querySnapshot = await getDocs(q);

      const students: Mahasiswa[] = [];
      querySnapshot.forEach((docSnapshot) => {
        students.push({
          id: docSnapshot.id,
          ...docSnapshot.data(),
        } as Mahasiswa);
      });

      return students;
    } catch (error: any) {
      throw new Error(`Error fetching students: ${error.message}`);
    }
  },

  // Update student
  updateMahasiswa: async (id: string, data: Partial<Omit<Mahasiswa, 'id' | 'createdAt'>>): Promise<void> => {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, {
        ...data,
        updatedAt: Timestamp.now(),
      });
    } catch (error: any) {
      throw new Error(`Error updating student: ${error.message}`);
    }
  },

  // Delete student
  deleteMahasiswa: async (id: string): Promise<void> => {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await deleteDoc(docRef);
    } catch (error: any) {
      throw new Error(`Error deleting student: ${error.message}`);
    }
  },
};

