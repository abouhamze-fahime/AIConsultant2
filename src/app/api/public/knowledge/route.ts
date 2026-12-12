import { business, links, pricing } from "@/content/business";
import { processSteps, questions, services } from "@/content/catalog";
import { serviceQuestions } from "@/content/services";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: "1.0.0",
    business,
    services: services.map(({ id, title, description, activity, outcome }) => ({
      id, title, description, activity, outcome,
    })),
    pricing,
    process: processSteps.map(({ title, description }) => ({ title, description })),
    faq: [...questions, ...serviceQuestions].map(({ question, answer }) => ({ question, answer })),
    links,
  });
}
