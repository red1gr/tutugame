import { signInWithGoogle } from "../api/auth";

export const AuthScreen = () => (
  <section className="max-w-3xl py-16 sm:py-28">
    <h1 className="display text-7xl sm:text-9xl">Do it, or pay up.</h1>
    <p className="mt-6 max-w-md text-lg text-muted">
      Set a goal, name the price for missing it, and let your friends keep
      score.
    </p>
    <button
      onClick={() => void signInWithGoogle()}
      className="btn-primary mt-8 px-6 py-3 text-base"
    >
      Sign in with Google
    </button>
  </section>
);
