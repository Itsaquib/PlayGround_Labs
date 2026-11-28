export type ProjectCategory = 'Full-stack' | 'Real-time' | 'Commerce' | 'Browser Extensions'
export type ProjectVisual = 'workflow' | 'fleet' | 'query' | 'commerce' | 'adblock'

export interface Project {
  id: string
  name: string
  category: ProjectCategory
  visual: ProjectVisual
  tagline: string
  description: string
  stack: string[]
  highlights: string[]
  implementationNote?: string
  sourceUrl?: string
}

export const profile = {
  name: 'MD Aquib Shakeel',
  displayName: 'Aquib Shakeel',
  role: 'Senior Software Developer',
  location: 'Pune, India',
  email: 'shakeel.aquib367@gmail.com',
  github: 'https://github.com/Itsaquib',
  linkedin: 'https://www.linkedin.com/in/Itsaquib',
  resume: '/Aquib_Resume_2026.pdf',
}

export const projects: Project[] = [
  {
    id: 'fun-ad-blocker',
    name: 'Fun Ad Blocker',
    category: 'Browser Extensions',
    visual: 'adblock',
    tagline: 'Less clutter. More focus.',
    description: 'A lightweight Chromium extension that removes selected advertising elements from webpages, monitors dynamically loaded content, and provides a simple toggle to enable or pause removal across supported browser tabs.',
    stack: ['JavaScript', 'HTML', 'CSS', 'Chrome Extensions API', 'Manifest V3', 'MutationObserver'],
    highlights: [
      'Removes elements matching advertising selectors and iframe elements.',
      'Monitors page changes with MutationObserver to handle dynamically added content.',
      'Provides an accessible popup with enabled, paused, loading, and error states.',
      'Saves the enable/pause preference using chrome.storage.local.',
      'Applies toggle changes across supported open tabs through extension messaging.',
    ],
    implementationNote: 'Removal happens in the page DOM. The current implementation removes all iframes, which can affect legitimate embeds. Pausing stops further removal; reloading restores removed content.',
    sourceUrl: 'https://github.com/Itsaquib/fun_extensions',
  },
  {
    id: 'requisition-tracker',
    name: 'Requisition Tracker',
    category: 'Full-stack',
    visual: 'workflow',
    tagline: 'Bringing clarity to complex workflows.',
    description: 'A centralized requisition management application connecting Managers, HR, and Administrators through role-based workflows.',
    stack: ['Vue.js', 'Node.js', 'REST API', 'Vuex', 'HTML', 'CSS'],
    highlights: [
      'Built role-based workflows covering requisition submission, review, approval, and rejection.',
      'Developed interactive dashboards with filters and KPI metrics for requisition volume, priority, department, and approval turnaround.',
    ],
  },
  {
    id: 'vehicle-tracking',
    name: 'Vehicle Tracking System',
    category: 'Real-time',
    visual: 'fleet',
    tagline: 'A connected view of a moving fleet.',
    description: 'A real-time fleet monitoring application with live location tracking and synchronized vehicle status.',
    stack: ['Nuxt.js', 'Vuex', 'Node.js', 'Express.js', 'SQL Server', 'Socket.io', 'Kendo UI'],
    highlights: [
      'Built live location tracking and status synchronization using WebSockets.',
      'Implemented advanced search and filtering for vehicle location and performance analysis.',
      'Created a responsive Nuxt.js and Kendo UI interface.',
    ],
  },
  {
    id: 'transaction-management',
    name: 'Transaction Management',
    category: 'Full-stack',
    visual: 'query',
    tagline: 'Making complex data easier to navigate.',
    description: 'A platform for managing loans, agreements, claims, and deals, with flexible tools for exploring transaction data.',
    stack: ['Nuxt.js', 'Vuex', 'GraphQL', 'Kendo UI', 'REST API'],
    highlights: [
      'Built an advanced multi-parameter loan search.',
      'Designed a custom query builder for deep data analysis.',
      'Integrated GraphQL and REST APIs for frontend-backend communication.',
    ],
  },
  {
    id: 'e-commerce',
    name: 'E-Commerce Platform',
    category: 'Commerce',
    visual: 'commerce',
    tagline: 'From browsing to a secure checkout.',
    description: 'An e-commerce platform covering user authentication, product management, and payment processing.',
    stack: ['Vue.js', 'Quasar.js', 'Node.js', 'MySQL', 'OAuth / JWT', 'Razorpay'],
    highlights: [
      'Led development across authentication, product management, and payments.',
      'Implemented secure OAuth and JWT authentication.',
      'Integrated Razorpay with webhook-based transaction tracking.',
    ],
  },
  // Resume_2025.pdf; the same ticketing features appear as Mortgage Connect in Resume_Aquib_Shakeel_2025.pdf.
  {
    id: 'ticketing-system',
    name: 'Ticketing System',
    category: 'Full-stack',
    visual: 'workflow',
    tagline: 'From reported issues to actionable insights.',
    description: 'A ticket management application with custom issue fields, team and individual assignment, and embedded reporting. Also described as Mortgage Connect (MConnect) in an earlier resume.',
    stack: ['Nuxt.js', 'Node.js', 'GraphQL', 'Vuex', 'Kendo UI', 'Power BI', 'HTML', 'CSS'],
    highlights: [
      'Built ticket creation and management with custom fields for reporting issues.',
      'Enabled assignment to specific teams or individuals.',
      'Integrated GraphQL for frontend-backend data retrieval.',
      'Embedded Power BI reports for ticket trends, resolution metrics, and team performance.',
    ],
  },
  // Resume_Aquib_Shakeel_2025.pdf: asset/loan positions, distinct from transaction workflows.
  {
    id: 'mortgage-assets-management',
    name: 'Mortgage Assets Management',
    category: 'Full-stack',
    visual: 'query',
    tagline: 'A clearer view of mortgage loan positions.',
    description: 'A mortgage asset and loan management application focused on tracking loan positions, querying mortgage data, and keeping position updates synchronized.',
    stack: ['Nuxt.js', 'Vuex', 'Node.js', 'Express.js', 'SQL Server', 'Kendo UI', 'HTML', 'CSS'],
    highlights: [
      'Developed tools to manage mortgage assets and loans and track loan positions.',
      'Implemented advanced data queries for analysis of mortgage data.',
      'Built update mechanisms for synchronized mortgage loan positions.',
      'Created a responsive interface using Nuxt.js and Kendo UI.',
    ],
  },
  // Resume_2025.pdf: payment/invoice/settlement workflows, distinct from loans/agreements/claims.
  {
    id: 'payment-management',
    name: 'Payment Management',
    category: 'Full-stack',
    visual: 'commerce',
    tagline: 'Keeping payments, invoices, and settlements connected.',
    description: 'A payment workflow application for managing transactions, invoices, and settlements, with a multi-criteria search for payment details.',
    stack: ['Nuxt.js', 'Vuex', 'GraphQL', 'Kendo UI', 'REST API'],
    highlights: [
      'Developed payment workflows covering transactions, invoices, and settlements.',
      'Built a Payment Search feature with multiple filtering criteria.',
      'Integrated GraphQL and REST APIs for data exchange between frontend and backend.',
      'Used Vuex to maintain consistent application state and synchronized data.',
    ],
  },
]

