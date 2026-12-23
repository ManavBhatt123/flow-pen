import { useEffect, useState } from "react";
import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
  useAuth,
} from "@clerk/react";

import Editor from "./pages/Editor";

function BackendAuthCheck() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [status, setStatus] = useState("Checking backend...");

  const displayedStatus = !isLoaded
    ? "Checking backend..."
    : !isSignedIn
      ? "Not signed in"
      : status;

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const controller = new AbortController();

    async function verifyBackendAuth() {
      try {
        setStatus("Connecting to backend...");

        const token = await getToken();

        if (!token) {
          throw new Error("Clerk session token is unavailable.");
        }

        const response = await fetch("http://localhost:5000/api/me", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Backend authentication failed.");
        }

        console.log("Flow Pen backend authentication successful:", data);
        setStatus(`Backend connected · ${data.userId}`);
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Backend authentication error:", error);
        setStatus("Backend authentication failed");
      }
    }

    verifyBackendAuth();

    return () => controller.abort();
  }, [isLoaded, isSignedIn, getToken]);

  return (
    <div className="fixed bottom-5 left-5 z-[100] max-w-[calc(100vw-2rem)] rounded-lg border border-slate-700 bg-[#151a2b] px-3 py-2 text-xs text-slate-300 shadow-lg">
      {displayedStatus}
    </div>
  );
}

function App() {
  return (
    <>
      {/* Logged-out users */}
      <Show when="signed-out">
        <main className="flex min-h-screen items-center justify-center bg-[#080d1d] px-5 text-white">
          <div className="w-full max-w-md text-center">
            <h1 className="mb-3 text-4xl font-bold tracking-tight">Flow Pen</h1>

            <p className="mb-8 text-sm leading-6 text-slate-400">
              Think, draw, sketch and bring your ideas to life. Your creative
              workspace starts here.
            </p>

            <div className="flex flex-col gap-3">
              <SignUpButton mode="modal">
                <button
                  type="button"
                  className="w-full rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
                >
                  Create an account
                </button>
              </SignUpButton>

              <SignInButton mode="modal">
                <button
                  type="button"
                  className="w-full rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  Sign in
                </button>
              </SignInButton>
            </div>

            <p className="mt-8 text-xs text-slate-500">
              Your ideas deserve a space of their own.
            </p>
          </div>
        </main>
      </Show>

      {/* Logged-in users */}
      <Show when="signed-in">
        <div className="relative min-h-screen">
          <Editor />

          <BackendAuthCheck />

          <div className="fixed bottom-5 right-5 z-[100]">
            <UserButton />
          </div>
        </div>
      </Show>
    </>
  );
}

export default App;
