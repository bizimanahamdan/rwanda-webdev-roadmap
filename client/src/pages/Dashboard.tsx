import { useState } from "react";
import { Upload, LogOut, FileText, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { FileUploadDialog } from "@/components/FileUploadDialog";
import { FileList } from "@/components/FileList";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import roadmapData from "../../../roadmap-data.json";

interface Phase {
  id: number;
  name: string;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedPhaseId, setSelectedPhaseId] = useState<number | undefined>();

  // Fetch user's files and progress
  const filesQuery = trpc.files.list.useQuery();
  const progressQuery = trpc.progress.list.useQuery();
  const progressMutation = trpc.progress.update.useMutation();

  const phases = (roadmapData.phases as Phase[]) || [];

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handlePhaseCompletion = async (phaseId: number, isCompleted: boolean) => {
    try {
      await progressMutation.mutateAsync({
        phaseId,
        isCompleted: isCompleted ? 1 : 0,
      });
      toast.success(isCompleted ? "Phase marked as completed!" : "Phase marked as incomplete");
      progressQuery.refetch();
    } catch (error) {
      console.error("Failed to update progress:", error);
      toast.error("Failed to update progress");
    }
  };

  const getPhaseProgress = (phaseId: number) => {
    return progressQuery.data?.find((p) => p.phaseId === phaseId);
  };

  const completedPhases = progressQuery.data?.filter((p) => p.isCompleted).length || 0;
  const totalPhases = phases.length;
  const progressPercentage = totalPhases > 0 ? (completedPhases / totalPhases) * 100 : 0;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[#6c5b47]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fffbf0] via-[#fff9f3] to-[#ffe0cc]">
      {/* Header */}
      <header className="bg-white border-b border-[#ffe0cc]">
        <div className="container py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#2d3436]">My Learning Dashboard</h1>
            <p className="text-[#6c5b47] mt-1">Welcome back, {user.name}!</p>
          </div>
          <Button
            variant="outline"
            className="text-red-500 border-red-200 hover:bg-red-50"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Progress & Files */}
          <div className="lg:col-span-2 space-y-8">
            {/* Progress Overview */}
            <Card className="p-6 rounded-2xl border-2 border-[#ffe0cc]">
              <h2 className="text-2xl font-bold text-[#2d3436] mb-4">Your Progress</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-[#2d3436]">
                      Phases Completed
                    </span>
                    <span className="text-sm font-bold text-[#ff8c42]">
                      {completedPhases} of {totalPhases}
                    </span>
                  </div>
                  <div className="w-full bg-[#ffe0cc] rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-[#ff8c42] to-[#ff6b6b] h-3 rounded-full transition-all duration-500"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Learning Phases */}
            <div>
              <h2 className="text-2xl font-bold text-[#2d3436] mb-4">Learning Phases</h2>
              <div className="space-y-3">
                {phases.map((phase) => {
                  const progress = getPhaseProgress(phase.id);
                  const isCompleted = progress?.isCompleted === 1;

                  return (
                    <Card
                      key={phase.id}
                      className="p-4 rounded-xl border-2 border-[#ffe0cc] hover:shadow-md transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          {isCompleted ? (
                            <CheckCircle2 className="w-6 h-6 text-[#52b788] flex-shrink-0" />
                          ) : (
                            <Clock className="w-6 h-6 text-[#ff8c42] flex-shrink-0" />
                          )}
                          <div>
                            <h3 className="font-semibold text-[#2d3436]">
                              Phase {phase.id}: {phase.name}
                            </h3>
                            <p className="text-sm text-[#6c5b47]">
                              {isCompleted ? "✓ Completed" : "In Progress"}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant={isCompleted ? "default" : "outline"}
                          onClick={() =>
                            handlePhaseCompletion(phase.id, !isCompleted)
                          }
                          disabled={progressMutation.isPending}
                          className={
                            isCompleted
                              ? "bg-[#52b788] hover:bg-[#4a9d7a] text-white"
                              : "text-[#ff8c42] border-[#ff8c42]"
                          }
                        >
                          {isCompleted ? "✓ Completed" : "Mark Complete"}
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Uploaded Files */}
            <Card className="p-6 rounded-2xl border-2 border-[#ffe0cc]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-[#2d3436]">My Resources</h2>
                <Button
                  size="sm"
                  className="bg-[#ff8c42] hover:bg-[#ff7a2a] text-white"
                  onClick={() => {
                    setSelectedPhaseId(undefined);
                    setUploadDialogOpen(true);
                  }}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload File
                </Button>
              </div>

              {filesQuery.isLoading ? (
                <div className="text-center py-8">
                  <p className="text-[#6c5b47]">Loading files...</p>
                </div>
              ) : (
                <FileList
                  files={filesQuery.data || []}
                  onDeleteSuccess={() => filesQuery.refetch()}
                />
              )}
            </Card>
          </div>

          {/* Right Column: Stats */}
          <div className="space-y-6">
            {/* Profile Card */}
            <Card className="p-6 rounded-2xl border-2 border-[#ffe0cc] bg-gradient-to-br from-[#ff8c42]/10 to-[#ff6b6b]/10">
              <h3 className="text-lg font-bold text-[#2d3436] mb-4">Profile</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-[#6c5b47] font-medium">Name</p>
                  <p className="text-sm font-semibold text-[#2d3436]">{user.name}</p>
                </div>
                <div>
                  <p className="text-xs text-[#6c5b47] font-medium">Email</p>
                  <p className="text-sm font-semibold text-[#2d3436]">{user.email}</p>
                </div>
                <div>
                  <p className="text-xs text-[#6c5b47] font-medium">Member Since</p>
                  <p className="text-sm font-semibold text-[#2d3436]">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Card>

            {/* Stats */}
            <Card className="p-6 rounded-2xl border-2 border-[#ffe0cc]">
              <h3 className="text-lg font-bold text-[#2d3436] mb-4">Statistics</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-[#6c5b47] font-medium mb-1">Files Uploaded</p>
                  <p className="text-2xl font-bold text-[#ff8c42]">
                    {filesQuery.data?.length || 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6c5b47] font-medium mb-1">Phases Completed</p>
                  <p className="text-2xl font-bold text-[#52b788]">{completedPhases}</p>
                </div>
                <div>
                  <p className="text-xs text-[#6c5b47] font-medium mb-1">Progress</p>
                  <p className="text-2xl font-bold text-[#ff6b6b]">
                    {Math.round(progressPercentage)}%
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* File Upload Dialog */}
      <FileUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        phaseId={selectedPhaseId}
        onSuccess={() => filesQuery.refetch()}
      />
    </div>
  );
}
