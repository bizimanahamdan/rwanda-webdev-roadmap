import { FileText, Download, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

interface FileListProps {
  files: Array<{
    id: number;
    fileName: string;
    fileUrl: string;
    fileSize?: number | null;
    description?: string | null;
    createdAt: Date;
  }>;
  onDeleteSuccess?: () => void;
}

export function FileList({ files, onDeleteSuccess }: FileListProps) {
  const deleteMutation = trpc.files.delete.useMutation();

  const handleDelete = async (fileId: number) => {
    if (!confirm("Are you sure you want to delete this file?")) return;

    try {
      await deleteMutation.mutateAsync({ fileId });
      toast.success("File deleted successfully");
      onDeleteSuccess?.();
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error("Failed to delete file");
    }
  };

  const formatFileSize = (bytes?: number | null) => {
    if (!bytes) return "Unknown";
    const mb = bytes / 1024 / 1024;
    if (mb > 1) return `${mb.toFixed(2)} MB`;
    const kb = bytes / 1024;
    return `${kb.toFixed(2)} KB`;
  };

  if (files.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-12 h-12 text-[#ffe0cc] mx-auto mb-4" />
        <p className="text-[#6c5b47] font-medium">No files uploaded yet</p>
        <p className="text-sm text-[#b8a89a]">
          Upload your first learning resource to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {files.map((file) => (
        <div
          key={file.id}
          className="flex items-start justify-between p-4 bg-white rounded-lg border border-[#ffe0cc] hover:shadow-md transition-shadow"
        >
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <FileText className="w-5 h-5 text-[#ff8c42] mt-1 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <h4 className="font-medium text-[#2d3436] truncate">
                {file.fileName}
              </h4>
              {file.description && (
                <p className="text-sm text-[#6c5b47] line-clamp-2 mt-1">
                  {file.description}
                </p>
              )}
              <div className="flex items-center gap-4 mt-2 text-xs text-[#b8a89a]">
                <span>{formatFileSize(file.fileSize)}</span>
                <span>
                  Uploaded {formatDistanceToNow(new Date(file.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-4 flex-shrink-0">
            <a href={file.fileUrl} download target="_blank" rel="noopener noreferrer">
              <Button
                size="sm"
                variant="outline"
                className="text-[#ff8c42] border-[#ff8c42] hover:bg-[#ff8c42]/10"
              >
                <Download className="w-4 h-4" />
              </Button>
            </a>
            <Button
              size="sm"
              variant="outline"
              className="text-red-500 border-red-200 hover:bg-red-50"
              onClick={() => handleDelete(file.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
