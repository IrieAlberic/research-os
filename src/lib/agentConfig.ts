import { Search, GitMerge, FlaskConical, FileText, ClipboardList, Bot, Rocket } from "lucide-react";

// Central agent config - single source of truth for agent identity
// name = display name (never translated), role = function (translated via i18n key)
export const AGENTS = [
  {
    key: "alberic" as const,
    name: "Alberic",
    initial: "A",
    i18nKey: "agents.alberic",
    icon: Search,
    color: "#5B5BD6",
    dbType: "scout", // maps to agent_type in DB / edge functions
  },
  {
    key: "irie" as const,
    name: "Irie",
    initial: "I",
    i18nKey: "agents.irie",
    icon: GitMerge,
    color: "#00B4A0",
    dbType: "synthesizer",
  },
  {
    key: "foster" as const,
    name: "Foster",
    initial: "F",
    i18nKey: "agents.foster",
    icon: FlaskConical,
    color: "#F59E0B",
    dbType: "methodcoach",
  },
  {
    key: "bi" as const,
    name: "Bi",
    initial: "B",
    i18nKey: "agents.bi",
    icon: FileText,
    color: "#22C55E",
    dbType: "writer",
  },
  {
    key: "tra" as const,
    name: "Tra",
    initial: "T",
    i18nKey: "agents.tra",
    icon: ClipboardList,
    color: "#8888A8",
    dbType: "tracker",
  },
  {
    key: "nova" as const,
    name: "Nova",
    initial: "N",
    i18nKey: "agents.nova",
    icon: Rocket,
    color: "#C084FC",
    dbType: "nova",
  },
] as const;

export type AgentKey = typeof AGENTS[number]["key"];

export const ORCHESTRATOR = {
  key: "orchestrator" as const,
  name: "ResearchOS",
  initial: "R",
  icon: Bot,
  color: "hsl(240, 60%, 60%)",
  dbType: "orchestrator",
};

// Helper lookups
export const agentByDbType = (dbType: string) =>
  AGENTS.find((a) => a.dbType === dbType) || null;

export const agentByKey = (key: string) =>
  AGENTS.find((a) => a.key === key) || null;

export const agentByName = (name: string) =>
  AGENTS.find((a) => a.name.toLowerCase() === name.toLowerCase()) || null;

// Map old DB types to new display names
export const DB_TYPE_TO_DISPLAY: Record<string, string> = Object.fromEntries(
  AGENTS.map((a) => [a.dbType, a.name])
);
DB_TYPE_TO_DISPLAY.orchestrator = "ResearchOS";

// Map old DB types to i18n role keys
export const DB_TYPE_TO_ROLE_KEY: Record<string, string> = Object.fromEntries(
  AGENTS.map((a) => [a.dbType, `${a.i18nKey}.role`])
);
