import { Component, type ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: unknown) {
    console.error("[ErrorBoundary]", error, info);
  }

  reset = () => {
    this.setState({ error: null });
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
          <div className="max-w-md w-full text-center" data-testid="error-boundary">
            <div className="w-16 h-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h1 className="font-serif text-3xl font-bold mb-3">Something went wrong</h1>
            <p className="text-muted-foreground mb-6">
              We hit a small snag rendering this page. Try refreshing — your session and cart are safe.
            </p>
            {import.meta.env.DEV && (
              <pre className="text-xs text-left bg-muted rounded-lg p-3 mb-6 overflow-auto max-h-40">
                {this.state.error.message}
              </pre>
            )}
            <Button onClick={this.reset} className="rounded-full" data-testid="button-error-reset">
              <RefreshCw className="w-4 h-4 mr-2" /> Refresh page
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
