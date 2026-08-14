import re
import sys

with open(r"c:\Users\Bhupendra Singh\Downloads\Grid\frontend\src\features\assessment\AssessmentForm.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Add imports
if "motion/react" not in content:
    content = content.replace(
        "import { CheckCircle2, AlertCircle, Loader2 } from \"lucide-react\";",
        "import { CheckCircle2, AlertCircle, Loader2 } from \"lucide-react\";\nimport { motion, AnimatePresence } from \"motion/react\";"
    )

# Update form tag
content = content.replace(
    '<form onSubmit={form.handleSubmit(onSubmit)} className="bg-white p-6 sm:p-10 rounded-2xl shadow-sm border border-slate-200">',
    '<form onSubmit={form.handleSubmit(onSubmit)} className="bg-white p-6 sm:p-10 rounded-3xl shadow-sm border border-black/5 overflow-hidden">'
)

# Convert step visibility to AnimatePresence
# Instead of className={currentStep === X ? "block" : "hidden"}, we wrap in AnimatePresence and conditionally render
steps_regex = [
    (0, "Income Details", "IncomeDetails"),
    (1, "Monthly Expenses", "MonthlyExpenses"),
    (2, "Existing Debt", "ExistingDebt"),
    (3, "Savings & Buffer", "SavingsBuffer"),
    (4, "Proposed Loan", "ProposedLoan"),
    (5, "Review Information", "ReviewInformation")
]

for i in range(6):
    old_div = f'<div className={{currentStep === {i} ? "block" : "hidden"}}>'
    new_div = f'{{currentStep === {i} && (\n          <motion.div\n            key="step{i}"\n            initial={{ opacity: 0, x: 20 }}\n            animate={{ opacity: 1, x: 0 }}\n            exit={{ opacity: 0, x: -20 }}\n            transition={{ type: "spring", stiffness: 300, damping: 30 }}\n          >'
    content = content.replace(old_div, new_div)

# Now we need to close the motion.div appropriately.
# The step divs are closed right before the next step's comment, or form actions
content = content.replace('        {/* Step 2:', '          </motion.div>\n        )}\n\n        {/* Step 2:')
content = content.replace('        {/* Step 3:', '          </motion.div>\n        )}\n\n        {/* Step 3:')
content = content.replace('        {/* Step 4:', '          </motion.div>\n        )}\n\n        {/* Step 4:')
content = content.replace('        {/* Step 5:', '          </motion.div>\n        )}\n\n        {/* Step 5:')
content = content.replace('        {/* Step 6:', '          </motion.div>\n        )}\n\n        {/* Step 6:')
content = content.replace('        {/* Form Actions */}', '          </motion.div>\n        )}\n\n        {/* Form Actions */}')

# Wrap the form body steps in AnimatePresence
# Find the start of Step 1
content = content.replace('        {/* Step 1: Income */}', '        <AnimatePresence mode="wait">\n        {/* Step 1: Income */}')
# Find the end before Form Actions
content = content.replace('        {/* Form Actions */}', '        </AnimatePresence>\n\n        {/* Form Actions */}')

# Update buttons to use motion.button
content = content.replace(
    '<button type="button" onClick={handleBack} className="px-6 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors">',
    '<motion.button whileTap={{ scale: 0.95 }} type="button" onClick={handleBack} className="px-6 py-2.5 border border-black/10 text-[#1d1d1f] font-medium rounded-xl hover:bg-black/5 transition-colors">'
)
content = content.replace(
    '<button type="button" onClick={handleNext} className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg transition-colors">',
    '<motion.button whileTap={{ scale: 0.95 }} type="button" onClick={handleNext} className="px-6 py-2.5 bg-[#1d1d1f] hover:bg-black text-white font-medium rounded-xl transition-colors">'
)
content = content.replace(
    '<button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-md transition-colors flex items-center gap-2">',
    '<motion.button whileTap={{ scale: 0.95 }} type="submit" disabled={isSubmitting} className="px-8 py-3 bg-[#0071e3] hover:bg-[#0077ED] text-white font-medium rounded-xl shadow-sm transition-colors flex items-center gap-2">'
)
content = content.replace(
    '<button onClick={() => loadProfile("HEALTHY")} type="button" className="text-sm px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full hover:bg-emerald-100 border border-emerald-200 transition-colors">',
    '<motion.button whileTap={{ scale: 0.95 }} onClick={() => loadProfile("HEALTHY")} type="button" className="text-sm px-4 py-1.5 bg-[#34c759]/10 text-[#248a3d] rounded-full hover:bg-[#34c759]/20 border border-[#34c759]/20 transition-colors font-medium">'
)
content = content.replace(
    '<button onClick={() => loadProfile("MODERATE")} type="button" className="text-sm px-3 py-1 bg-yellow-50 text-yellow-700 rounded-full hover:bg-yellow-100 border border-yellow-200 transition-colors">',
    '<motion.button whileTap={{ scale: 0.95 }} onClick={() => loadProfile("MODERATE")} type="button" className="text-sm px-4 py-1.5 bg-[#ff9f0a]/10 text-[#b57107] rounded-full hover:bg-[#ff9f0a]/20 border border-[#ff9f0a]/20 transition-colors font-medium">'
)
content = content.replace(
    '<button onClick={() => loadProfile("HIGH_RISK")} type="button" className="text-sm px-3 py-1 bg-red-50 text-red-700 rounded-full hover:bg-red-100 border border-red-200 transition-colors">',
    '<motion.button whileTap={{ scale: 0.95 }} onClick={() => loadProfile("HIGH_RISK")} type="button" className="text-sm px-4 py-1.5 bg-[#ff3b30]/10 text-[#c8271e] rounded-full hover:bg-[#ff3b30]/20 border border-[#ff3b30]/20 transition-colors font-medium">'
)
content = content.replace('</button>', '</motion.button>')

with open(r"c:\Users\Bhupendra Singh\Downloads\Grid\frontend\src\features\assessment\AssessmentForm.tsx", "w", encoding="utf-8") as f:
    f.write(content)

print("Updated AssessmentForm.tsx successfully.")
