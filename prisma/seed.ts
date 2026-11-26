import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ClownBros Matrix HQ database...");

  // 1. Seed Superadmin User
  const seedPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!seedPassword || seedPassword.length < 12) {
    throw new Error(
      "SEED_ADMIN_PASSWORD environment variable must be set (min 12 chars) before running prisma/seed.ts."
    );
  }
  const passwordHash = await bcrypt.hash(seedPassword, 12);
  const admin = await prisma.adminUser.upsert({
    where: { email: "admin@clownbros.com" },
    update: {
      passwordHash,
      role: "SUPERADMIN",
      name: "ClownBros Master Admin",
    },
    create: {
      email: "admin@clownbros.com",
      passwordHash,
      name: "ClownBros Master Admin",
      role: "SUPERADMIN",
    },
  });
  console.log(`Admin user ready: ${admin.email}`);

  // 2. Seed Company Profile
  await prisma.companyProfile.upsert({
    where: { id: "clownbros_hq" },
    update: {},
    create: {
      id: "clownbros_hq",
      companyName: "ClownBros",
      tagline: "Modern Engineering & Technology Studio",
      primaryEmail: "hello@clownbros.com",
      supportEmail: "support@clownbros.com",
      phone: "+1 (555) 019-2831",
      address: "San Francisco, CA / Global Cloud Node",
      instagramUrl: "https://instagram.com/clownbros",
      youtubeUrl: "https://youtube.com/@clownbros",
      linkedinUrl: "https://linkedin.com/company/clownbros",
      twitterUrl: "https://x.com/clownbros",
      githubUrl: "https://github.com/clownbros",
      announcementText: "✨ Q1 Matrix Node Update: Deploying Ultra-Low Latency Cloud Infrastructure",
      announcementActive: true,
      heroHeadline: "Engineering Digital Supremacy.",
      heroSubheadline: "We design, architect, and ship mission-critical software, high-throughput cloud backends, and luxury digital experiences.",
    },
  });
  console.log("Company profile initialized.");

  // 3. Seed Core Services
  const initialServices = [
    {
      slug: "custom-software-engineering",
      num: "01",
      title: "Custom Software Engineering",
      summary: "Mission-critical architectures built for extreme scale, low latency, and unbreakable resilience.",
      description: "We architect enterprise-grade distributed systems, microservices, and full-stack software tailored to demanding business logic and high throughput.",
      capabilities: ["Distributed Systems", "Next.js & React 19", "Go & Rust Microservices", "PostgreSQL / Redis Optimization", "Event-Driven Queues"],
      category: "Engineering",
      featured: true,
      isActive: true,
      order: 1,
    },
    {
      slug: "ai-llm-systems",
      num: "02",
      title: "AI & Autonomous Agent Systems",
      summary: "Custom agentic workflows, fine-tuned LLMs, RAG pipelines, and intelligent automation nodes.",
      description: "Turn raw model weights into production AI pipelines. We implement RAG, autonomous multi-agent swarms, tool-augmented systems, and automated evaluation harnesses.",
      capabilities: ["Multi-Agent Architectures", "RAG Vector Pipelines", "Fine-Tuning & Quantization", "DSPy / LangGraph", "GPU Inference Hosting"],
      category: "AI & Machine Learning",
      featured: true,
      isActive: true,
      order: 2,
    },
    {
      slug: "cloud-infrastructure-devops",
      num: "03",
      title: "Cloud Infrastructure & SRE",
      summary: "Zero-downtime multi-cloud deployments, Terraform IaC, Kubernetes clusters, and security hardening.",
      description: "From bare-metal AWS & GCP topologies to edge worker networks, we provide automated provisioning, CI/CD pipelines, and 99.99% uptime guarantees.",
      capabilities: ["Kubernetes & Docker", "Terraform & OpenTofu", "AWS / GCP / Cloudflare Edge", "Observability & Tracing", "Zero Trust Security"],
      category: "Cloud & DevOps",
      featured: true,
      isActive: true,
      order: 3,
    },
    {
      slug: "luxury-digital-product-design",
      num: "04",
      title: "Luxury Digital Product Design",
      summary: "Editorial aesthetics, bespoke design systems, fluid motion physics, and high-conversion UX.",
      description: "Our design studio crafts tactile digital artifacts, ultra-refined typography, and immersive brand identities that command instant respect and market dominance.",
      capabilities: ["Design Systems", "Figma Prototyping", "Framer Motion Physics", "Editorial Typography", "Interactive 3D WebGL"],
      category: "Product & UI/UX",
      featured: true,
      isActive: true,
      order: 4,
    },
  ];

  for (const s of initialServices) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
  }
  console.log("Services seeded.");

  // 4. Seed Tech Stack Items
  const techItems = [
    { name: "Next.js 15", category: "frontend", description: "React 19 App Router & Server Components", order: 1 },
    { name: "TypeScript", category: "frontend", description: "Strict static typing & inference", order: 2 },
    { name: "Tailwind CSS", category: "frontend", description: "Utility-first design tokens", order: 3 },
    { name: "PostgreSQL & Neon", category: "backend", description: "Serverless branching relational database", order: 1 },
    { name: "Node.js & Go", category: "backend", description: "High-throughput API & backend workers", order: 2 },
    { name: "Prisma ORM", category: "backend", description: "Type-safe database abstraction", order: 3 },
    { name: "AWS & Cloudflare", category: "cloud", description: "Global edge caching & serverless compute", order: 1 },
    { name: "Docker & K8s", category: "cloud", description: "Containerized deployment clusters", order: 2 },
    { name: "PyTorch & Transformers", category: "ai", description: "Deep learning & LLM fine-tuning", order: 1 },
    { name: "Figma & Framer", category: "design", description: "Interactive product prototyping & tokens", order: 1 },
  ];

  for (const item of techItems) {
    const existing = await prisma.techStackItem.findFirst({
      where: { name: item.name },
    });
    if (!existing) {
      await prisma.techStackItem.create({ data: item });
    }
  }
  console.log("Tech stack items seeded.");

  // 5. Seed Jobs
  const initialJobs = [
    {
      slug: "senior-fullstack-founding-engineer",
      title: "Senior Full-Stack Founding Engineer",
      category: "Engineering",
      type: "Full-Time / Contract",
      rate: "$140 - $200 / hr",
      location: "Remote (Global)",
      skills: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS"],
      description: "Lead the architecture and delivery of flagship client platforms and internal matrix tooling.",
      responsibilities: [
        "Architect clean, modular full-stack applications with Next.js and Node/Go",
        "Participate in high-level client technical discovery and sprint planning",
        "Maintain sub-100ms latency and 99.9% uptime across production clusters",
      ],
      requirements: [
        "5+ years building production-grade web applications",
        "Deep mastery of TypeScript, React 19, and relational database schemas",
        "Obsession with performance and luxury visual polish",
      ],
      featured: true,
      isActive: true,
      order: 1,
    },
    {
      slug: "ai-systems-architect",
      title: "AI Systems & LLM Architect",
      category: "AI/ML",
      type: "Full-Time",
      rate: "$160 - $240 / hr",
      location: "Remote (US / EU Timezones)",
      skills: ["Python", "PyTorch", "LangGraph", "Vector DBs", "RAG"],
      description: "Design and implement autonomous agent swarms and enterprise search/RAG pipelines.",
      responsibilities: [
        "Build enterprise-scale agentic workflows and tool-calling systems",
        "Optimize vector search recall and hybrid indexing pipelines",
      ],
      requirements: [
        "Proven experience deploying LLM applications to production",
        "Deep understanding of prompt engineering, fine-tuning, and embedding spaces",
      ],
      featured: true,
      isActive: true,
      order: 2,
    },
  ];

  for (const j of initialJobs) {
    await prisma.job.upsert({
      where: { slug: j.slug },
      update: j,
      create: j,
    });
  }
  console.log("Jobs seeded.");


  // 7. Seed Sample Ecosystem Item
  const sampleEcosystem = await prisma.ecosystemItem.findFirst({
    where: { title: "ClownBros Core Engine" },
  });
  if (!sampleEcosystem) {
    await prisma.ecosystemItem.create({
      data: {
        title: "ClownBros Core Engine",
        category: "Internal Framework",
        tagline: "Ultra-Fast Edge Architecture Boilerplate",
        description: "Our proprietary internal runtime engine for scaffolding luxury, ultra-low latency web applications with instant database branching.",
        websiteUrl: "https://clownbros.com/engine",
        metrics: "Sub-45ms Edge TTFB • 100/100 Lighthouse",
        featured: true,
        isActive: true,
        order: 1,
      },
    });
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
