export const aiIntake = {
  slug: 'ai-intake-prioritization',
  title: 'AI Idea Pipeline',
  subtitle: 'Internal innovation pilot',
  description: 'AI-assisted software delivery for an internal idea prioritization pilot: BRD-to-backlog planning, frontend implementation, and a form-first agent workflow.',
  meta: {
    role: 'Delivery Lead and UX/UI Designer',
    timeframe: '4 weeks',
  },
  heroImage: {
    src: 'https://images.unsplash.com/photo-1542626991-cbc4e32524cc?w=1920&q=80',
    alt: 'A person organizing sticky notes on a planning board',
    width: 1920,
    height: 1283,
    focusY: 0.5,
  },
  tags: ['Delivery Leadership', 'Front-End Development', 'AI-Enabled Software Delivery'],
  sections: [
    { id: 'business-problem', title: 'Overview' },
    { id: 'my-role', title: 'My Role' },
    { id: 'screen-designs', title: 'Concept Screens' },
    { id: 'starting-point', title: 'Discovery' },
    { id: 'stakeholder-feedback', title: 'Stakeholder Feedback' },
    { id: 'delivery-approach', title: 'Delivery' },
    { id: 'ai-workflow', title: 'AI Workflow' },
    { id: 'design-decisions', title: 'Decisions' },
    { id: 'takeaways', title: 'Takeaways' },
  ],
  businessProblem: {
    summary: 'This internal pilot explored how AI could help teams capture, compare, and prioritize ideas for software delivery. The goal was a tool that teams could use internally and that could later be offered to clients who want more reliable project prioritization, with less unproductive work and a clearer return on investment.',
  },
  startingPoint: {
    summary: 'The existing intake tool used AI agents to interview submitters, check for duplicates, classify ideas, and score them. The requirements I translated into user stories identified six known limitations:',
    limitations: [
      { title: 'Hardcoded priorities', detail: 'Priority definitions could not be changed.' },
      { title: 'Scores could not be recalculated', detail: 'Scores did not update when priorities changed.' },
      { title: 'Limited permissions', detail: 'Permissions were limited.' },
      { title: 'Weak email validation', detail: 'Email validation was weak.' },
      { title: 'No in-app feedback', detail: 'There was no way to give feedback in the application.' },
      { title: 'Shallow pattern analysis', detail: 'Pattern analysis was shallow.' },
    ],
  },
  stakeholderFeedback: {
    summary: 'When we showed the application to stakeholders, they emphasized that priority scoring needed to adapt to each client and change as their goals evolved.',
    needs: [
      { title: 'Define the scoring criteria', detail: 'Let users edit or add scoring dimensions, descriptions, and agent instructions so the scoring rubric can reflect their own priorities, including specific objectives and key results (OKRs).' },
      { title: 'Reassess as priorities change', detail: 'When a dimension becomes more or less important, users need a way to reassess existing ideas against the updated priorities instead of relying on an outdated ranking.' },
    ],
  },
  role: {
    areas: [
      { title: 'Delivery', detail: 'Turned business requirements into sequenced user stories and ran UAT.', bullets: ['Translated requirements into user stories', 'Set scope and sequencing', 'Ran user acceptance testing'] },
      { title: 'User experience', detail: 'Designed the structured submission flow and agent context with LangGraph and Microsoft Agent Framework.', bullets: ['Designed the structured submission flow', 'Shaped what each step captures with engineers', 'Agents used LangGraph and Microsoft Agent Framework'] },
      {
        title: 'Front end',
        detail: 'Designed and built the dashboard, detail panel, and matrix.',
        bullets: [
          { title: 'Dashboard', detail: 'Browse and filter ideas in one place.' },
          { title: 'Priority configuration', detail: 'Set priority definitions and weights for scoring.' },
          { title: 'Priority matrix', detail: 'Compare ideas visually and find them in the ranked list.' },
        ],
      },
    ],
    engineering: 'Engineers built and integrated the agents.',
  },
  delivery: 'I used AI across requirements, backlog preparation, front-end implementation, and debugging. I reviewed and refined each output to make sure it met user needs.',
  deliverySteps: [
    { title: 'Requirements', detail: 'Used GitHub Copilot to draft user stories from the requirements document, then reviewed and refined them before moving the backlog to GitHub.' },
    { title: 'Front end', detail: 'Used Copilot to build the UI and draft UX requirements, with Claude supporting implementation.' },
    { title: 'Debugging and acceptance criteria', detail: 'The engineers and I used Claude to debug issues and draft acceptance criteria.' },
    { title: 'Understanding user pain points', detail: 'Demoed the working flow internally. Those sessions shaped the matrix and priority configuration model.' },
  ],
  aiWorkflow: {
    summary: 'The original requirements called for a conversational interview to capture current state, pain points, target ROI, business impact, and stakeholders. We shifted to a structured form and focused the AI workflow on evaluating and prioritizing submissions.',
    decision: 'Working with engineers, we decided that a chat interface was too open-ended for this application. We removed chat entirely and chose a structured submission form, focusing AI on agents that read, score, and prioritize ideas.',
    steps: [
      { title: 'Start with structured input', detail: 'The submission form captures the idea, problem, proposed solution, and supporting context.' },
      { title: 'Review possible duplicates', detail: 'Possible matches are surfaced for review before the idea is added to the dashboard.' },
      { title: 'Evaluate the idea', detail: 'Agents read, classify, and score ideas against priority criteria to support comparison.' },
      { title: 'Keep the delivery decision with the Admin', detail: 'The dashboard brings ideas and their assessments together. An Admin decides which ideas to push to Jira. The rest remain listed.' },
    ],
  },
  decisions: [
    { title: 'Dashboard as home base', detail: 'Every idea stays accessible without leaving the dashboard.', compactDetail: 'Review ideas on the dashboard.' },
    { title: 'Fly-in detail panel', detail: 'Details open beside the list for review or Jira handoff.', compactDetail: 'Review details or send to Jira.' },
    { title: 'Color-coded bubble matrix', detail: 'Color shows priority fit at a glance, with details one click away.', compactDetail: 'Color shows priority at a glance.' },
    { title: 'Readable priority definitions', detail: 'Names, definitions, and weights stay visible alongside each score.', compactDetail: 'See criteria and weights per score.' },
  ],
  screens: [
    { id: 'intake', step: '01', title: 'Capture enough context to compare', image: '/images/idea-pipeline/case-study-intake-current.png',
      alt: 'AI Idea Pipeline intake form filled with the fictional Support Handoff Summary idea, including its description, problem, proposed solution, and optional context.',
      caption: 'Start with the idea, the problem, and a proposed approach, with optional context. Before adding it to the dashboard, the demo surfaces possible duplicates and a sample classification, and explains how the saved priority weights will be used. The demo does not accept file uploads.' },
    { id: 'dashboard', step: '02', title: 'Compare the portfolio without losing your place', image: '/images/idea-pipeline/case-study-dashboard-current.png',
      alt: 'AI Idea Pipeline dashboard with a numbered priority matrix and ranked list highlighting the newly added Support Handoff Summary and its sample score.',
      caption: 'After a submission is added, the dashboard scrolls to and highlights its ranked row. The demo scores it using sample ratings and the saved priority weights, not live AI. Equal-sized, rank-numbered points connect the matrix to the list: selecting a point highlights its row, and hovering or focusing a row highlights its point. Overall weighted scores determine rank and color: green at 80 or above, yellow at 70 to 79, and maroon below 70. The Matrix control collapses the chart while keeping filters, axes, selection, and table scroll.' },
    { id: 'idea-detail', step: '03', title: 'Review the context, then choose what moves forward', image: '/images/idea-pipeline/case-study-idea-detail-current.png',
      alt: 'Idea detail panel for fictional Support Handoff Summary, showing submitted context, sample priority assessment, and an Admin Push to Jira demo action beside the dashboard.',
      caption: 'The detail panel stays closed when an idea is added; selecting its title opens the submitted context and scoring basis without leaving the list. Only an Admin can push to Jira, as in the original application. I kept the demo action direct, without an extra approval step, to shorten the path from review to delivery. Unpushed ideas stay listed.' },
    { id: 'priorities', step: '04', title: 'Make changing priorities explicit', image: '/images/idea-pipeline/case-study-priorities-current.png',
      alt: 'Upper portion of the Priority Configuration editor showing saved configuration v1 and stacked editable cards for Strategic Alignment, Business Value, and part of Feasibility.',
      caption: 'Configuration is an Admin task, not a step for every submitter. This view shows the saved configuration version and editable names, descriptions, scoring instructions, and weights. Making the criteria explicit lets a team define what matters instead of relying on an unexplained score.' },
  ],
  demoNote: 'Original pilot screens are confidential. These screens are from an unbranded demo I built to explore how I would simplify the experience. The demo uses fictional data, sample scoring logic rather than live AI, and local demo Jira references rather than real tickets.',
  prototypeSummary: 'Teams can submit ideas, review possible duplicates, and compare ideas against configurable priorities. An Admin can then choose which ideas move into delivery.',
  takeawaysIntro: 'The pilot reached internal use with a working intake and prioritization application. Internal demos supplied the use cases that shaped the matrix and the priority configuration model.',
  takeaways: [
    { title: 'Use structure where it helps', detail: 'A focused submission form captures useful context without requiring an open-ended chat.' },
    { title: 'Make criteria visible', detail: 'Priority names, definitions, instructions, and weights stay visible instead of hiding judgment inside an unexplained score.' },
    { title: 'Keep the delivery decision human', detail: 'The application brings ideas and assessments together, while an Admin decides what moves to Jira and what remains listed.' },
  ],
}

// TODO [NEEDS JAMIE]: What did users do or say that showed the six starting-point limitations?
// TODO [NEEDS JAMIE]: Which Copilot-generated story did I change, and why?
// TODO [NEEDS JAMIE]: Which AI-generated UI choice did I change to better serve users?
// TODO [NEEDS JAMIE]: What bug did Claude help diagnose, and what fix resolved it?
// TODO [NEEDS JAMIE]: How many internal demo sessions and participants were there?
// TODO [NEEDS JAMIE]: What user problem did the form-first flow solve?
// TODO [NEEDS JAMIE]: What was the scale of internal use?
// TODO [NEEDS JAMIE]: Is there a public-safe explanation for the development pause?
// TODO [NEEDS JAMIE]: What lessons did I learn, and what would I do differently?
