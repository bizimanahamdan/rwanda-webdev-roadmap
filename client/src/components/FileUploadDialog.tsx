import { useState } from "react";
import { Upload, X, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface FileUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  phaseId?: number;
  onSuccess?: () => void;
}

export function FileUploadDialog({
  open,
  onOpenChange,
  phaseId,
  onSuccess,
}: FileUploadDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const uploadMutation = trpc.files.upload.useMutation();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 50 * 1024 * 1024) {
        toast.error("File size must be less than 50MB");
        return;
      }
      setFile(selectedFile);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Extract base64 part after the comma
        const base64 = result.split(',')[1] || result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a file");
      return;
    }

    setIsUploading(true);
    try {
      // Convert file to base64
      const fileDataBase64 = await fileToBase64(file);

      await uploadMutation.mutateAsync({
        fileName: file.name,
        fileDataBase64,
        mimeType: file.type || undefined,
        description: description || undefined,
        phaseId: phaseId,
      });

      toast.success("File uploaded successfully!");
      setFile(null);
      setDescription("");
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error(error instanceof Error ? error.message : "Failed to upload file");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Learning Resource</DialogTitle>
          <DialogDescription>
            Share your learning materials, notes, or project files with the community
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* File Input */}
          <div className="border-2 border-dashed border-[#ffe0cc] rounded-lg p-6 text-center hover:bg-[#fff9f3] transition-colors cursor-pointer">
            <label htmlFor="file-input" className="cursor-pointer">
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-8 h-8 text-[#ff8c42]" />
                <span className="text-sm font-medium text-[#2d3436]">
                  {file ? file.name : "Click to select a file"}
                </span>
                <span className="text-xs text-[#6c5b47]">
                  or drag and drop (Max 50MB)
                </span>
              </div>
              <input
                id="file-input"
                type="file"
                onChange={handleFileChange}
                className="hidden"
                disabled={isUploading}
              />
            </label>
          </div>

          {/* File Info */}
          {file && (
            <div className="flex items-center justify-between p-3 bg-[#ff8c42]/10 rounded-lg">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#ff8c42]" />
                <div className="text-sm">
                  <p className="font-medium text-[#2d3436]">{file.name}</p>
                  <p className="text-xs text-[#6c5b47]">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                onClick={() => setFile(null)}
                disabled={isUploading}
                className="text-[#ff8c42] hover:text-[#ff6b6b]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-[#2d3436] mb-2 block">
              Description (Optional)
            </label>
            <Textarea
              placeholder="Describe what this file contains..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isUploading}
              className="resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className="bg-[#ff8c42] hover:bg-[#ff7a2a] text-white"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
