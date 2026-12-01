import { aiIntake } from './po-case-studies/aiIntake'

export const projects = [
  {
    id: 6,
    title: aiIntake.title,
    description: "AI-assisted idea prioritization.",
    tags: ["Delivery Leadership", "Front-End Development", "AI"],
    category: "ai",
    image: import.meta.env.BASE_URL + "images/idea-pipeline/prototype-dashboard-current.png",
    liveUrl: null,
    caseStudyUrl: "/projects/ai-intake-prioritization",
    mvp: true,
  },
  {
    id: 1,
    title: "Mobile Task Tracker",
    description: "Task tracking for event staff.",
    tags: ["Product Design", "Mobile UX", "User Research"],
    category: "ux",
    liveUrl: null,
    caseStudyUrl: "/projects/mobile-task-tracker",
    mvp: true,
  },
  {
    id: 2,
    title: "AI Investigation Search",
    description: "AI investigations with DesignOps.",
    tags: ["DesignOps", "Leadership", "AI/ML", "Vendors"],
    category: "delivery",
    liveUrl: null,
    caseStudyUrl: "/projects/enterprise-designops-transformation",
    mvp: true,
  },
  {
    id: 3,
    title: "AI Document Review",
    description: "AI-assisted document review.",
    tags: ["Conversational UI", "LLM Integration", "Legal Tech"],
    category: "ai",
    liveUrl: null,
    caseStudyUrl: "/projects/llm-integration-strategy",
    mvp: true,
  },
  {
    id: 4,
    title: "Restaurant Owner Portal",
    description: "Portal for restaurant owners.",
    tags: ["UX Research", "Dashboard Design", "FinTech"],
    category: "ux",
    liveUrl: null,
    caseStudyUrl: "/projects/restaurant-portal-redesign",
    mvp: true,
  },
  {
    id: 5,
    title: "Rewards Network Earn Page",
    description: "Dining rewards and signups.",
    tags: ["UX Research", "Marketing", "Conversion Optimization"],
    category: "ux",
    liveUrl: "/rewards-network",
    caseStudyUrl: "/projects/rewards-network-marketing-website",
  },
]

// In development, show all projects. In production, only show MVP projects.
export const mvpProjects = import.meta.env.DEV ? projects : projects.filter(p => p.mvp)

export const projectCategories = [
  { id: "all", label: "All Projects" },
  { id: "ai", label: "AI & Automation" },
  { id: "delivery", label: "Delivery Leadership" },
  { id: "ux", label: "UX & Design" },
]
