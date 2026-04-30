import { Link } from "wouter";
import { Sparkles, Search, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";

export default function NotFound() {
  return (
    <>
      <SEO title="Page not found" description="The page you're looking for doesn't exist." />
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-lg w-full text-center" data-testid="page-not-found">
          <div className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-10 h-10" />
          </div>
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-2">404</p>
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            We can't find that page
          </h1>
          <p className="text-muted-foreground mb-8">
            It might have been moved, sold out, or never existed. Let's get you back to something beautiful.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/" className="inline-block">
              <Button size="lg" className="rounded-full w-full sm:w-auto" data-testid="button-home">
                <Home className="w-4 h-4 mr-2" /> Back to home
              </Button>
            </Link>
            <Link href="/products" className="inline-block">
              <Button variant="outline" size="lg" className="rounded-full w-full sm:w-auto" data-testid="button-browse">
                <Search className="w-4 h-4 mr-2" /> Browse products
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
