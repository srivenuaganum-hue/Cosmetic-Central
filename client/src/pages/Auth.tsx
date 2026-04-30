import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { SEO } from "@/components/SEO";

export default function Auth() {
  const { user, login, register } = useAuth();
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState("login");
  const [loading, setLoading] = useState(false);

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regFullName, setRegFullName] = useState("");
  const [regPassword, setRegPassword] = useState("");

  useEffect(() => {
    if (user) setLocation("/");
  }, [user, setLocation]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try { await login(loginUsername, loginPassword); }
    finally { setLoading(false); }
  }
  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try { await register({ username: regUsername, email: regEmail, fullName: regFullName, password: regPassword }); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-[calc(100vh-200px)] grid md:grid-cols-2">

  <SEO title="Sign in" description="Sign in to your Cosmetic Center account or create one to start shopping." />
      <div className="hidden md:block relative bg-gradient-to-br from-primary to-accent">
        <img src="https://images.unsplash.com/photo-1522335789203-aaa2f6e3ec53?w=1200" alt="" className="w-full h-full object-cover mix-blend-overlay opacity-50" />
        <div className="absolute inset-0 flex items-center justify-center p-12 text-primary-foreground">
          <div className="max-w-md text-center">
            <Sparkles className="w-12 h-12 mx-auto mb-4" />
            <h2 className="font-serif text-4xl font-bold mb-4">Beauty awaits</h2>
            <p className="opacity-90 leading-relaxed">
              Join COSMETIC CENTER for personalized beauty picks, exclusive launches, and rewards on every order.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 md:p-12">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 md:p-8">
            <h1 className="font-serif text-2xl font-bold mb-2">Welcome</h1>
            <p className="text-sm text-muted-foreground mb-6">Sign in or create an account to continue.</p>

            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger value="login" data-testid="tab-login">Sign in</TabsTrigger>
                <TabsTrigger value="register" data-testid="tab-register">Create account</TabsTrigger>
              </TabsList>
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4 mt-4">
                  <div>
                    <Label>Username</Label>
                    <Input value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} required data-testid="input-login-username" />
                  </div>
                  <div>
                    <Label>Password</Label>
                    <Input type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required data-testid="input-login-password" />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full" data-testid="button-submit-login">
                    {loading ? "Signing in..." : "Sign in"}
                  </Button>
                  <div className="text-xs text-center text-muted-foreground bg-muted p-3 rounded-md">
                    <p className="font-medium mb-1">Demo account</p>
                    <p>Username: <strong>demo</strong> · Password: <strong>demo1234</strong></p>
                  </div>
                </form>
              </TabsContent>
              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4 mt-4">
                  <div>
                    <Label>Full name</Label>
                    <Input value={regFullName} onChange={(e) => setRegFullName(e.target.value)} required data-testid="input-reg-name" />
                  </div>
                  <div>
                    <Label>Username</Label>
                    <Input value={regUsername} onChange={(e) => setRegUsername(e.target.value)} required data-testid="input-reg-username" />
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required data-testid="input-reg-email" />
                  </div>
                  <div>
                    <Label>Password</Label>
                    <Input type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required minLength={6} data-testid="input-reg-password" />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full" data-testid="button-submit-register">
                    {loading ? "Creating..." : "Create account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <p className="text-xs text-center text-muted-foreground mt-6">
              By continuing, you agree to our <Link href="#" className="underline">Terms</Link> and <Link href="#" className="underline">Privacy Policy</Link>.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
