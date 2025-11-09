import { Timestamp } from 'firebase/firestore';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockDb,
  getDbMock,
  docMock,
  collectionMock,
  getDocMock,
  getDocsMock,
  setDocMock,
  updateDocMock,
  deleteDocMock,
  queryMock,
} = vi.hoisted(() => {
  const mockDb = { projectId: 'test-project' };
  return {
    mockDb,
    getDbMock: vi.fn(() => mockDb),
    docMock: vi.fn(),
    collectionMock: vi.fn(),
    getDocMock: vi.fn(),
    getDocsMock: vi.fn(),
    setDocMock: vi.fn(),
    updateDocMock: vi.fn(),
    deleteDocMock: vi.fn(),
    queryMock: vi.fn(),
  };
});

import {
  createDocument,
  deleteDocument,
  getAllDocuments,
  queryDocuments,
  readDocument,
  updateDocument,
  DALError,
  type BaseDocument,
} from '@/dal/operations';

vi.mock('@/dal/client', () => ({
  getDb: getDbMock,
}));

vi.mock('firebase/firestore', async () => {
  const actual =
    await vi.importActual<typeof import('firebase/firestore')>(
      'firebase/firestore'
    );
  return {
    ...actual,
    doc: docMock,
    collection: collectionMock,
    getDoc: getDocMock,
    getDocs: getDocsMock,
    setDoc: setDocMock,
    updateDoc: updateDocMock,
    deleteDoc: deleteDocMock,
    query: queryMock,
  };
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe('dal/operations', () => {
  describe('createDocument', () => {
    it('creates a document with timestamps', async () => {
      const docRef = { id: 'doc-ref' };
      docMock.mockReturnValue(docRef);
      setDocMock.mockResolvedValue(undefined);

      const result = await createDocument('recipes', 'recipe-1', {
        title: 'Recipe',
      });

      expect(result).toEqual({ success: true, data: 'recipe-1' });
      expect(docMock).toHaveBeenCalledWith(mockDb, 'recipes', 'recipe-1');
      const [[, payload]] = setDocMock.mock.calls;
      expect(payload).toHaveProperty('title', 'Recipe');
      expect(payload).toHaveProperty('createdAt');
      expect(payload).toHaveProperty('updatedAt');
      expect(payload.createdAt).toBeInstanceOf(Timestamp);
      expect(payload.updatedAt).toBeInstanceOf(Timestamp);
    });

    it('returns DALError when Firestore write fails', async () => {
      docMock.mockReturnValue({});
      setDocMock.mockRejectedValue(new Error('permission-denied'));

      const result = await createDocument('recipes', 'recipe-1', {
        title: 'Recipe',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBeInstanceOf(DALError);
        expect(result.error.code).toBe('CREATE_ERROR');
      }
    });
  });

  describe('readDocument', () => {
    it('returns data when document exists', async () => {
      const data = {
        title: 'Recipe',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };
      getDocMock.mockResolvedValue({
        exists: () => true,
        id: 'recipe-1',
        data: () => data,
      });

      const result = await readDocument<BaseDocument & { title: string }>(
        'recipes',
        'recipe-1'
      );

      expect(result).toEqual({
        success: true,
        data: {
          id: 'recipe-1',
          title: 'Recipe',
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        },
      });
      expect(getDocMock).toHaveBeenCalled();
    });

    it('returns null when document does not exist', async () => {
      getDocMock.mockResolvedValue({
        exists: () => false,
      });

      const result = await readDocument('recipes', 'missing');

      expect(result).toEqual({ success: true, data: null });
    });

    it('wraps errors in DALError', async () => {
      getDocMock.mockRejectedValue(new Error('network'));

      const result = await readDocument('recipes', 'recipe-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('READ_ERROR');
      }
    });
  });

  describe('updateDocument', () => {
    it('updates document with timestamp', async () => {
      updateDocMock.mockResolvedValue(undefined);

      const result = await updateDocument('recipes', 'recipe-1', {
        title: 'Updated',
      });

      expect(result).toEqual({ success: true, data: undefined });
      const [[, payload]] = updateDocMock.mock.calls;
      expect(payload).toHaveProperty('title', 'Updated');
      expect(payload).toHaveProperty('updatedAt');
      expect(payload.updatedAt).toBeInstanceOf(Timestamp);
    });

    it('returns DALError when update fails', async () => {
      updateDocMock.mockRejectedValue(new Error('permission-denied'));

      const result = await updateDocument('recipes', 'recipe-1', {
        title: 'Updated',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('UPDATE_ERROR');
      }
    });
  });

  describe('deleteDocument', () => {
    it('deletes a document', async () => {
      deleteDocMock.mockResolvedValue(undefined);

      const result = await deleteDocument('recipes', 'recipe-1');

      expect(result).toEqual({ success: true, data: undefined });
      expect(deleteDocMock).toHaveBeenCalled();
    });

    it('returns DALError when deletion fails', async () => {
      deleteDocMock.mockRejectedValue(new Error('permission-denied'));

      const result = await deleteDocument('recipes', 'recipe-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('DELETE_ERROR');
      }
    });
  });

  describe('queryDocuments', () => {
    it('returns queried documents', async () => {
      const docData = { title: 'Recipe' };
      const docSnap = { id: 'recipe-1', data: () => docData };
      collectionMock.mockReturnValue('collection-ref');
      queryMock.mockReturnValue('query-ref');
      getDocsMock.mockResolvedValue({ docs: [docSnap] });

      const result = await queryDocuments('recipes', []);

      expect(collectionMock).toHaveBeenCalledWith(mockDb, 'recipes');
      expect(queryMock).toHaveBeenCalledWith('collection-ref');
      expect(result).toEqual({
        success: true,
        data: [{ id: 'recipe-1', title: 'Recipe' }],
      });
    });

    it('wraps query errors in DALError', async () => {
      collectionMock.mockReturnValue('collection-ref');
      queryMock.mockReturnValue('query-ref');
      getDocsMock.mockRejectedValue(new Error('firestore unavailable'));

      const result = await queryDocuments('recipes', []);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('QUERY_ERROR');
      }
    });
  });

  describe('getAllDocuments', () => {
    it('delegates to queryDocuments without constraints', async () => {
      const docSnap = { id: 'recipe-1', data: () => ({ title: 'Recipe' }) };
      collectionMock.mockReturnValue('collection-ref');
      queryMock.mockReturnValue('query-ref');
      getDocsMock.mockResolvedValue({ docs: [docSnap] });

      const result = await getAllDocuments('recipes');

      expect(collectionMock).toHaveBeenCalledWith(mockDb, 'recipes');
      expect(result).toEqual({
        success: true,
        data: [{ id: 'recipe-1', title: 'Recipe' }],
      });
    });
  });
});
