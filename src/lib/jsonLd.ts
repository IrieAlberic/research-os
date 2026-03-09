export const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "name": "ResearchOS",
      "applicationCategory": "ResearchApplication",
      "operatingSystem": "Web",
      "url": "https://researchos.app",
      "description": "Agentic AI research platform with 6 autonomous agents for academic researchers and PhD students. Automates literature discovery, synthesis, methodology, writing, submission tracking, and publication assembly.",
      "offers": [
        {
          "@type": "Offer",
          "name": "Free Plan",
          "price": "0",
          "priceCurrency": "USD",
          "description": "20,000 tokens per day, all 6 agents, unlimited projects"
        },
        {
          "@type": "Offer",
          "name": "Starter Plan",
          "price": "9",
          "priceCurrency": "USD",
          "description": "100,000 tokens per day, all 6 agents, priority processing"
        },
        {
          "@type": "Offer",
          "name": "Pro Plan",
          "price": "29",
          "priceCurrency": "USD",
          "description": "500,000 tokens per day, all 6 agents, API access"
        }
      ],
      "featureList": [
        "Literature discovery with Alberic agent",
        "Synthesis and gap analysis with Irie agent",
        "Methodology coaching with Foster agent",
        "Academic writing with Bi agent",
        "Submission tracking with Tra agent",
        "Publication assembly with Nova agent",
        "Real-time collaboration",
        "PDF upload and analysis",
        "LaTeX and Word export",
        "Organization management with quota system",
        "French, English and Arabic interface"
      ],
      "screenshot": "https://researchos.app/og-image.png",
      "creator": {
        "@type": "Organization",
        "name": "CentraleTech Club",
        "url": "https://github.com/CentraleTechClub"
      }
    },
    {
      "@type": "WebSite",
      "name": "ResearchOS",
      "url": "https://researchos.app",
      "description": "The agentic research intelligence platform",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://researchos.app/trends?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Is the AI making up papers?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. Alberic queries real academic databases including ArXiv, Semantic Scholar, and PubMed. The papers returned are real, indexed publications with real DOIs and citation counts."
          }
        },
        {
          "@type": "Question",
          "name": "How are tokens counted?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "One token is approximately 4 characters. A typical Alberic run uses 2,000–4,000 tokens. A full 6-agent pipeline typically uses 15,000–30,000 tokens."
          }
        },
        {
          "@type": "Question",
          "name": "Can I use ResearchOS without a coding background?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Completely. ResearchOS requires no programming knowledge. You enter a research topic and a research question — the agents handle everything else."
          }
        },
        {
          "@type": "Question",
          "name": "How do organization accounts work?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "An organization admin creates an org, sets a daily token quota for members, and shares an 8-character join code. Members join using that code and immediately get access under the org's quota."
          }
        },
        {
          "@type": "Question",
          "name": "Is my research data private?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. All projects, papers, and agent outputs are private to your account and protected by row-level security. We do not use your research data to train AI models."
          }
        },
        {
          "@type": "Question",
          "name": "What does Nova do?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Nova is the 6th agent that activates after all others complete. It assembles everything into a complete publication package: refined title, polished abstract, cover letter, LaTeX export, consistency check, journal recommendation, and submission checklist."
          }
        }
      ]
    }
  ]
};
