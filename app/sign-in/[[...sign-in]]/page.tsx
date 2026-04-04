import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1a]">
      <SignIn
        appearance={{
          variables: {
            colorPrimary: '#00d4aa',
            colorBackground: '#0a0f1a',
            colorText: '#ffffff',
            colorInputBackground: '#1a2332',
            colorInputText: '#ffffff',
          },
        }}
        forceRedirectUrl="/dashboard"
        signUpUrl="/sign-up"
      />
    </div>
  );
}
