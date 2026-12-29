import { signInWithGoogle } from "../api/auth";
import { isConfigured } from "../api/client";

export const AuthScreen = () => (
  <section className="max-w-3xl py-16 sm:py-28">
    <h1 className="display text-7xl sm:text-9xl">Do it, or pay up.</h1>
    <p className="mt-6 max-w-md text-lg text-muted">
      Set a goal, name the price for missing it, and let your friends keep
      score.
    </p>
    <div className="mt-8 flex flex-wrap items-center gap-4">
      {isConfigured && (
        <button
          onClick={() => void signInWithGoogle()}
          className="btn-primary px-6 py-3 text-base"
        >
          Sign in with Google
        </button>
      )}
      <a href="?demo" className={isConfigured ? "btn" : "btn-primary"}>
        Try the demo
      </a>
    </div>
  </section>
);