export const experience = [
  {
    company: 'Accelirate Softech Private Limited',
    shortName: 'Accelirate',
    role: 'JavaScript Developer',
    period: 'Feb 2025 — Present',
    location: 'Pune, India',
    highlights: [
      'Build and maintain JavaScript logic for the JS Code Ingestion project, injecting, executing, and managing dynamic DOM-based data across production web applications.',
      'Design DOM manipulation and MutationObserver strategies to process high-frequency UI changes while maintaining data accuracy and application performance.',
      'Define technical policies and implementation decisions for the ingestion pipeline, coordinating releases through Azure DevOps.',
    ],
    stack: ['JavaScript', 'MutationObserver', 'DOM APIs', 'Azure DevOps'],
  },
  {
    company: 'Chetu India Pvt Ltd',
    shortName: 'Chetu',
    role: 'Development Team Lead',
    period: 'Jan 2024 — Feb 2025',
    location: 'Noida, India',
    highlights: [
      'Led a team of 4–6 developers delivering an internal enterprise web application, setting coding standards and managing sprint timelines.',
      'Designed and built full-stack features with Vue.js and Node.js / Express.',
      'Conducted code reviews and technical knowledge-sharing sessions.',
      'Architected and optimized REST APIs for responsiveness and system reliability.',
    ],
    stack: ['Vue.js', 'Node.js', 'Express.js', 'REST APIs', 'Team leadership'],
  },
  {
    company: 'Chetu India Pvt Ltd',
    shortName: 'Chetu',
    role: 'Software Developer',
    period: 'Dec 2021 — Jan 2024',
    location: 'Noida, India',
    highlights: [
      'Delivered production application features from design through deployment.',
      'Managed the development lifecycle with CI/CD pipelines for repeatable releases.',
      'Built applications with Vue.js, Nuxt.js, Vuex, Pinia, Vue Router, GraphQL, Kendo UI, MSSQL, and Vitest.',
      'Integrated REST and GraphQL APIs to extend functionality and improve data fetching.',
    ],
    stack: ['Vue.js', 'Nuxt.js', 'GraphQL', 'MSSQL', 'Vitest'],
  },
  {
    company: 'Fillip Technologies Pvt Ltd',
    shortName: 'Fillip Technologies',
    role: 'Software Developer',
    period: 'Jul 2021 — Nov 2021',
    location: 'Patna, India',
    highlights: [
      'Developed web and mobile applications for multiple clients with Vue.js, Nuxt.js, Quasar.js, Node.js, and Express.js.',
      'Handled shared hosting, VPS configuration, DNS, and SSL for client deployments.',
    ],
    stack: ['Vue.js', 'Nuxt.js', 'Quasar.js', 'Node.js', 'Express.js'],
  },
  {
    company: 'Fillip Technologies Pvt Ltd',
    shortName: 'Fillip Technologies',
    role: 'Web Designer',
    period: 'Oct 2020 — Jun 2021',
    location: 'Patna, India',
    highlights: [
      'Designed responsive, cross-browser websites with HTML, CSS, and Bootstrap.',
      'Customized WordPress themes and plugins for client solutions.',
    ],
    stack: ['HTML', 'CSS', 'Bootstrap', 'WordPress'],
  },
]

export const skillGroups = [
  { title: 'Frontend', icon: 'code', description: 'Interfaces built for people.', skills: ['Vue.js', 'Nuxt.js', 'TypeScript', 'JavaScript (ES6+)', 'Pinia', 'Vuex', 'Vue Router', 'React', 'Tailwind CSS', 'HTML5', 'CSS3', 'Quasar.js', 'Kendo UI', 'Bootstrap'] },
  { title: 'Backend & data', icon: 'layers', description: 'Solid foundations underneath.', skills: ['Node.js', 'Express.js', 'REST APIs', 'GraphQL', 'Microsoft SQL Server', 'MySQL', 'SQL optimization', 'Stored procedures', 'MVVM', 'C# / .NET fundamentals'] },
  { title: 'Delivery & craft', icon: 'terminal', description: 'From the first commit to production.', skills: ['Azure DevOps', 'Azure Portal', 'CI/CD', 'Git', 'GitHub', 'Vitest', 'Jest', 'Postman', 'Vite', 'Webpack', 'Agile / Scrum', 'Code review', 'Technical mentorship', 'System design', 'Performance optimization'] },
]
