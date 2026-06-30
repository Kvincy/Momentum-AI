import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Play, CheckCircle2, ShieldAlert } from "lucide-react";

interface OnboardingProps {
  onComplete: () => void;
}

export default function OnboardingView({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);

  const slides = [
    {
      title: "The problem isn't remembering.",
      subtitle: "The problem is starting.",
      description: "Traditional task managers notify you about your deadlines, but they do nothing to solve the psychological friction of taking the first step. They cause guilt, not productivity.",
      badge: "The Starting Inertia",
      icon: <ShieldAlert className="w-12 h-12 text-urgent-custom" />,
    },
    {
      title: "Active Preparation.",
      subtitle: "Your workspace is ready before you are.",
      description: "When you start a mission in Momentum, our AI compiles resources, drafts outlines, prepares relevant browser tabs, and organizes your immediate environment. You don't have to think—just click.",
      badge: "Execution Mode",
      icon: <Play className="w-12 h-12 text-amber-custom" />,
    },
    {
      title: "Micro-actions over large goals.",
      subtitle: "Eliminating the fear of starting.",
      description: "Momentum breaks massive objectives into 2-minute starter plans, automatically tracks your postponement habits, schedules custom focus windows, and tells you exactly what to do next.",
      badge: "The Learning Engine",
      icon: <CheckCircle2 className="w-12 h-12 text-charcoal" />,
    },
  ];

  return (
    <div id="onboarding-screen" className="min-h-screen bg-bone flex flex-col justify-between p-8 md:p-16">
      {/* Header */}
      <div className="flex justify-between items-center w-full max-w-5xl mx-auto">
        <span className="font-display font-bold tracking-tight text-xl text-charcoal">
          MOMENTUM <span className="text-amber-custom">AI</span>
        </span>
        <button
          onClick={onComplete}
          className="text-muted-grey hover:text-charcoal text-sm transition-colors cursor-pointer"
        >
          Skip Introduction
        </button>
      </div>

      {/* Main Slide Carousel */}
      <div className="my-auto w-full max-w-3xl mx-auto py-12">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="space-y-6"
        >
          <div className="inline-block px-3 py-1 bg-border-custom text-charcoal text-xs font-mono tracking-wider uppercase rounded">
            {slides[step].badge}
          </div>
          
          <div className="flex items-start gap-4">
            {slides[step].icon}
            <div className="space-y-2">
              <h1 className="text-4xl md:text-5xl font-display font-bold text-charcoal tracking-tight leading-none">
                {slides[step].title}
              </h1>
              <h2 className="text-2xl md:text-3xl font-sans font-light text-muted-grey">
                {slides[step].subtitle}
              </h2>
            </div>
          </div>

          <p className="text-lg text-muted-grey leading-relaxed max-w-2xl font-light">
            {slides[step].description}
          </p>
        </motion.div>
      </div>

      {/* Footer Navigation */}
      <div className="w-full max-w-5xl mx-auto flex justify-between items-center border-t border-border-custom pt-8">
        {/* Step dots */}
        <div className="flex gap-2">
          {slides.map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-300 ${
                i === step ? "w-8 bg-amber-custom" : "w-2 bg-border-custom"
              }`}
            />
          ))}
        </div>

        {/* Action Button */}
        <div>
          {step < slides.length - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="px-6 py-3 bg-charcoal text-bone font-medium hover:bg-opacity-90 rounded flex items-center gap-2 transition-colors cursor-pointer"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onComplete}
              className="px-8 py-4 bg-amber-custom text-bone font-semibold tracking-tight hover:bg-opacity-90 rounded flex items-center gap-2 shadow-sm transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              Enter Momentum Workspace <Play className="w-4 h-4 fill-bone" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
