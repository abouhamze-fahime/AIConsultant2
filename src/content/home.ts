import type { Content } from "./published";
export { processSteps, questions } from "./catalog";
import {
  ClipboardCheck,
  FileText,
  ListChecks,
  Mail,
  Presentation,
  Settings2,
  Workflow,
  Wrench,
  ChartColumn,
} from "lucide-react";

export const hero = {
  audience: "AI consulting for businesses with 5–50 employees",
  titleLines: ["Put practical AI", "to work in your", "business."],
  description:
    "Find where routine work is slowing your team down. Get a practical plan and support to put the right AI solution into use.",
};

export const businessProblems = [
  {
    title: "Repetitive email drafting",
    description: "Your team spends time writing similar messages and reviewing routine replies.",
    icon: Mail,
  },
  {
    title: "Scattered information",
    description: "Finding useful details across documents and notes takes longer than it should.",
    icon: FileText,
  },
  {
    title: "Review backlogs",
    description: "Documents and other work wait for someone to check them before the next step.",
    icon: ClipboardCheck,
  },
  {
    title: "Time-consuming reporting",
    description: "Preparing performance reports takes time away from interpreting the information.",
    icon: ChartColumn,
  },
];

const serviceIcons = new Map(Object.entries({
  "workflow-assessment": Workflow,
  "opportunity-prioritization": ListChecks,
  "tool-selection": Settings2,
  "implementation-support": Wrench,
  "team-enablement": Presentation,
}));

export const withIcons = (services: Content["services"]) => services.map(service => ({
  ...service,
  icon: serviceIcons.get(service.id) ?? Workflow,
}));

export const founder = {
  name: "Fahime Abouhamze",
  introduction:
    "I help founders and managers explore practical uses of AI, starting with the work their business needs to improve.",
};
