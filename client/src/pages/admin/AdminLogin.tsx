import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export function AdminLogin() {
  const [error, setError] = useState<string | null>(null);

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      const res = await apiRequest("POST", "/api/admin/login", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/me"] });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Login failed";
      setError(msg.replace(/^\d+: /, ""));
    },
  });

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8 gap-4">
          <img
            src="/figmaAssets/back-innovation-zone-logo-png.png"
            alt="BIZ Logo"
            className="h-10 object-contain"
          />
          <h1 className="text-white text-2xl font-bold tracking-tight">Admin Portal</h1>
          <p className="text-zinc-500 text-sm text-center">Sign in to manage site content</p>
        </div>

        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-8">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((data) => {
                setError(null);
                loginMutation.mutate(data);
              })}
              className="flex flex-col gap-5"
            >
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-zinc-300">Username</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        data-testid="input-username"
                        placeholder="admin"
                        className="bg-zinc-800 border-white/10 text-white placeholder:text-zinc-600 focus:border-white/30"
                        autoComplete="username"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-zinc-300">Password</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        data-testid="input-password"
                        type="password"
                        placeholder="••••••••"
                        className="bg-zinc-800 border-white/10 text-white placeholder:text-zinc-600 focus:border-white/30"
                        autoComplete="current-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {error && (
                <p data-testid="text-login-error" className="text-red-400 text-sm text-center">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                data-testid="button-login"
                disabled={loginMutation.isPending}
                className="w-full bg-white text-black hover:bg-zinc-200 font-semibold"
              >
                {loginMutation.isPending ? "Signing in…" : "Sign In"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
