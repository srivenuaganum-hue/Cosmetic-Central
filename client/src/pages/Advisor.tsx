import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Sparkles, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ProductGrid } from "@/components/ProductCard";
import { apiRequest } from "@/lib/queryClient";
import type { ProductWithDetails } from "@shared/schema";
import { SEO } from "@/components/SEO";

const SKIN_TYPES = ["Dry", "Oily", "Combination", "Sensitive", "Normal"];
const CONCERNS = ["Anti-aging", "Acne", "Dark Spots", "Dryness", "Dullness", "Pores"];
const BUDGETS = [
  { label: "Under $30", value: 30 },
  { label: "Under $50", value: 50 },
  { label: "Under $100", value: 100 },
  { label: "No limit", value: 999 },
];

interface AdvisorResponse {
  answer: string;
  tips: string[];
  recommendations: ProductWithDetails[];
}

export default function Advisor() {
  const [skinType, setSkinType] = useState<string>("");
  const [concerns, setConcerns] = useState<string[]>([]);
  const [budget, setBudget] = useState<number>(999);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<AdvisorResponse | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const r = await apiRequest("POST", "/api/advisor/recommend", {
        skinType: skinType || undefined,
        concerns: concerns.length > 0 ? concerns : undefined,
        budget,
        question: question || undefined,
      });
      return r.json() as Promise<AdvisorResponse>;
    },
    onSuccess: (data) => setResult(data),
  });

  function toggleConcern(c: string) {
    setConcerns((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">

  <SEO title="AI Beauty Advisor" description="Personalized beauty recommendations based on your skin and goals." />
      <div className="text-center mb-10">
        <Badge variant="outline" className="mb-3"><Sparkles className="w-3 h-3 mr-1" /> AI Powered</Badge>
        <h1 className="font-serif text-3xl md:text-5xl font-bold mb-3">Your beauty advisor</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Tell us about your skin and what you're looking for. We'll handpick a personalized routine in seconds.
        </p>
      </div>

      <Card className="mb-8">
        <CardContent className="p-6 md:p-8 space-y-6">
          <div>
            <label className="text-sm font-medium mb-3 block">What's your skin type?</label>
            <div className="flex flex-wrap gap-2">
              {SKIN_TYPES.map((t) => (
                <button
                  key={t}
                  onClick={() => setSkinType(skinType === t ? "" : t)}
                  className={`px-4 py-2 rounded-full text-sm border-2 hover-elevate ${skinType === t ? "border-primary bg-primary/5 text-primary font-medium" : "border-border"}`}
                  data-testid={`button-skin-${t.toLowerCase()}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-3 block">What concerns do you want to address? (pick any)</label>
            <div className="flex flex-wrap gap-2">
              {CONCERNS.map((c) => (
                <button
                  key={c}
                  onClick={() => toggleConcern(c)}
                  className={`px-4 py-2 rounded-full text-sm border-2 hover-elevate ${concerns.includes(c) ? "border-primary bg-primary/5 text-primary font-medium" : "border-border"}`}
                  data-testid={`button-concern-${c.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-3 block">Your budget</label>
            <div className="flex flex-wrap gap-2">
              {BUDGETS.map((b) => (
                <button
                  key={b.value}
                  onClick={() => setBudget(b.value)}
                  className={`px-4 py-2 rounded-full text-sm border-2 hover-elevate ${budget === b.value ? "border-primary bg-primary/5 text-primary font-medium" : "border-border"}`}
                  data-testid={`button-budget-${b.value}`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-3 block">Anything else? (optional)</label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g., I want a glow without makeup"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                data-testid="input-question"
              />
              <Button onClick={() => mutation.mutate()} disabled={mutation.isPending} data-testid="button-get-recs">
                {mutation.isPending ? "Thinking..." : <><Send className="w-4 h-4 mr-2" /> Get picks</>}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {result && (
        <>
          <Card className="mb-8 bg-gradient-to-br from-primary/5 to-accent/5">
            <CardContent className="p-6 md:p-8">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium mb-1">Beauty Advisor</p>
                  <p className="text-sm leading-relaxed" data-testid="text-advisor-answer">{result.answer}</p>
                </div>
              </div>
              <ul className="space-y-2 mt-4 pl-13 ml-13 text-sm">
                {result.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 ml-13">
                    <span className="w-1 h-1 rounded-full bg-primary mt-2" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <h2 className="font-serif text-2xl font-bold mb-6">Picked just for you</h2>
          {result.recommendations.length > 0 ? (
            <ProductGrid products={result.recommendations} />
          ) : (
            <p className="text-muted-foreground text-center py-12">No matches found. Try adjusting your filters!</p>
          )}
        </>
      )}
    </div>
  );
}
