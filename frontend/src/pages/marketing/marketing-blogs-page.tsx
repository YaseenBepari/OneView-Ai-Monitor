import { Link } from "react-router-dom";

export function MarketingBlogsPage() {
  const blogs = [
    {
      category: "Optimized Engineering",
      date: "Mar 24, 2026",
      title: "Prompt Caching: The Stealth Performance Multiplier",
      desc: "Why Tier 4 and 5 OpenAI accounts are saving 50%+ on token costs while cutting latency in half."
    },
    {
      category: "Performance",
      date: "Mar 24, 2026",
      title: "The Latency Trade-off",
      desc: "When to choose 'distilled' performance over raw reasoning power in agentic architectures."
    },
    {
      category: "Security Architecture",
      date: "Mar 24, 2026",
      title: "Secure Agent Identities",
      desc: "Moving away from the 'Master Key' anti-pattern and why agent-specific identities are the future of secure AI infrastructure."
    },
    {
      category: "Autonomous Systems",
      date: "Mar 24, 2026",
      title: "Agentic Loops & The Token Crunch",
      desc: "How recursive AI agents can drain a Tier 1 TPU in minutes and how to architect 'Token-Aware' systems that scale."
    },
    {
      category: "Compliance",
      date: "Mar 24, 2026",
      title: "The Compliance Gap",
      desc: "How automated rotation and real-time monitoring satisfy SOC2 and ISO 27001 requirements for credential management."
    },
    {
      category: "Security",
      date: "Mar 24, 2026",
      title: "Project Isolation vs. Org-Wide Quotas",
      desc: "Why your OpenAI keys might show 0 usage despite an active balance and how to navigate the new Project-based security model."
    },
    {
      category: "Scaling",
      date: "Mar 24, 2026",
      title: "The 429 Wall",
      desc: "Why the leap from hobbyist usage to production throughput is the most dangerous phase for any AI company."
    },
    {
      category: "Performance",
      date: "Mar 24, 2026",
      title: "Demystifying OpenAI API Tiers",
      desc: "A deep dive into how OpenAI handles rate limits across different tiers and how to calculate your theoretical daily capacity."
    },
    {
      category: "Developer Experience",
      date: "Mar 22, 2026",
      title: "The Hidden Cost of Bad API Documentation",
      desc: "How poor documentation wastes engineering hours and why interactive API explorers are the future."
    },
    {
      category: "Architecture",
      date: "Mar 20, 2026",
      title: "Surviving Vendor Lock-in",
      desc: "Why relying on a single AI provider is dangerous and how fallback routing saves your workloads."
    },
    {
      category: "Performance",
      date: "Mar 18, 2026",
      title: "API Latency is Killing Your App",
      desc: "How global edge networks and decentralized gateway architectures can slash request latency by 300ms."
    },
    {
      category: "Engineering",
      date: "Mar 15, 2026",
      title: "Why We Chose AES-256 for Your Keys",
      desc: "A deep dive into the cryptography that powers our secure API vault and why it matters for your team."
    },
    {
      category: "Best Practices",
      date: "Mar 03, 2026",
      title: "Managing OpenAI Rate Limits at Scale",
      desc: "How to architect your requests to handle 429 errors gracefully while keeping operations smooth."
    },
    {
      category: "Product Update",
      date: "Feb 20, 2026",
      title: "Introducing Multi-Factor Authentication",
      desc: "We just rolled out mandatory MFA support for all enterprise organizations. Here is how it works."
    },
    {
      category: "Security",
      date: "Mar 25, 2026",
      title: "AWS API Key Management Best Practices",
      desc: "Complete guide to securing AWS credentials, IAM policies, and implementing automated key rotation for cloud security."
    },
    {
      category: "Security",
      date: "Mar 25, 2026",
      title: "Google Cloud API Key Security Guide",
      desc: "Master GCP credential management with service accounts, Workload Identity, and API key restrictions."
    },
    {
      category: "Authentication",
      date: "Mar 25, 2026",
      title: "API Key vs OAuth vs JWT: Comparison Guide",
      desc: "Understand when to use API keys, OAuth 2.0, or JWT tokens. Choose the right authentication method for your architecture."
    },
    {
      category: "Best Practices",
      date: "Mar 25, 2026",
      title: "How to Store API Keys Securely",
      desc: "Environment variables, secrets managers, and encryption. Best practices for credential storage in production."
    },
    {
      category: "AI APIs",
      date: "Mar 25, 2026",
      title: "Anthropic Claude API Key Management",
      desc: "Learn about Claude API rate limits, pricing tiers, and security best practices for AI integration."
    },
    {
      category: "CI/CD",
      date: "Mar 25, 2026",
      title: "GitHub Actions Secrets Management",
      desc: "Secure API keys in your CI/CD pipelines with repository secrets, environment variables, and secret scanning."
    },
    {
      category: "Payments",
      date: "Mar 25, 2026",
      title: "Stripe API Key Security Guide",
      desc: "Payment integration security: publishable vs secret keys, webhook verification, and PCI compliance requirements."
    },
    {
      category: "Architecture",
      date: "Mar 25, 2026",
      title: "API Rate Limiting Algorithms Explained",
      desc: "Token bucket, leaky bucket, and sliding window algorithms. Choose the right rate limiting strategy for your API."
    },
    {
      category: "Serverless",
      date: "Mar 25, 2026",
      title: "Serverless API Security Best Practices",
      desc: "Secure API keys in AWS Lambda, Vercel, and Netlify functions. Environment variable management for serverless."
    },
    {
      category: "Lifecycle",
      date: "Mar 25, 2026",
      title: "API Key Lifecycle Management",
      desc: "Complete guide to key management from creation to rotation to revocation. Master the credential lifecycle."
    },
    {
      category: "Performance",
      date: "Mar 25, 2026",
      title: "Redis API Key Caching Strategies",
      desc: "Speed up your API with Redis caching. Cache-aside, write-through, and TTL strategies for optimal performance."
    }
  ];

  return (
    <div className="bg-white text-slate-900 dark:bg-black dark:text-white selection:bg-blue-500/30 font-sans min-h-[calc(100svh-4rem)]">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pb-20 pt-16 sm:pb-32 sm:pt-24">
        
        {/* ═══════════════════ HEADER ═══════════════════ */}
        <div className="mb-20 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-50 border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 text-xs font-semibold text-slate-500 dark:text-neutral-300 mb-6">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>Engineering &amp; Security
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
            The Engineering Blog
          </h1>
          <p className="text-lg text-slate-500 dark:text-neutral-400 leading-relaxed max-w-2xl font-normal">
            Insights on API management, security practices, provider integrations, and the engineering behind One View Ai Monitor.
          </p>
        </div>

        {/* ═══════════════════ BLOG POSTS GRID ═══════════════════ */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {blogs.map((blog, i) => (
            <Link key={i} className="block h-full group" to="#">
              <article className="flex flex-col justify-between h-full p-6 sm:p-8 rounded-2xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/30 hover:border-slate-300 dark:hover:border-neutral-700 transition-all hover:-translate-y-0.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                      {blog.category}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-neutral-700"></span>
                    <span className="text-[10px] font-medium text-slate-400 dark:text-neutral-500 uppercase tracking-widest">
                      {blog.date}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {blog.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-neutral-400 leading-relaxed font-normal">
                    {blog.desc}
                  </p>
                </div>
                <div className="mt-8">
                  <span className="text-sm font-semibold text-slate-700 dark:text-neutral-400 group-hover:text-slate-900 dark:group-hover:text-white flex items-center gap-1 transition-colors">
                    Read post <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                  </span>
                </div>
              </article>
            </Link>
          ))}
        </div>

      </main>
    </div>
  );
}
