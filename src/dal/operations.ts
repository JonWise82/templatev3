import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  QueryConstraint,
  DocumentData,
  WithFieldValue,
  Timestamp,
} from 'firebase/firestore';

import { getDb } from './client';

/**
 * Base error class for DAL operations
 */
export class DALError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'DALError';
  }
}

/**
 * Generic result type for DAL operations
 */
export type DALResult<T> =
  | { success: true; data: T }
  | { success: false; error: DALError };

/**
 * Base document interface with common fields
 */
export interface BaseDocument {
  id: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Creates a new document in a collection
 *
 * @param collectionName - Firestore collection name
 * @param id - Document ID
 * @param data - Document data (without timestamps)
 * @returns DALResult with the created document ID
 *
 * @example
 * const result = await createDocument('users', 'user123', { name: 'John', email: 'john@example.com' });
 * if (result.success) {
 *   console.log('Created:', result.data);
 * }
 */
export async function createDocument<T extends DocumentData>(
  collectionName: string,
  id: string,
  data: WithFieldValue<T>
): Promise<DALResult<string>> {
  try {
    const db = getDb();
    const docRef = doc(db, collectionName, id);
    const timestamp = Timestamp.now();

    await setDoc(docRef, {
      ...data,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    return { success: true, data: id };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to create document in ${collectionName}`,
        'CREATE_ERROR',
        error
      ),
    };
  }
}

/**
 * Reads a document from a collection
 *
 * @param collectionName - Firestore collection name
 * @param id - Document ID
 * @returns DALResult with the document data or null if not found
 *
 * @example
 * const result = await readDocument<User>('users', 'user123');
 * if (result.success && result.data) {
 *   console.log('User:', result.data);
 * }
 */
export async function readDocument<T extends BaseDocument>(
  collectionName: string,
  id: string
): Promise<DALResult<T | null>> {
  try {
    const db = getDb();
    const docRef = doc(db, collectionName, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return { success: true, data: null };
    }

    return {
      success: true,
      data: { id: docSnap.id, ...docSnap.data() } as T,
    };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to read document from ${collectionName}`,
        'READ_ERROR',
        error
      ),
    };
  }
}

/**
 * Updates an existing document in a collection
 *
 * @param collectionName - Firestore collection name
 * @param id - Document ID
 * @param data - Partial document data to update
 * @returns DALResult with success status
 *
 * @example
 * const result = await updateDocument('users', 'user123', { name: 'Jane Doe' });
 * if (result.success) {
 *   console.log('Updated successfully');
 * }
 */
export async function updateDocument<T extends DocumentData>(
  collectionName: string,
  id: string,
  data: Partial<T>
): Promise<DALResult<void>> {
  try {
    const db = getDb();
    const docRef = doc(db, collectionName, id);

    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    });

    return { success: true, data: undefined };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to update document in ${collectionName}`,
        'UPDATE_ERROR',
        error
      ),
    };
  }
}

/**
 * Deletes a document from a collection
 *
 * @param collectionName - Firestore collection name
 * @param id - Document ID
 * @returns DALResult with success status
 *
 * @example
 * const result = await deleteDocument('users', 'user123');
 * if (result.success) {
 *   console.log('Deleted successfully');
 * }
 */
export async function deleteDocument(
  collectionName: string,
  id: string
): Promise<DALResult<void>> {
  try {
    const db = getDb();
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);

    return { success: true, data: undefined };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to delete document from ${collectionName}`,
        'DELETE_ERROR',
        error
      ),
    };
  }
}

/**
 * Queries documents from a collection
 *
 * @param collectionName - Firestore collection name
 * @param constraints - Optional query constraints (where, orderBy, limit, etc.)
 * @returns DALResult with array of documents
 *
 * @example
 * const result = await queryDocuments<User>('users', [
 *   where('age', '>=', 18),
 *   orderBy('name'),
 *   limit(10)
 * ]);
 * if (result.success) {
 *   console.log('Users:', result.data);
 * }
 */
export async function queryDocuments<T extends BaseDocument>(
  collectionName: string,
  constraints: QueryConstraint[] = []
): Promise<DALResult<T[]>> {
  try {
    const db = getDb();
    const collectionRef = collection(db, collectionName);
    const q = query(collectionRef, ...constraints);
    const querySnapshot = await getDocs(q);

    const documents = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as T[];

    return { success: true, data: documents };
  } catch (error) {
    return {
      success: false,
      error: new DALError(
        `Failed to query documents from ${collectionName}`,
        'QUERY_ERROR',
        error
      ),
    };
  }
}

/**
 * Gets all documents from a collection
 *
 * @param collectionName - Firestore collection name
 * @returns DALResult with array of all documents
 *
 * @example
 * const result = await getAllDocuments<User>('users');
 * if (result.success) {
 *   console.log('All users:', result.data);
 * }
 */
export async function getAllDocuments<T extends BaseDocument>(
  collectionName: string
): Promise<DALResult<T[]>> {
  return queryDocuments<T>(collectionName, []);
}
