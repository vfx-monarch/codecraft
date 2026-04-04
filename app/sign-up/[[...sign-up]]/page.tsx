import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1a]">
      <SignUp
        appearance={{
          variables: {
            colorPrimary: '#00d4aa',
            colorBackground: '#0a0f1a',
            colorText: '#ffffff',
            colorInputBackground: '#1a2332',
            colorInputText: '#ffffff',
          },
        }}
        forceRedirectUrl="/onboarding"
        signInUrl="/sign-in"
      />
    </div>
  );
}
