import { useState, useEffect } from "react";
import { ChevronDown, MapPin, ExternalLink, Award, Zap, Upload } from "lucide-react";
import roadmapData from "../../../roadmap-data.json";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

/**
 * Design Philosophy: Warm Educational with Organic Shapes
 * - Color Palette: Warm sunset orange (#ff8c42), coral (#ff6b6b), sage green (#52b788)
 * - Typography: Fredoka for headings (friendly, rounded), Outfit for body (modern, approachable)
 * - Layout: Flowing, organic with rounded shapes and smooth transitions
 * - Interactions: Playful, encouraging with celebration micro-animations
 */

interface Phase {
  id: number;
  name: string;
  duration: string;
  icon: string;
  color: string;
  description: string;
  skills: Skill[];
}

interface Skill {
  name: string;
  topics: string[];
  resources: Resource[];
}

interface Resource {
  title: string;
  url: string;
  type: string;
}

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [expandedPhase, setExpandedPhase] = useState<number | null>(1);
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);
  const [completedPhases, setCompletedPhases] = useState<number[]>([]);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY;
      const progress = (scrollTop / (documentHeight - windowHeight)) * 100;
      setScrollProgress(Math.min(progress, 100));
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const togglePhaseCompletion = (phaseId: number) => {
    setCompletedPhases((prev) =>
      prev.includes(phaseId)
        ? prev.filter((id) => id !== phaseId)
        : [...prev, phaseId]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fffbf0] via-[#fff9f3] to-[#ffe0cc]">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#ff8c42] via-[#ff6b6b] to-[#52b788] z-50" style={{ width: `${scrollProgress}%` }} />

      {/* Header with Auth */}
      <header className="sticky top-1 z-40 bg-white/80 backdrop-blur-md border-b border-[#ffe0cc]">
        <div className="container py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[#2d3436]">WebDev Roadmap</h1>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-[#6c5b47]">Welcome, {user?.name || "Developer"}!</span>
                <Button variant="outline" size="sm" className="text-[#ff8c42] border-[#ff8c42]">
                  Dashboard
                </Button>
              </>
            ) : (
              <Button 
                size="sm" 
                className="bg-[#ff8c42] hover:bg-[#ff7a2a] text-white"
                onClick={() => window.location.href = getLoginUrl()}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-[#ff8c42] rounded-full mix-blend-multiply filter blur-3xl animate-pulse" />
          <div className="absolute top-40 right-10 w-72 h-72 bg-[#52b788] rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-2000" />
          <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-[#ff6b6b] rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-4000" />
        </div>

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6">
              <div className="inline-block">
                <span className="px-4 py-2 bg-[#ff8c42]/10 text-[#ff8c42] rounded-full text-sm font-semibold">
                  🚀 Your Learning Journey Starts Here
                </span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-[#2d3436] leading-tight">
                Master Web Development in Rwanda
              </h1>
              <p className="text-lg text-[#6c5b47] max-w-lg">
                A comprehensive roadmap designed for 17-year-olds in Rwanda. Learn from fundamentals to full-stack development with local community support.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center gap-2 text-[#2d3436]">
                  <Award className="w-5 h-5 text-[#ff8c42]" />
                  <span className="font-semibold">5 Learning Phases</span>
                </div>
                <div className="flex items-center gap-2 text-[#2d3436]">
                  <Zap className="w-5 h-5 text-[#ff6b6b]" />
                  <span className="font-semibold">12-15 Months</span>
                </div>
              </div>
              {isAuthenticated && (
                <div className="flex gap-4">
                  <Button 
                    className="bg-[#ff8c42] hover:bg-[#ff7a2a] text-white px-6 py-3 rounded-full font-semibold"
                    onClick={() => window.location.href = '/dashboard'}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Go to Dashboard
                  </Button>
                </div>
              )}
            </div>

            {/* Right Image */}
            <div className="relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://d2xsxph8kpxj0f.cloudfront.net/310519663589983855/Mz77juGLDhJkisB6yChnHc/hero-learning-journey-AJPwqTSy2cUMTcWQNtBb3d.webp"
                  alt="Learning Journey"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Skill Progression Visualization */}
      <section className="py-20 px-4">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d3436] mb-4">Your Learning Journey</h2>
            <p className="text-lg text-[#6c5b47] max-w-2xl mx-auto">
              Progress through five interconnected phases, each building on the previous one
            </p>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-xl">
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310519663589983855/Mz77juGLDhJkisB6yChnHc/skill-progression-visual-nPpAGdvuPwKBVw947rMDVM.webp"
              alt="Skill Progression"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </section>

      {/* Detailed Roadmap */}
      <section className="py-20 px-4">
        <div className="container">
          <div className="space-y-6">
            {(roadmapData.phases as Phase[]).map((phase, index) => (
              <div
                key={phase.id}
                className="group rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg"
                style={{ backgroundColor: `${phase.color}15` }}
              >
                <button
                  onClick={() => setExpandedPhase(expandedPhase === phase.id ? null : phase.id)}
                  className="w-full p-6 flex items-center justify-between hover:bg-black/5 transition-colors"
                >
                  <div className="flex items-center gap-4 text-left">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
                      style={{ backgroundColor: phase.color }}
                    >
                      {phase.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-2xl font-bold text-[#2d3436]">
                          Phase {phase.id}: {phase.name}
                        </h3>
                        {completedPhases.includes(phase.id) && (
                          <span className="text-xl">✨</span>
                        )}
                      </div>
                      <p className="text-[#6c5b47] mt-1">{phase.description}</p>
                      <p className="text-sm text-[#ff8c42] font-semibold mt-2">
                        ⏱️ {phase.duration}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className="w-6 h-6 text-[#2d3436] transition-transform duration-300"
                    style={{
                      transform:
                        expandedPhase === phase.id ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  />
                </button>

                {expandedPhase === phase.id && (
                  <div className="px-6 pb-6 space-y-4 border-t-2" style={{ borderColor: `${phase.color}30` }}>
                    {phase.skills.map((skill) => (
                      <div key={skill.name} className="rounded-xl bg-white/50 overflow-hidden">
                        <button
                          onClick={() =>
                            setExpandedSkill(
                              expandedSkill === skill.name ? null : skill.name
                            )
                          }
                          className="w-full p-4 flex items-center justify-between hover:bg-black/5 transition-colors"
                        >
                          <h4 className="font-semibold text-[#2d3436]">
                            {skill.name}
                          </h4>
                          <ChevronDown
                            className="w-5 h-5 text-[#6c5b47] transition-transform duration-300"
                            style={{
                              transform:
                                expandedSkill === skill.name
                                  ? "rotate(180deg)"
                                  : "rotate(0deg)",
                            }}
                          />
                        </button>

                        {expandedSkill === skill.name && (
                          <div className="px-4 pb-4 space-y-4 border-t border-[#ffe0cc]">
                            <div>
                              <p className="text-sm font-semibold text-[#ff8c42] mb-2">
                                Topics to Master:
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {skill.topics.map((topic) => (
                                  <span
                                    key={topic}
                                    className="px-3 py-1 bg-[#ff8c42]/10 text-[#ff8c42] rounded-full text-sm font-medium"
                                  >
                                    {topic}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-[#52b788] mb-2">
                                Learning Resources:
                              </p>
                              <div className="space-y-2">
                                {skill.resources.map((resource) => (
                                  <a
                                    key={resource.title}
                                    href={resource.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between p-3 bg-[#52b788]/10 rounded-lg hover:bg-[#52b788]/20 transition-colors group"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-medium text-[#2d3436]">
                                        {resource.title}
                                      </span>
                                      <span className="text-xs px-2 py-1 bg-[#52b788]/20 text-[#52b788] rounded-full">
                                        {resource.type}
                                      </span>
                                    </div>
                                    <ExternalLink className="w-4 h-4 text-[#52b788] opacity-0 group-hover:opacity-100 transition-opacity" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    <button
                      onClick={() => togglePhaseCompletion(phase.id)}
                      className="w-full mt-4 py-3 rounded-lg font-semibold transition-all duration-300"
                      style={{
                        backgroundColor: completedPhases.includes(phase.id)
                          ? phase.color
                          : `${phase.color}20`,
                        color: completedPhases.includes(phase.id)
                          ? "white"
                          : phase.color,
                      }}
                    >
                      {completedPhases.includes(phase.id)
                        ? "✓ Phase Completed!"
                        : "Mark as Completed"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Local Resources */}
      <section className="py-20 px-4 bg-gradient-to-r from-[#ff8c42]/5 via-transparent to-[#52b788]/5">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d3436] mb-4">
              🌍 Local Resources in Rwanda
            </h2>
            <p className="text-lg text-[#6c5b47] max-w-2xl mx-auto">
              Connect with thriving tech communities and innovation hubs in Rwanda
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {roadmapData.localResources.map((resource) => (
              <Card
                key={resource.name}
                className="p-6 rounded-2xl border-2 border-[#ffe0cc] hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-[#2d3436]">
                    {resource.name}
                  </h3>
                  <span className="px-3 py-1 bg-[#ff8c42]/10 text-[#ff8c42] rounded-full text-xs font-semibold">
                    {resource.type}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#6c5b47] mb-3">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">{resource.location}</span>
                </div>
                <p className="text-[#2d3436] mb-4">{resource.description}</p>
                <a
                  href={resource.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#ff8c42] font-semibold hover:gap-3 transition-all"
                >
                  Visit Website
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Career Path */}
      <section className="py-20 px-4">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d3436] mb-4">
              📈 Your Career Path
            </h2>
            <p className="text-lg text-[#6c5b47] max-w-2xl mx-auto">
              Timeline and milestones from age 17 to professional developer
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {roadmapData.careerPath.map((milestone, index) => (
              <div
                key={index}
                className="relative rounded-2xl p-6 bg-white border-2 border-[#ffe0cc] hover:shadow-lg transition-all duration-300"
              >
                <div className="absolute -top-4 left-6 px-3 py-1 bg-gradient-to-r from-[#ff8c42] to-[#ff6b6b] text-white rounded-full text-sm font-bold">
                  {milestone.age}
                </div>
                <h3 className="text-lg font-bold text-[#2d3436] mt-4 mb-2">
                  {milestone.milestone}
                </h3>
                <p className="text-sm text-[#6c5b47] mb-4">
                  {milestone.description}
                </p>
                <ul className="space-y-2">
                  {milestone.actions.map((action) => (
                    <li
                      key={action}
                      className="text-sm text-[#2d3436] flex items-start gap-2"
                    >
                      <span className="text-[#ff8c42] font-bold mt-0.5">→</span>
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tips Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#ff8c42]/10 via-[#ff6b6b]/5 to-[#52b788]/10">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d3436] mb-4">
              💡 Pro Tips for Success
            </h2>
            <p className="text-lg text-[#6c5b47] max-w-2xl mx-auto">
              Proven strategies from experienced developers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roadmapData.tips.map((tip) => (
              <Card
                key={tip.title}
                className="p-6 rounded-2xl border-2 border-[#ffe0cc] bg-white hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <h3 className="text-lg font-bold text-[#2d3436] mb-3">
                  {tip.title}
                </h3>
                <p className="text-[#6c5b47]">{tip.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Community Section */}
      <section className="py-20 px-4">
        <div className="container">
          <div className="rounded-3xl overflow-hidden shadow-2xl">
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310519663589983855/Mz77juGLDhJkisB6yChnHc/rwandan-tech-community-4UcSbYnUVeLL4bbUbDsvwZ.webp"
              alt="Rwandan Tech Community"
              className="w-full h-auto object-cover"
            />
          </div>
          <div className="mt-12 text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-[#2d3436] mb-4">
              Join the Rwandan Tech Community
            </h2>
            <p className="text-lg text-[#6c5b47] mb-6">
              You're not alone in this journey. Connect with thousands of developers in Rwanda who are building the future of technology. Visit kLab, attend meetups, and grow together.
            </p>
            <Button className="bg-[#ff8c42] hover:bg-[#ff7a2a] text-white px-8 py-3 rounded-full font-semibold text-lg transition-all duration-300 hover:shadow-lg">
              Find a Community Near You
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-gradient-to-r from-[#ff8c42]/5 to-[#52b788]/5 border-t-2 border-[#ffe0cc]">
        <div className="container text-center">
          <p className="text-[#6c5b47] mb-2">
            Built with ❤️ for aspiring developers in Rwanda
          </p>
          <p className="text-sm text-[#b8a89a]">
            Last updated: April 2026 | Keep learning, keep building, keep growing
          </p>
        </div>
      </footer>
    </div>
  );
}
