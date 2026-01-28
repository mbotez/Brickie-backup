import React from 'react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      title: "1. Brief Your Project",
      desc: "Tell us what you need. Whether it's a single room refresh or a full home renovation, our intelligent briefing tool helps you capture the right details for our experts.",
      icon: "✍️"
    },
    {
      title: "2. Receive Curated Quotes",
      desc: "We send your brief to the most qualified, local professionals in our network. You'll receive up to five competitive quotes within hours.",
      icon: "📋"
    },
    {
      title: "3. Seamless Booking",
      desc: "Once you find your perfect match, we handle the scheduling. We'll add the project to your digital calendar and send automated reminders to your tradesperson.",
      icon: "📅"
    },
    {
      title: "4. Secure Payment",
      desc: "Pay safely through the app. Your funds are held securely and only released to the professional once you've confirmed you are 100% satisfied with the work.",
      icon: "🔒"
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-16 py-10 animate-fade-in">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-display font-bold text-stone-900 tracking-tight">How Brickie Works</h1>
        <p className="text-xl text-stone-500 font-medium max-w-2xl mx-auto leading-relaxed">
          The UK's most refined way to manage home improvements. From the first quote to the final payment.
        </p>
      </div>

      <div className="grid gap-12">
        {steps.map((step, idx) => (
          <div key={idx} className="flex flex-col md:flex-row gap-8 items-start bg-white p-10 rounded-3xl border border-stone-100 shadow-sm transition-all hover:shadow-md">
            <div className="w-16 h-16 bg-salmon/10 text-salmon rounded-2xl flex items-center justify-center text-3xl shrink-0">
              {step.icon}
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-display font-bold text-stone-900 tracking-tight">{step.title}</h3>
              <p className="text-stone-600 leading-relaxed font-medium">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-salmon text-white p-12 rounded-[3rem] text-center space-y-8 shadow-xl">
        <h2 className="text-3xl font-display font-bold">Ready to start?</h2>
        <p className="text-salmon-50 text-lg opacity-90 max-w-lg mx-auto font-medium">
          Experience home maintenance without the friction. Join thousands of homeowners who trust Brickie.
        </p>
        <div className="flex justify-center">
          <button className="bg-white text-salmon px-10 py-4 rounded-xl font-bold uppercase tracking-widest text-sm hover:bg-stone-50 transition-all shadow-lg">
            Post your first job
          </button>
        </div>
      </div>
    </div>
  );
};