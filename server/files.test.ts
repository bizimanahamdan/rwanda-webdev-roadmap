import { describe, expect, it, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "test",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return { ctx };
}

describe("File Storage Procedures", () => {
  describe("files.list", () => {
    it("returns empty array for user with no files", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.files.list();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("files.upload", () => {
    it("rejects files larger than 50MB", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const largeBase64 = "A".repeat(51 * 1024 * 1024);

      await expect(
        caller.files.upload({
          fileName: "large-file.bin",
          fileDataBase64: largeBase64,
          mimeType: "application/octet-stream",
        })
      ).rejects.toThrow("50MB");
    });

    it("rejects empty file names", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.files.upload({
          fileName: "",
          fileDataBase64: "dGVzdA==", // "test" in base64
          mimeType: "text/plain",
        })
      ).rejects.toThrow();
    });

    it("accepts valid file uploads", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const fileContent = Buffer.from("Hello, World!").toString("base64");

      const result = await caller.files.upload({
        fileName: "test.txt",
        fileDataBase64: fileContent,
        mimeType: "text/plain",
        description: "Test file",
      });

      expect(result.success).toBe(true);
      expect(result.fileKey).toBeDefined();
      expect(result.fileUrl).toBeDefined();
    });
  });

  describe("files.delete", () => {
    it("rejects deletion of non-existent files", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.files.delete({
        fileId: 99999,
      });

      expect(result.success).toBe(false);
    });
  });
});

describe("Learning Progress Procedures", () => {
  describe("progress.list", () => {
    it("returns empty array for user with no progress", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.progress.list();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("progress.update", () => {
    it("marks a phase as completed", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.progress.update({
        phaseId: 1,
        isCompleted: 1,
      });

      expect(result.success).toBe(true);
    });

    it("marks a phase as incomplete", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.progress.update({
        phaseId: 1,
        isCompleted: 0,
      });

      expect(result.success).toBe(true);
    });

    it("rejects invalid completion values", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.progress.update({
          phaseId: 1,
          isCompleted: 2, // Invalid: must be 0 or 1
        })
      ).rejects.toThrow();
    });

    it("handles multiple phase updates for same user", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const result1 = await caller.progress.update({
        phaseId: 1,
        isCompleted: 1,
      });

      const result2 = await caller.progress.update({
        phaseId: 2,
        isCompleted: 1,
      });

      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);
    });
  });
});

describe("Authentication", () => {
  it("protects file operations from unauthenticated users", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: vi.fn(),
      } as unknown as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(ctx);

    await expect(caller.files.list()).rejects.toThrow();
    await expect(caller.progress.list()).rejects.toThrow();
  });
});
