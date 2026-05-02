import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const setupSchema = z
  .object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SetupForm = z.infer<typeof setupSchema>;

export function AdminSetup() {
  const [, navigate] = useLocation();
  const [error, setError] = useState<string | null>(null);

  const { data: setupCheck, isLoading: checkLoading } = useQuery<{ setupNeeded: boolean }>({
    queryKey: ["/api/admin/setup-needed"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
  });

  const form = useForm<SetupForm>({
    resolver: zodResolver(setupSchema),
    defaultValues: { username: "", password: "", confirmPassword: "" },
  });

  const setupMutation = useMutation({
    mutationFn: async (data: SetupForm) => {
      const res = await apiRequest("POST", "/api/admin/setup", {
        username: data.username,
        password: data.password,
      });
      return res.json();
    },
    onSuccess: () => navigate("/admin"),
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Setup failed";
      setError(msg.replace(/^\d+: /, ""));
    },
  });

  if (checkLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (setupCheck && !setupCheck.setupNeeded) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center">
          <img src="/figmaAssets/back-innovation-zone-logo-png.png" alt="BIZ Logo" className="h-10 object-contain mx-auto mb-6" />
          <h1 className="text-white text-2xl font-bold mb-4">Setup Already Complete</h1>
          <p className="text-zinc-500 text-sm mb-6">An admin account already exists. Please sign in.</p>
          <Button onClick={() => navigate("/admin")} className="bg-white text-black hover:bg-zinc-200">
            Go to Admin Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8 gap-4">
          <img
            src="/figmaAssets/back-innovation-zone-logo-png.png"
            alt="BIZ Logo"
            className="h-10 object-contain"
          />
          <h1 className="text-white text-2xl font-bold tracking-tight">Create Admin Account</h1>
          <p className="text-zinc-500 text-sm text-center">
            Set up the first admin account to manage your site
          </p>
        </div>

        <div className="bg-zinc-900 border border-white/10 rounded-2xl p-8">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((data) => {
                setError(null);
                setupMutation.mutate(data);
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
                        data-testid="input-setup-username"
                        placeholder="admin"
                        autoComplete="username"
                        className="bg-zinc-800 border-white/10 text-white placeholder:text-zinc-600"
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
                        data-testid="input-setup-password"
                        type="password"
                        placeholder="••••••••"
                        autoComplete="new-password"
                        className="bg-zinc-800 border-white/10 text-white placeholder:text-zinc-600"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-zinc-300">Confirm Password</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        data-testid="input-setup-confirm"
                        type="password"
                        placeholder="••••••••"
                        autoComplete="new-password"
                        className="bg-zinc-800 border-white/10 text-white placeholder:text-zinc-600"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {error && (
                <p className="text-red-400 text-sm text-center">{error}</p>
              )}

              <Button
                type="submit"
                data-testid="button-setup-submit"
                disabled={setupMutation.isPending}
                className="w-full bg-white text-black hover:bg-zinc-200 font-semibold"
              >
                {setupMutation.isPending ? "Creating account…" : "Create Account"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
