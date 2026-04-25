import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, files, InsertFile, learningProgress, InsertLearningProgress } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// File storage queries
export async function uploadFile(file: InsertFile): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upload file: database not available");
    return;
  }

  try {
    await db.insert(files).values(file);
  } catch (error) {
    console.error("[Database] Failed to upload file:", error);
    throw error;
  }
}

export async function getUserFiles(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get files: database not available");
    return [];
  }

  try {
    const result = await db.select().from(files).where(eq(files.userId, userId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to get user files:", error);
    return [];
  }
}

export async function deleteFile(fileId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete file: database not available");
    return false;
  }

  try {
    await db.delete(files).where(
      and(eq(files.id, fileId), eq(files.userId, userId))
    );
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete file:", error);
    return false;
  }
}

// Learning progress queries
export async function updateLearningProgress(progress: InsertLearningProgress): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update progress: database not available");
    return;
  }

  try {
    await db.insert(learningProgress).values(progress).onDuplicateKeyUpdate({
      set: {
        isCompleted: progress.isCompleted,
        completedAt: progress.completedAt,
        updatedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("[Database] Failed to update progress:", error);
    throw error;
  }
}

export async function getUserProgress(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get progress: database not available");
    return [];
  }

  try {
    const result = await db.select().from(learningProgress).where(eq(learningProgress.userId, userId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to get user progress:", error);
    return [];
  }
}
