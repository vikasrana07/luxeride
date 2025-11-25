import { SignUpForm } from "@/components/sign-up-form";

export default function Page() {
  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-brand-secondary p-8 rounded-lg shadow-xl">
        <SignUpForm />
      </div>
    </div>
  );
}
