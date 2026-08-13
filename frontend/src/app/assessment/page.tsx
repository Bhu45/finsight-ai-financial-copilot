import { AssessmentForm } from "@/features/assessment/AssessmentForm";

export default function AssessmentPage() {
  return (
    <div className="flex-1 py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Financial Health Assessment</h1>
        <p className="mt-4 text-lg text-slate-600">
          Complete your financial profile below. The FinSight decision engine will securely analyze your health score and borrowing risk.
        </p>
      </div>
      <AssessmentForm />
    </div>
  );
}
