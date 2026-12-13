"use client"

import { useAuth } from "@/src/features/context/auth-context";
import { API_URL } from "@/src/shared/api/base";
import { startFacebookLogin } from "@/src/shared/api/facebook-login";
import { createOAuthState } from "@/src/shared/api/oauth-state";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaFacebook } from "react-icons/fa";

interface FormData {
  email: string;
  password: string;
}

const googleLogin = () => {
  const params = new URLSearchParams({
    client_id: `${process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}`,
    redirect_uri: `${process.env.NEXT_PUBLIC_MAIN_URL}/auth/google/callback`,
    response_type: "code",
    scope: "email profile",
    prompt: "select_account",
    state: createOAuthState("google", "/listings"),
  });

  window.location.href =
    `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
};

export default function Login() {
  const { login } = useAuth();
  const [formData, setFormData] = useState<FormData>({ email: '', password: '' });
  const [error, setError] = useState<string>('');
  const router = useRouter();

  const facebookLogin = async () => {
    setError("");
    try {
      await startFacebookLogin("/listings");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Facebook sign-in is unavailable.");
    }
  };

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError('');

    try {
      const response = await fetch(`${API_URL}/api/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: formData.email, password: formData.password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || "Invalid credentials");
        return;
      }

      await login(data.access, data.refresh, data.user);
      router.push("/listings");
    } catch {
      setError("Sign-in failed. Please try again later.");
    }
  };
const [showPassword, setShowPassword] = useState(false);
  return (
    <div className=" w-full">
      <section className="bg-[#ffffff] pt-8 p-4">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-12">
          <p className="text-gray-500 pb-2"><Link href="/">Home</Link> / <Link href="/">Login</Link></p>
          <div className="lg:flex">
            <h1 className="mx-auto text-black font-bold text-4xl py-4 text-center">Sign in to Zamda</h1>
          </div>
        </div>
      </section>
      <section className="bg-[#ffffff] pb-16 p-4">
        <div className="max-w-screen-xl lg:flex mx-auto px-4 sm:px-6 lg:px-12">
            <div className="flex-col items-center mx-auto mt-4 mb-4 lg:mt-0 lg:mb-0 w-full max-w-md">
              <button onClick={googleLogin} className="p-4 hover:opacity-80 transition cursor-pointer border-0.5 border text-gray-900 border-black rounded-3xl h-[44px] w-full flex items-center justify-center mt-2" id="" >
                <div className="flex">
                  <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="24" height="24" viewBox="0 0 48 48">
                    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
                  </svg>
                  <span className="ml-2">Continue with Google</span>
                </div>
              </button>
              <button onClick={facebookLogin} className="p-4 hover:opacity-80 transition cursor-pointer border-0.5 border text-gray-900 border-black rounded-3xl h-[44px] w-full flex items-center justify-center mt-2" id="" >
                <div className="flex">
                  <FaFacebook size={22} color="#1877F2" />
                  <span className="ml-2">Continue with Facebook</span>
                </div>
              </button>
                <p className="text-black text-xs leading-snug mt-2">
                    By continuing, you agree to the{" "}
                    <Link href="/privacy" className="underline hover:opacity-70">
                      Privacy Policy
                    </Link>{" "}
                    and{" "}
                    <Link href="/terms" className="underline hover:opacity-70">
                      Terms of Service
                    </Link>{" "}
                    of ZAMDA.
                  </p>
              <div className="flex items-center my-6">
                <hr className="flex-grow border-t border-black" />
                <span className="mx-4 text-black">or</span>
                <hr className="flex-grow border-t border-black" />
              </div>
            <form onSubmit={handleSubmit}>
              <input
                className="p-4 border-0.5 border text-gray-900 border-black rounded-3xl h-[44px] w-full mt-2"
                placeholder="Email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                            />
              <div className="relative w-full mt-2">
                <input
                  className="p-4 pr-12 border border-black text-gray-900 rounded-3xl h-[44px] w-full"
                  placeholder="Password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="
                    absolute right-4 top-1/2 -translate-y-1/2
                    text-gray-500 hover:text-black
                    transition
                    flex items-center justify-center
                  "
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>

              <p className="text-black mt-2 text-center text-sm">
                Forgot password? <Link className="underline" href="/restorepassword">Reset your Password</Link>
              </p>

              {error && <p className="text-red-500 mt-2 text-center">{error}</p>}

              <p className="text-black mt-4 text-center">
                Don{"'"}t have an account? <Link className="underline" href="/register">Sign up</Link>
              </p>
              <button
                type="submit"
                className="cursor-pointer hover:opacity-80 transition mt-3 bg-black w-full mx-auto h-[44px] rounded-3xl flex justify-center items-center text-white"
              >
                Login
              </button>
            </form>
            </div>
        </div>
      </section>
    </div>
  );
}
