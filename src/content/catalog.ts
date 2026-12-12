export const services = [
  {
    id: "workflow-assessment",
    title: "Workflow assessment",
    description: "Understand how work gets done and identify tasks that may benefit from a different approach.",
    activity: "Map the steps your team follows today and identify where time, information or access becomes a bottleneck.",
    outcome: "A summary of the workflow and opportunities worth exploring.",
  },
  {
    id: "opportunity-prioritization",
    title: "Opportunity prioritization",
    description: "Compare possible improvements and choose a manageable first project.",
    activity: "Compare opportunities against business priorities, cost, feasibility and risk.",
    outcome: "A proposed first project with a scope and measures of progress.",
  },
  {
    id: "tool-selection",
    title: "Tool selection",
    description: "Assess options against your existing processes, data and practical requirements.",
    activity: "Compare relevant tools against your existing systems, access permissions and operating requirements.",
    outcome: "A recommendation that explains dependencies and likely costs.",
  },
  {
    id: "implementation-support",
    title: "Implementation support",
    description: "Put an agreed solution into use and test it with relevant workflows.",
    activity: "Configure or integrate the agreed approach and test it with representative workflows.",
    outcome: "An implementation your team can evaluate, with test findings and limitations documented.",
  },
  {
    id: "team-enablement",
    title: "Team enablement",
    description: "Help your team understand how to use the agreed solution and review its progress.",
    activity: "Explain how to use the solution, where to review its output and who owns it after handover.",
    outcome: "Practical guidance your team can use and a plan to review progress.",
  },
] as const;

export const processSteps = [
  {
    title: "Diagnose",
    description: "Understand your workflow, constraints and the problem you want to solve.",
  },
  {
    title: "Prioritize",
    description: "Choose a feasible opportunity and agree the scope, costs and measures of progress.",
  },
  {
    title: "Implement",
    description: "Configure or integrate the agreed solution and test it with relevant workflows.",
  },
  {
    title: "Enable and review",
    description: "Help your team use the solution, document its use and review progress against agreed measures.",
  },
];

export const questions = [
  {
    question: "Is AI consulting right for my business?",
    answer:
      "The focus is businesses with 5–50 employees that want to explore practical improvements to their everyday work. We can use the initial conversation to see whether AI fits your workflow.",
  },
  {
    question: "What happens during the initial consultation?",
    answer:
      "We discuss your business challenge and explore whether AI consulting could help. The initial conversation is free and without obligation.",
  },
  {
    question: "Can AI work with the tools we already use?",
    answer:
      "That depends on your tools, available data, permissions and the workflow involved. We can assess compatibility before agreeing on any implementation.",
  },
  {
    question: "How is my business data handled?",
    answer:
      "Keep confidential information out of your consultation request. Any access to business data during a paid engagement needs to be discussed and agreed before work begins.",
    link: { href: "/privacy", label: "Privacy policy" },
  },
  {
    question: "Will you help with implementation?",
    answer:
      "The approach can include implementation support within an agreed scope. The specific tasks, responsibilities and handover arrangements depend on the project.",
  },
];
