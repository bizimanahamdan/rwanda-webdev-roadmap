import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { storagePut } from "./storage";
import { uploadFile, getUserFiles, deleteFile, updateLearningProgress, getUserProgress } from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // File storage procedures
  files: router({
    // Get all files for the current user
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getUserFiles(ctx.user.id);
    }),

    // Upload a new file (accepts base64 encoded data)
    upload: protectedProcedure
      .input(
        z.object({
          fileName: z.string().min(1).max(255),
          fileDataBase64: z.string(), // Base64 encoded file data
          mimeType: z.string().optional(),
          description: z.string().optional(),
          phaseId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          // Decode base64 to buffer
          const fileBuffer = Buffer.from(input.fileDataBase64, 'base64');
          
          // Validate file size (50MB limit)
          const MAX_FILE_SIZE = 50 * 1024 * 1024;
          if (fileBuffer.length > MAX_FILE_SIZE) {
            throw new Error("File size exceeds 50MB limit");
          }

          // Generate unique file key
          const timestamp = Date.now();
          const fileKey = `${ctx.user.id}/files/${timestamp}-${input.fileName}`;

          // Upload to S3
          const { url } = await storagePut(fileKey, fileBuffer, input.mimeType);

          // Save metadata to database
          await uploadFile({
            userId: ctx.user.id,
            fileName: input.fileName,
            fileKey,
            fileUrl: url,
            mimeType: input.mimeType,
            fileSize: fileBuffer.length,
            phaseId: input.phaseId,
            description: input.description,
          });

          return {
            success: true,
            fileKey,
            fileUrl: url,
          };
        } catch (error) {
          console.error("[Files] Upload failed:", error);
          throw new Error(error instanceof Error ? error.message : "Failed to upload file");
        }
      }),

    // Delete a file
    delete: protectedProcedure
      .input(z.object({ fileId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const success = await deleteFile(input.fileId, ctx.user.id);
        return { success };
      }),
  }),

  // Learning progress procedures
  progress: router({
    // Get user's learning progress
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getUserProgress(ctx.user.id);
    }),

    // Update learning progress for a phase
    update: protectedProcedure
      .input(
        z.object({
          phaseId: z.number(),
          isCompleted: z.number().min(0).max(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          await updateLearningProgress({
            userId: ctx.user.id,
            phaseId: input.phaseId,
            isCompleted: input.isCompleted,
            completedAt: input.isCompleted ? new Date() : null,
          });

          return { success: true };
        } catch (error) {
          console.error("[Progress] Update failed:", error);
          throw new Error("Failed to update progress");
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
