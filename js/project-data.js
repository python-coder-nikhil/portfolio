window.PROJECT_DEEP_DIVES = [
  {
    id: "whatsapp-saas",
    index: "01",
    title: "WhatsApp, SMS & RCS Communication SaaS Platform",
    cardDescription:
      "A business messaging platform that helps teams send and track WhatsApp, SMS, RCS, and email campaigns automatically.",
    role: "Backend Platform Engineer",
    cardImpact:
      "Automated communication workflows and reduced manual campaign effort by 60%.",
    hiring: {
      headline: "Turn scattered customer messaging into one reliable campaign engine.",
      summary:
        "Helps businesses communicate with customers across WhatsApp, SMS, RCS, and email from one system, while tracking delivery and follow-ups automatically.",
      problem:
        "Companies often manage campaigns across multiple providers and channels, which makes messaging inconsistent, hard to track, and dependent on manual follow-up work.",
      why:
        "High-volume customer communication needs reliability, speed, and visibility. Manual sending does not scale and creates operational risk.",
      role:
        "Designed and built backend services for campaign execution, provider integrations, webhook processing, and real-time monitoring.",
      contributions: [
        "Campaign orchestration across multiple messaging channels.",
        "Provider abstraction for WhatsApp, email, SMS, and RCS workflows.",
        "Asynchronous background processing for high-volume sends.",
        "Webhook ingestion with duplicate protection and delivery-state tracking.",
        "Automation workflows for follow-up actions and chained steps.",
        "Real-time campaign monitoring through websocket updates.",
        "Contact-data validation before campaigns enter processing.",
      ],
      howItWorks: [
        "A user creates a campaign and chooses the audience.",
        "The system checks message content and contact quality.",
        "Approved messages are queued for the right channel provider.",
        "Delivery updates return through webhooks and update live dashboards.",
        "Failures are retried safely without sending duplicate messages.",
      ],
      value:
        "Businesses can run reliable multi-channel campaigns with less manual work, better delivery visibility, and safer failure recovery.",
      achievements: [
        "100K+ messages processed daily on the WhatsApp platform.",
        "99.9% delivery reliability for high-volume messaging.",
        "60% reduction in manual campaign operations effort, measured by tracking manual hours per campaign before and after automation.",
      ],
    },
    team: {
      summary:
        "Microservice-oriented messaging platform with Django/DRF management APIs, FastAPI high-throughput services, dedicated webhook processing, and Celery/RabbitMQ/Redis workers.",
      stack: [
        { name: "Python", why: "Core backend language across services." },
        { name: "Django / DRF", why: "Core platform, management APIs, and admin workflows." },
        { name: "FastAPI", why: "High-throughput messaging and webhook-facing services." },
        { name: "PostgreSQL", why: "Transactional campaign, contact, and delivery state." },
        { name: "Redis", why: "Caching, state, and queue support." },
        { name: "RabbitMQ + Celery", why: "Asynchronous campaign execution and retries." },
        { name: "Docker", why: "Containerized service deployment." },
        { name: "WebSockets", why: "Live campaign progress and alerts." },
        { name: "Meta WhatsApp Business API", why: "Primary WhatsApp delivery channel." },
        { name: "Amazon SES / Postfix SMTP", why: "Email delivery providers behind abstraction." },
        { name: "SMS / RCS providers", why: "Additional customer messaging channels." },
        { name: "AI template checks", why: "Pre-send content risk screening." },
      ],
      architecture: {
        title: "Service boundaries and message flow",
        columns: [
          {
            title: "Users & Providers",
            nodes: [
              { id: "dashboard", label: "Campaign dashboard", kind: "user" },
              { id: "providers", label: "WhatsApp / SMS / RCS / Email", kind: "external" },
            ],
          },
          {
            title: "API Layer",
            nodes: [
              { id: "django", label: "Django / DRF core", kind: "api" },
              { id: "fastapi", label: "FastAPI messaging", kind: "api" },
              { id: "webhook", label: "Webhook service", kind: "api" },
            ],
          },
          {
            title: "Async Processing",
            nodes: [
              { id: "queue", label: "RabbitMQ broker", kind: "worker" },
              { id: "workers", label: "Celery workers", kind: "worker" },
              { id: "retry", label: "Retry / rate-limit engine", kind: "worker" },
            ],
          },
          {
            title: "State & Realtime",
            nodes: [
              { id: "postgres", label: "PostgreSQL", kind: "data" },
              { id: "cache", label: "Redis state/cache", kind: "data" },
              { id: "realtime", label: "WebSocket updates", kind: "api" },
            ],
          },
        ],
        edges: [
          { from: "dashboard", to: "django", label: "manage campaigns" },
          { from: "django", to: "fastapi", label: "enqueue jobs" },
          { from: "fastapi", to: "queue", label: "send tasks" },
          { from: "queue", to: "workers", label: "dispatch" },
          { from: "workers", to: "retry", label: "govern sends" },
          { from: "retry", to: "providers", label: "deliver" },
          { from: "providers", to: "webhook", label: "status events" },
          { from: "webhook", to: "postgres", label: "persist state" },
          { from: "postgres", to: "realtime", label: "publish updates" },
          { from: "realtime", to: "dashboard", label: "live progress" },
        ],
      },
      modules: [
        { name: "Campaign management", responsibility: "Audience selection, scheduling, progress tracking, and campaign lifecycle." },
        { name: "Provider adapters", responsibility: "Normalize WhatsApp, SMS, RCS, and email delivery behind a common interface." },
        { name: "Automation engine", responsibility: "Configurable actions such as questions, API calls, templates, and chained follow-ups." },
        { name: "Contact validation", responsibility: "Detect duplicate, invalid, missing, or malformed contact data before send." },
        { name: "Webhook service", responsibility: "Receive provider events, verify context, and hand off heavy processing asynchronously." },
        { name: "Delivery state", responsibility: "Track sent, delivered, read, failed, and retry states per message." },
        { name: "Realtime notifications", responsibility: "Push campaign progress, failures, and completion alerts to users." },
      ],
      workflowTitle: "End-to-end campaign execution",
      workflow: [
        { title: "Create campaign", detail: "User defines audience, channel, content, schedule, and success criteria." },
        { title: "Validate inputs", detail: "Contact quality checks and AI-assisted template screening reduce bad sends." },
        { title: "Queue execution", detail: "Campaign work is split into background jobs with concurrency controls." },
        { title: "Send through providers", detail: "Workers call channel-specific providers under rate limits and retry rules." },
        { title: "Process status events", detail: "Webhooks update delivery state and feed live dashboards." },
        { title: "Recover failures", detail: "Retries, circuit breakers, and dead-letter handling prevent silent message loss." },
      ],
      sequenceTitle: "Campaign send and status callback",
      sequence: {
        actors: ["User", "Django API", "FastAPI", "Workers", "Provider", "Webhook"],
        messages: [
          { from: 0, to: 1, label: "Create campaign", kind: "request" },
          { from: 1, to: 2, label: "Enqueue send plan", kind: "request" },
          { from: 2, to: 3, label: "Dispatch jobs", kind: "event" },
          { from: 3, to: 4, label: "Send message", kind: "request" },
          { from: 4, to: 5, label: "Delivery status", kind: "event" },
          { from: 5, to: 1, label: "Update campaign state", kind: "response" },
        ],
      },
      apis: [
        "Campaign, template, audience, and contact-list management.",
        "Provider webhook ingestion for delivery and read events.",
        "Automation workflow configuration and execution status.",
        "Realtime progress and alert channels for campaign monitoring.",
      ],
      auth: [
        "JWT-based authentication and role-based access control.",
        "Tenant-isolated campaign and contact data boundaries.",
        "Secure provider webhook handling with event validation.",
      ],
      data: [
        "PostgreSQL stores campaigns, contacts, templates, messages, and delivery state.",
        "Redis supports caching and state; RabbitMQ carries asynchronous jobs between API and worker layers.",
      ],
      async: [
        "Celery and RabbitMQ handle campaign execution without blocking APIs.",
        "Retries use backoff, rate limiting, and circuit-breaker style failure handling.",
        "Webhook acknowledgement is lightweight; heavy work is delegated to workers.",
      ],
      challenges: [
        {
          title: "Multi-tenant webhook safety",
          problem: "Shared provider events can leak tenant context, arrive out of order, or retry repeatedly.",
          solution: "Tenant-scoped idempotency keys, normalized event envelopes, isolated processing boundaries, and explicit retry/dead-letter handling.",
        },
        {
          title: "Provider limits and reputation",
          problem: "Messaging providers enforce quotas and inconsistent callbacks; naive sending causes throttling and poor delivery.",
          solution: "Provider abstraction, throttled workers, send-rate controls, suppression-aware processing, and delivery-state tracking.",
        },
        {
          title: "Production latency",
          problem: "Synchronous sends and repeated queries create bottlenecks under real traffic.",
          solution: "Moved heavy work to workers, optimized hot paths, and used caching/indexing improvements across backend services.",
        },
      ],
      contribution: [
        "Backend architecture and service decomposition for campaign execution.",
        "Asynchronous job pipeline with Celery, RabbitMQ, and Redis.",
        "Webhook ingestion, idempotency, and delivery-state management.",
        "Provider integrations for WhatsApp, email, SMS, and RCS channels.",
        "Automation workflows, contact validation, and realtime monitoring.",
      ],
      database: {
        title: "Core data domains",
        note: "Transactional state is centered on campaigns, audiences, messages, and delivery events.",
        entities: [
          { name: "Campaign", fields: ["channel", "schedule", "status", "audience"], relations: ["has many Messages", "belongs to Tenant"] },
          { name: "Contact", fields: ["channel identifier", "validation state", "list membership"], relations: ["belongs to Audience", "has many DeliveryEvents"] },
          { name: "Message", fields: ["template/content", "provider", "status", "idempotency key"], relations: ["belongs to Campaign", "has many DeliveryEvents"] },
          { name: "DeliveryEvent", fields: ["provider event", "timestamp", "state transition"], relations: ["belongs to Message"] },
          { name: "AutomationWorkflow", fields: ["steps", "conditions", "trigger"], relations: ["executes Campaign actions"] },
        ],
      },
    },
  },
  {
    id: "bulk-email-saas",
    index: "02",
    title: "Bulk Email Marketing SaaS Platform",
    cardDescription:
      "A bulk email platform that helps marketing teams send large campaigns, track engagement, and control sending costs.",
    role: "Backend Email Systems Engineer",
    cardImpact:
      "Automates large-scale email operations while protecting sender reputation and controlling costs.",
    hiring: {
      headline: "Send large email campaigns without losing control of cost, reputation, or results.",
      summary:
        "Helps marketing teams run bulk email campaigns with scheduling, audience controls, delivery tracking, and usage-based cost management.",
      problem:
        "Bulk email is easy to start and hard to run well. Teams need control over audience quality, send speed, delivery results, and cost.",
      why:
        "Poorly managed bulk email can hurt sender reputation, waste credits, and make campaign performance impossible to trust.",
      role:
        "Built backend services for campaign orchestration, provider delivery, tracking, and usage metering.",
      contributions: [
        "Campaign scheduling and recipient segmentation.",
        "Provider abstraction for AWS SES and Postfix-style delivery.",
        "Queued bulk sending with controlled throughput.",
        "Open/click tracking, bounce handling, and suppression controls.",
        "Credit-based usage metering and campaign reporting.",
      ],
      howItWorks: [
        "A marketer creates a campaign and selects an audience.",
        "The system schedules and validates the send plan.",
        "Workers deliver messages through email providers at controlled rates.",
        "Tracking events update delivery, engagement, and bounce status.",
        "Usage and campaign results are reported back to the customer.",
      ],
      value:
        "Teams can scale email operations while protecting deliverability, controlling spend, and understanding campaign performance.",
      achievements: [
        "Handles high-volume campaigns with controlled delivery throughput.",
        "Provider abstraction across AWS SES and Postfix-style systems keeps sending flexible.",
        "Credit metering and delivery analytics give teams visibility into spend and results.",
      ],
    },
    team: {
      summary:
        "Email campaign backend with provider abstraction, queued delivery workers, tracking ingestion, suppression handling, and credit metering.",
      stack: [
        { name: "Python", why: "Core service language." },
        { name: "Django / DRF", why: "Campaign APIs and management workflows." },
        { name: "FastAPI", why: "High-throughput event and provider-facing endpoints where applicable." },
        { name: "MySQL / PostgreSQL", why: "Campaign, recipient, and usage data." },
        { name: "AWS SES", why: "Cloud email delivery provider." },
        { name: "Postfix", why: "Alternative SMTP delivery path." },
        { name: "Redis", why: "Queue/state support for workers." },
        { name: "Celery", why: "Background campaign execution." },
      ],
      architecture: {
        title: "Campaign-to-delivery pipeline",
        columns: [
          {
            title: "Campaign Users",
            nodes: [
              { id: "marketer", label: "Marketing user", kind: "user" },
              { id: "providers", label: "SES / Postfix", kind: "external" },
            ],
          },
          {
            title: "Control Plane",
            nodes: [
              { id: "api", label: "Django / DRF API", kind: "api" },
              { id: "scheduler", label: "Campaign scheduler", kind: "api" },
              { id: "metering", label: "Credit metering", kind: "api" },
            ],
          },
          {
            title: "Delivery Workers",
            nodes: [
              { id: "queue", label: "Celery queue", kind: "worker" },
              { id: "sender", label: "Send workers", kind: "worker" },
              { id: "throttle", label: "Rate controls", kind: "worker" },
            ],
          },
          {
            title: "Tracking & Data",
            nodes: [
              { id: "events", label: "Tracking webhooks", kind: "api" },
              { id: "db", label: "Campaign database", kind: "data" },
              { id: "reports", label: "Analytics/reporting", kind: "data" },
            ],
          },
        ],
        edges: [
          { from: "marketer", to: "api", label: "create campaign" },
          { from: "api", to: "scheduler", label: "schedule send" },
          { from: "scheduler", to: "queue", label: "enqueue recipients" },
          { from: "queue", to: "sender", label: "dispatch batches" },
          { from: "sender", to: "throttle", label: "respect limits" },
          { from: "throttle", to: "providers", label: "deliver email" },
          { from: "providers", to: "events", label: "opens/clicks/bounces" },
          { from: "events", to: "db", label: "update status" },
          { from: "db", to: "reports", label: "aggregate results" },
          { from: "metering", to: "db", label: "record usage" },
        ],
      },
      modules: [
        { name: "Campaign builder", responsibility: "Audience selection, scheduling, templates, and send configuration." },
        { name: "Provider adapters", responsibility: "Normalize AWS SES and Postfix-style delivery behind one interface." },
        { name: "Send workers", responsibility: "Execute batched delivery with concurrency and rate controls." },
        { name: "Tracking ingestion", responsibility: "Process open, click, bounce, and complaint events." },
        { name: "Suppression handling", responsibility: "Prevent sends to invalid, bounced, or opted-out recipients." },
        { name: "Credit metering", responsibility: "Measure usage and connect delivery volume to customer credits." },
      ],
      workflowTitle: "Bulk campaign lifecycle",
      workflow: [
        { title: "Build campaign", detail: "Define audience, content, schedule, and provider rules." },
        { title: "Validate audience", detail: "Check recipient quality, duplicates, and suppression status." },
        { title: "Queue batches", detail: "Split large sends into controlled background jobs." },
        { title: "Deliver with throttling", detail: "Workers send through providers while respecting quotas." },
        { title: "Collect engagement", detail: "Tracking events update opens, clicks, bounces, and failures." },
        { title: "Report and meter", detail: "Campaign analytics and credit usage are updated for the customer." },
      ],
      sequenceTitle: "Send batch and tracking callback",
      sequence: {
        actors: ["User", "API", "Scheduler", "Worker", "Provider", "Tracker"],
        messages: [
          { from: 0, to: 1, label: "Create campaign", kind: "request" },
          { from: 1, to: 2, label: "Schedule batches", kind: "request" },
          { from: 2, to: 3, label: "Queue recipients", kind: "event" },
          { from: 3, to: 4, label: "Send email", kind: "request" },
          { from: 4, to: 5, label: "Open/click/bounce", kind: "event" },
          { from: 5, to: 1, label: "Update metrics", kind: "response" },
        ],
      },
      apis: [
        "Campaign CRUD, scheduling, and audience management.",
        "Template and content management for reusable campaigns.",
        "Provider event ingestion for delivery and engagement tracking.",
        "Reporting endpoints for delivery, engagement, and usage data.",
      ],
      auth: [
        "Authenticated campaign management with tenant-scoped data.",
        "Role controls for campaign creation, reporting, and administration.",
      ],
      data: [
        "Campaign, recipient, template, send-job, and tracking-event records.",
        "Credit/usage ledger data for metered billing.",
        "Redis-backed queue state for worker coordination.",
      ],
      async: [
        "Celery workers process batches independently from request handling.",
        "Send-rate controls and retries protect provider quotas.",
        "Tracking callbacks are normalized before updating campaign state.",
      ],
      challenges: [
        {
          title: "Provider quotas and reputation",
          problem: "Email providers limit throughput and penalize poor list quality or sudden spikes.",
          solution: "Queued batches, send-rate controls, suppression handling, and provider abstraction.",
        },
        {
          title: "Inconsistent status callbacks",
          problem: "Open, click, bounce, and complaint events arrive asynchronously and can repeat.",
          solution: "Normalized tracking ingestion, idempotent status updates, and auditable delivery records.",
        },
        {
          title: "Credit accuracy",
          problem: "Usage must match actual sends without double-counting retries or failures.",
          solution: "Explicit metering tied to send jobs and provider-confirmed outcomes.",
        },
      ],
      contribution: [
        "Provider abstraction for AWS SES and Postfix-style email delivery.",
        "Background campaign execution and batch orchestration.",
        "Tracking, bounce, suppression, and reporting workflows.",
        "Credit metering and usage visibility for campaign operations.",
      ],
      database: {
        title: "Core data domains",
        note: "Email operations depend on audience quality, send state, engagement events, and usage accounting.",
        entities: [
          { name: "Campaign", fields: ["audience", "schedule", "template", "status"], relations: ["has many SendJobs", "has many TrackingEvents"] },
          { name: "Recipient", fields: ["email", "suppression state", "segment"], relations: ["belongs to Audience", "has many SendJobs"] },
          { name: "SendJob", fields: ["batch", "provider", "attempts", "status"], relations: ["belongs to Campaign", "produces TrackingEvents"] },
          { name: "TrackingEvent", fields: ["open/click/bounce", "timestamp", "provider id"], relations: ["belongs to SendJob"] },
          { name: "CreditLedger", fields: ["usage", "campaign", "adjustment reason"], relations: ["belongs to Tenant"] },
        ],
      },
    },
  },
  {
    id: "calling-infrastructure",
    index: "03",
    title: "Outbound & Inbound Calling Infrastructure",
    cardDescription:
      "Phone infrastructure that can place outbound campaigns and route inbound callers through custom menus to the right agent.",
    role: "Telephony Backend Engineer",
    cardImpact:
      "Supports automated outbound campaigns and inbound customer support/IVR workflows for multiple clients.",
    hiring: {
      headline: "Automate customer calls while keeping inbound support personal and organized.",
      summary:
        "A phone platform for businesses that need outbound campaign calling and inbound support routing through custom menus and agent handoff.",
      problem:
        "Manual calling and basic phone menus do not scale. Businesses need repeatable outbound campaigns and inbound calls that reach the right person quickly.",
      why:
        "Calling is operationally expensive and error-prone when routing, recordings, and tenant boundaries are not handled carefully.",
      role:
        "Owned the full stack end-to-end — Asterisk configuration and dialplan, SIP trunk setup, IVR menu design, backend call-control APIs, and the complete call lifecycle from origination to hangup with CDR/status handling.",
      contributions: [
        "Asterisk dialplan and SIP trunk configuration for inbound/outbound calling.",
        "Custom IVR menus and flow-builder logic for inbound call routing.",
        "Call lifecycle management — originate, ring, answer, bridge, hangup — with CDR and status webhooks.",
        "Multi-tenant routing for isolated calling environments.",
        "Outbound campaign execution workflows with retry handling.",
        "Voice prompts, recording playback, and agent handoff.",
      ],
      howItWorks: [
        "A call starts from an outbound campaign or an inbound caller.",
        "The system identifies the correct client/tenant and call context.",
        "Inbound callers hear a custom menu or follow a configured flow.",
        "The system routes the call to an agent, voicemail, or campaign action.",
        "Status, recording, and outcome data are stored for reporting.",
      ],
      value:
        "Businesses can run consistent calling campaigns and support workflows without building telephony infrastructure from scratch.",
      achievements: [
        "Multi-tenant isolation keeps separate client environments from interfering.",
        "Custom IVR flows and agent routing reduce manual call handling.",
        "Containerized deployment makes the infrastructure portable and repeatable.",
      ],
    },
    team: {
      summary:
        "Telephony control plane built with FastAPI and containerized services, integrating SIP/Asterisk for call execution, IVR flows, recordings, and status callbacks.",
      stack: [
        { name: "Python", why: "Backend service language." },
        { name: "FastAPI", why: "API and call-control endpoints." },
        { name: "Asterisk", why: "Telephony engine for call execution." },
        { name: "SIP", why: "Session protocol for call signaling." },
        { name: "IVR / Flow Builder", why: "Configurable inbound call experiences." },
        { name: "Voice / Recording", why: "Prompts, playback, and call recordings." },
        { name: "Docker", why: "Containerized deployment and service isolation." },
      ],
      architecture: {
        title: "Call control and media path",
        columns: [
          {
            title: "Call Sources",
            nodes: [
              { id: "campaign", label: "Outbound campaign", kind: "user" },
              { id: "caller", label: "Inbound caller", kind: "user" },
              { id: "agent", label: "Agent desktop", kind: "user" },
            ],
          },
          {
            title: "Control Plane",
            nodes: [
              { id: "api", label: "FastAPI services", kind: "api" },
              { id: "tenant", label: "Tenant routing", kind: "api" },
              { id: "flow", label: "IVR flow engine", kind: "api" },
            ],
          },
          {
            title: "Telephony Layer",
            nodes: [
              { id: "asterisk", label: "Asterisk / SIP", kind: "worker" },
              { id: "media", label: "Voice prompts / DTMF", kind: "worker" },
              { id: "record", label: "Recording playback", kind: "worker" },
            ],
          },
          {
            title: "Operations",
            nodes: [
              { id: "pstn", label: "Phone network", kind: "external" },
              { id: "webhooks", label: "Status webhooks", kind: "api" },
              { id: "store", label: "Call records", kind: "data" },
            ],
          },
        ],
        edges: [
          { from: "campaign", to: "api", label: "start calls" },
          { from: "caller", to: "pstn", label: "dials number" },
          { from: "pstn", to: "asterisk", label: "inbound SIP" },
          { from: "api", to: "tenant", label: "resolve tenant" },
          { from: "tenant", to: "flow", label: "load call flow" },
          { from: "flow", to: "asterisk", label: "execute menu" },
          { from: "asterisk", to: "media", label: "play / collect input" },
          { from: "media", to: "agent", label: "route to agent" },
          { from: "asterisk", to: "webhooks", label: "call events" },
          { from: "webhooks", to: "store", label: "persist status" },
        ],
      },
      modules: [
        { name: "Tenant routing", responsibility: "Resolve client-specific numbers, flows, agents, and permissions." },
        { name: "Outbound campaigns", responsibility: "Schedule calls, manage attempts, and track outcomes." },
        { name: "IVR flow builder", responsibility: "Define menus, prompts, branches, and fallback actions." },
        { name: "Agent handoff", responsibility: "Route live calls to available agents with context." },
        { name: "Recording playback", responsibility: "Store and expose call recordings for review." },
        { name: "Status webhooks", responsibility: "Notify backend systems of call lifecycle events." },
      ],
      workflowTitle: "Inbound call routing",
      workflow: [
        { title: "Call arrives", detail: "Inbound or outbound call enters the telephony layer." },
        { title: "Resolve tenant", detail: "System identifies the client, number, and permitted flow." },
        { title: "Execute IVR", detail: "Caller hears prompts and enters choices through the flow builder." },
        { title: "Route call", detail: "System connects to an agent, voicemail, campaign action, or fallback." },
        { title: "Capture outcome", detail: "Status, recording, and metadata are stored for operations." },
      ],
      sequenceTitle: "Inbound call lifecycle",
      sequence: {
        actors: ["Caller", "Phone Network", "Asterisk", "FastAPI", "Agent"],
        messages: [
          { from: 0, to: 1, label: "Dial business number", kind: "request" },
          { from: 1, to: 2, label: "Deliver SIP invite", kind: "event" },
          { from: 2, to: 3, label: "Resolve tenant/flow", kind: "request" },
          { from: 3, to: 2, label: "Return routing decision", kind: "response" },
          { from: 2, to: 4, label: "Bridge to agent", kind: "event" },
          { from: 2, to: 3, label: "Send call status", kind: "event" },
        ],
      },
      apis: [
        "Tenant, number, campaign, and agent management.",
        "IVR flow configuration and versioned call logic.",
        "Call status, recording, and outcome reporting endpoints.",
        "Webhook receivers for telephony lifecycle events.",
      ],
      auth: [
        "Tenant-scoped access for clients and agents.",
        "Role controls for campaign management and call monitoring.",
      ],
      data: [
        "Call records, tenant routing rules, IVR flows, agent assignments, and recording metadata are the core persisted domains.",
        "Call state must remain consistent across telephony events and backend updates.",
      ],
      async: [
        "Status webhooks decouple telephony events from user-facing APIs.",
        "Retry handling protects against missed provider callbacks.",
        "Containerized services isolate call-control workloads.",
      ],
      challenges: [
        {
          title: "Call state consistency",
          problem: "Telephony events can arrive late, repeat, or change call state quickly.",
          solution: "Explicit call lifecycle tracking, status webhooks, retries, and idempotent state updates.",
        },
        {
          title: "Tenant isolation",
          problem: "Multiple clients share calling infrastructure but must not see each other's data or flows.",
          solution: "Tenant-scoped routing, permissions, recordings, and reporting boundaries.",
        },
        {
          title: "IVR reliability",
          problem: "Custom menus must handle invalid input, dropped calls, and agent availability.",
          solution: "Flow-builder rules, fallback paths, recording playback, and operational retry controls.",
        },
      ],
      contribution: [
        "Backend integration between business APIs and SIP/Asterisk infrastructure.",
        "Tenant routing and multi-client call isolation.",
        "IVR/flow-builder workflows and agent handoff logic.",
        "Call status webhooks, retry handling, and containerized deployment.",
      ],
      database: {
        title: "Core data domains",
        note: "Calling operations depend on tenant boundaries, callable numbers, configurable flows, agent availability, and call outcomes.",
        entities: [
          { name: "Tenant", fields: ["name", "routing rules", "permissions"], relations: ["has many PhoneNumbers", "has many CallFlows", "has many Agents"] },
          { name: "PhoneNumber", fields: ["number", "direction", "assigned tenant"], relations: ["belongs to Tenant", "used by CallRecords"] },
          { name: "CallFlow", fields: ["IVR steps", "prompts", "fallback path"], relations: ["belongs to Tenant", "used by InboundCalls"] },
          { name: "Agent", fields: ["status", "skills", "assignment rules"], relations: ["belongs to Tenant", "receives CallRecords"] },
          { name: "CallRecord", fields: ["direction", "status", "timestamps", "outcome"], relations: ["belongs to Tenant", "uses PhoneNumber", "may reference Agent"] },
          { name: "Recording", fields: ["storage ref", "duration", "consent flags"], relations: ["belongs to CallRecord"] },
        ],
      },
    },
  },
  {
    id: "wallet-billing",
    index: "04",
    title: "Django Wallet-Based Session Billing System",
    cardDescription:
      "Independent technical assessment: a prepaid wallet system that tracks session usage minute by minute and prevents duplicate charges.",
    role: "Backend Billing Engineer — solo assessment build",
    cardImpact:
      "Reliable usage-based billing for session-driven products.",
    hiring: {
      headline: "Usage-based billing that customers can trust and operators can audit.",
      summary:
        "A wallet and session-billing system for products that charge based on time or usage, with clear transaction history and duplicate-charge protection.",
      problem:
        "Usage-based products need accurate charging, but retries, overlapping sessions, and concurrent requests can easily create duplicate deductions or lost updates.",
      why:
        "Billing errors damage trust quickly. Customers need transparent balances, while businesses need an auditable record of every charge.",
      role:
        "Designed backend billing flows, wallet transactions, session metering, and concurrency safeguards.",
      contributions: [
        "Wallet ledger and transaction history.",
        "Per-minute session metering.",
        "Idempotent deductions for safe retries.",
        "Balance guards and auditable ledger entries.",
        "JWT-authenticated billing APIs.",
      ],
      howItWorks: [
        "A user adds funds to a prepaid wallet.",
        "A billable session starts after balance validation.",
        "Usage is measured continuously during the session.",
        "Charges are written once to the ledger, even if requests retry.",
        "Balance and transaction history remain available for audit.",
      ],
      value:
        "Session-based products can bill accurately under concurrency while giving customers clear balance and transaction visibility.",
      achievements: [
        "Duplicate-deduction protection for concurrent usage.",
        "Auditable ledger entries for every billing event.",
        "Reliable balance handling for session-driven products.",
      ],
    },
    team: {
      summary:
        "Django REST Framework billing backend with PostgreSQL ledger records, per-minute session metering, idempotent deductions, and JWT-secured APIs.",
      stack: [
        { name: "Python", why: "Backend language." },
        { name: "Django REST Framework", why: "Billing APIs and serializers." },
        { name: "PostgreSQL", why: "Transactional ledger and session state." },
        { name: "JWT", why: "Authenticated billing access." },
        { name: "Wallet Ledger", why: "Append-only financial record model." },
      ],
      architecture: {
        title: "Billing write path",
        columns: [
          {
            title: "Clients",
            nodes: [
              { id: "user", label: "End user", kind: "user" },
              { id: "session", label: "Session service", kind: "api" },
            ],
          },
          {
            title: "API Layer",
            nodes: [
              { id: "drf", label: "DRF billing APIs", kind: "api" },
              { id: "auth", label: "JWT auth", kind: "api" },
              { id: "guard", label: "Balance guards", kind: "api" },
            ],
          },
          {
            title: "Billing Engine",
            nodes: [
              { id: "meter", label: "Session metering", kind: "worker" },
              { id: "ledger", label: "Ledger writer", kind: "worker" },
              { id: "idem", label: "Idempotency keys", kind: "worker" },
            ],
          },
          {
            title: "Data",
            nodes: [
              { id: "wallet", label: "Wallet balances", kind: "data" },
              { id: "tx", label: "Transaction ledger", kind: "data" },
              { id: "usage", label: "Usage records", kind: "data" },
            ],
          },
        ],
        edges: [
          { from: "user", to: "drf", label: "top-up / balance" },
          { from: "session", to: "drf", label: "session events" },
          { from: "auth", to: "guard", label: "authorize request" },
          { from: "drf", to: "guard", label: "check funds" },
          { from: "guard", to: "meter", label: "start metering" },
          { from: "meter", to: "ledger", label: "calculate charge" },
          { from: "ledger", to: "idem", label: "dedupe writes" },
          { from: "idem", to: "wallet", label: "update balance" },
          { from: "idem", to: "tx", label: "append entry" },
          { from: "usage", to: "meter", label: "usage ticks" },
        ],
      },
      modules: [
        { name: "Wallet management", responsibility: "Top-ups, balance reads, and wallet ownership." },
        { name: "Session metering", responsibility: "Measure billable time and convert usage into charges." },
        { name: "Ledger writer", responsibility: "Append transactions with idempotency and audit fields." },
        { name: "Balance guards", responsibility: "Prevent sessions or deductions that exceed available funds." },
        { name: "Transaction history", responsibility: "Expose auditable records for customers and operations." },
      ],
      workflowTitle: "Charge lifecycle",
      workflow: [
        { title: "Top up wallet", detail: "Credits are added through a verified transaction." },
        { title: "Start session", detail: "System validates balance and opens a billable usage record." },
        { title: "Meter usage", detail: "Per-minute usage is calculated from session events." },
        { title: "Write deduction", detail: "Ledger entry is created once using an idempotency key." },
        { title: "Update balance", detail: "Wallet balance and transaction history reflect the charge." },
        { title: "Settle session", detail: "Final usage is reconciled and remaining state is closed." },
      ],
      sequenceTitle: "Deduction request under retry",
      sequence: {
        actors: ["Client", "DRF API", "Billing Engine", "Ledger", "Wallet"],
        messages: [
          { from: 0, to: 1, label: "Start/continue session", kind: "request" },
          { from: 1, to: 2, label: "Calculate usage", kind: "request" },
          { from: 2, to: 3, label: "Write ledger entry", kind: "request" },
          { from: 3, to: 4, label: "Apply balance delta", kind: "event" },
          { from: 3, to: 1, label: "Return transaction id", kind: "response" },
          { from: 1, to: 0, label: "Confirm charge once", kind: "response" },
        ],
      },
      apis: [
        "Wallet balance and top-up endpoints.",
        "Session start, heartbeat, and end events for metering.",
        "Transaction history and ledger query endpoints.",
        "Idempotent deduction endpoints for retry-safe writes.",
      ],
      auth: [
        "JWT authentication for wallet and billing operations.",
        "Ownership checks so users can only access their own wallet and sessions.",
      ],
      data: [
        "Wallet balances must be derived from ledger transactions rather than mutable counters alone.",
        "Session usage records and idempotency keys prevent duplicate deductions.",
        "PostgreSQL transactions provide the consistency boundary for concurrent writes.",
      ],
      async: [
        "Session metering can be driven by events or scheduled checks depending on product flow.",
        "Retries must reuse the same idempotency key to remain safe.",
      ],
      challenges: [
        {
          title: "Concurrent deductions",
          problem: "Overlapping sessions and retried requests can race when updating balances.",
          solution: "Ledger-style records, database constraints, and idempotent deduction keys instead of balance-only updates.",
        },
        {
          title: "Duplicate charges",
          problem: "Network retries or worker restarts can repeat the same billing event.",
          solution: "Idempotency keys and append-only transaction history make repeated writes safe.",
        },
        {
          title: "Auditability",
          problem: "Customers and finance teams need to understand every charge.",
          solution: "Transaction history stores actor, amount, reason, session, and timestamp context.",
        },
      ],
      contribution: [
        "Wallet ledger design and transaction model.",
        "Per-minute session billing and usage metering.",
        "Idempotent deduction and duplicate-charge protection.",
        "Balance guards, transaction history, and JWT-secured APIs.",
      ],
      database: {
        title: "Core data domains",
        note: "Financial correctness depends on immutable ledger entries and unique idempotency boundaries.",
        entities: [
          { name: "Wallet", fields: ["owner", "currency", "cached balance"], relations: ["has many LedgerEntries"] },
          { name: "LedgerEntry", fields: ["amount", "type", "session", "idempotency key"], relations: ["belongs to Wallet", "belongs to Session"] },
          { name: "BillingSession", fields: ["start", "end", "status", "rate"], relations: ["has many UsageRecords", "has many LedgerEntries"] },
          { name: "UsageRecord", fields: ["minutes", "timestamp", "metering source"], relations: ["belongs to BillingSession"] },
        ],
      },
    },
  },
  {
    id: "webhook-automation",
    index: "05",
    title: "Webhook Automation & Integration System",
    cardDescription:
      "The reusable webhook ingestion and integration layer of the messaging platform — receives provider updates, validates signatures, removes duplicates, and triggers the right backend actions.",
    role: "Integration Backend Engineer — messaging platform module",
    cardImpact:
      "Dependable third-party integrations with safe event processing.",
    hiring: {
      headline: "Connect outside services safely, even when their updates are messy.",
      summary:
        "An integration layer for receiving webhook events from third-party providers, validating them, removing duplicates, and triggering reliable backend actions.",
      problem:
        "External services send events that may be delayed, repeated, out of order, or formatted differently. Bad handling creates duplicate actions and missed updates.",
      why:
        "Businesses depend on integrations for payments, messaging, support, and operations. Event handling must be secure, repeatable, and recoverable.",
      role:
        "Built the ingestion, normalization, idempotency, retry, and observability layer for webhook-driven workflows.",
      contributions: [
        "Secure webhook ingestion with signature validation.",
        "Provider adapters and event normalization.",
        "Entity matching and idempotent event processing.",
        "Retry, dead-letter handling, and failure observability.",
        "Replay controls for operational recovery.",
      ],
      howItWorks: [
        "A provider sends an event to the webhook endpoint.",
        "The system verifies the signature and identifies the source.",
        "The payload is normalized into a standard event format.",
        "Duplicate events are detected and safe events are queued.",
        "Workers process the event and record success or failure for replay.",
      ],
      value:
        "Third-party integrations become safer to operate because events can be retried, inspected, and recovered without duplicate side effects.",
      achievements: [
        "Signature-validated webhook ingestion.",
        "Idempotent processing for duplicate provider events.",
        "Explicit retry and dead-letter recovery workflows.",
      ],
    },
    team: {
      summary:
        "Event-driven integration layer using Python/FastAPI or Django endpoints, Redis-backed queues, normalized provider envelopes, idempotent consumers, and replay controls.",
      stack: [
        { name: "Python", why: "Core service language." },
        { name: "FastAPI", why: "High-throughput webhook endpoints." },
        { name: "Django", why: "Core platform integration where applicable." },
        { name: "Webhooks", why: "Provider event ingestion." },
        { name: "Redis", why: "Queue/state support for event processing." },
      ],
      architecture: {
        title: "Webhook ingestion pipeline",
        columns: [
          {
            title: "Providers",
            nodes: [
              { id: "providerA", label: "Provider A", kind: "external" },
              { id: "providerB", label: "Provider B", kind: "external" },
              { id: "providerC", label: "Provider C", kind: "external" },
            ],
          },
          {
            title: "Ingress",
            nodes: [
              { id: "endpoint", label: "Webhook endpoints", kind: "api" },
              { id: "verify", label: "Signature validation", kind: "api" },
              { id: "normalize", label: "Event normalizer", kind: "api" },
            ],
          },
          {
            title: "Processing",
            nodes: [
              { id: "queue", label: "Redis queue", kind: "worker" },
              { id: "consumer", label: "Idempotent consumer", kind: "worker" },
              { id: "matcher", label: "Entity matcher", kind: "worker" },
            ],
          },
          {
            title: "Business & Recovery",
            nodes: [
              { id: "services", label: "Domain services", kind: "api" },
              { id: "dlq", label: "Dead-letter/replay", kind: "data" },
              { id: "logs", label: "Delivery logs", kind: "data" },
            ],
          },
        ],
        edges: [
          { from: "providerA", to: "endpoint", label: "POST event" },
          { from: "providerB", to: "endpoint", label: "POST event" },
          { from: "providerC", to: "endpoint", label: "POST event" },
          { from: "endpoint", to: "verify", label: "raw payload" },
          { from: "verify", to: "normalize", label: "verified event" },
          { from: "normalize", to: "queue", label: "enqueue" },
          { from: "queue", to: "consumer", label: "process" },
          { from: "consumer", to: "matcher", label: "resolve entity" },
          { from: "matcher", to: "services", label: "apply action" },
          { from: "consumer", to: "dlq", label: "failed event" },
          { from: "consumer", to: "logs", label: "delivery status" },
        ],
      },
      modules: [
        { name: "Webhook ingress", responsibility: "Receive provider callbacks quickly and acknowledge safely." },
        { name: "Signature validation", responsibility: "Verify provider authenticity before processing." },
        { name: "Event normalization", responsibility: "Convert provider-specific payloads into a stable internal format." },
        { name: "Entity matching", responsibility: "Map events to the correct tenant, record, or workflow." },
        { name: "Idempotent consumers", responsibility: "Prevent duplicate side effects from repeated events." },
        { name: "Replay and dead-letter", responsibility: "Recover failed events without losing audit context." },
      ],
      workflowTitle: "Event processing flow",
      workflow: [
        { title: "Receive event", detail: "Provider posts a webhook to the ingress endpoint." },
        { title: "Verify source", detail: "Signature and provider checks reject invalid traffic." },
        { title: "Normalize payload", detail: "Provider-specific fields are converted into a standard event envelope." },
        { title: "Deduplicate", detail: "Event keys prevent the same provider event from being processed twice." },
        { title: "Process action", detail: "Workers apply the business action against the matched entity." },
        { title: "Record outcome", detail: "Success, retry, or dead-letter status is stored for observability." },
      ],
      sequenceTitle: "Provider event to business update",
      sequence: {
        actors: ["Provider", "Ingress", "Queue", "Consumer", "Domain Service"],
        messages: [
          { from: 0, to: 1, label: "POST webhook", kind: "request" },
          { from: 1, to: 2, label: "Enqueue normalized event", kind: "event" },
          { from: 2, to: 3, label: "Deliver job", kind: "event" },
          { from: 3, to: 4, label: "Apply domain action", kind: "request" },
          { from: 4, to: 3, label: "Return result", kind: "response" },
          { from: 3, to: 1, label: "Record delivery status", kind: "event" },
        ],
      },
      apis: [
        "Provider-specific webhook endpoints with signature checks.",
        "Internal event inspection and replay endpoints.",
        "Delivery-status and dead-letter reporting endpoints.",
      ],
      auth: [
        "Provider signature validation for inbound webhooks.",
        "Authenticated internal controls for replay and inspection.",
      ],
      data: [
        "Raw provider payloads, normalized events, delivery attempts, and dead-letter records.",
        "Entity mapping keys connect provider identifiers to internal records.",
        "Redis queues coordinate asynchronous processing and retries.",
      ],
      async: [
        "Ingress acknowledges quickly and delegates heavy processing to workers.",
        "Retries use bounded attempts before moving events to dead-letter handling.",
        "Replay controls allow safe reprocessing after fixes.",
      ],
      challenges: [
        {
          title: "Untrusted inbound events",
          problem: "Webhook payloads can be forged, malformed, or provider-specific.",
          solution: "Signature validation, schema checks, and normalization before business logic.",
        },
        {
          title: "Duplicate side effects",
          problem: "Providers do not guarantee exactly-once delivery or ordering.",
          solution: "Idempotency keys, entity matching, and deduplicated consumers.",
        },
        {
          title: "Failure recovery",
          problem: "A failed event must not disappear or block later events.",
          solution: "Retry queues, dead-letter storage, delivery logs, and replay controls.",
        },
      ],
      contribution: [
        "Webhook ingress and provider signature validation.",
        "Event normalization and entity matching.",
        "Idempotent consumers, retry logic, and dead-letter handling.",
        "Delivery logs and replay controls for production recovery.",
      ],
      database: {
        title: "Core data domains",
        note: "Integration reliability depends on preserving raw events while processing normalized state.",
        entities: [
          { name: "WebhookEndpoint", fields: ["provider", "secret reference", "tenant"], relations: ["receives RawEvents"] },
          { name: "RawEvent", fields: ["payload", "signature", "received at"], relations: ["produces NormalizedEvent"] },
          { name: "NormalizedEvent", fields: ["event type", "entity key", "idempotency key"], relations: ["consumed by Workers"] },
          { name: "DeliveryAttempt", fields: ["attempt", "result", "error"], relations: ["belongs to NormalizedEvent"] },
          { name: "DeadLetterEvent", fields: ["payload", "failure reason", "replay status"], relations: ["can be replayed"] },
        ],
      },
    },
  },
  {
    id: "kype-alerts",
    index: "06",
    title: "Kype — AI News & Crypto Alerting Platform",
    cardDescription:
      "An alerting platform where users describe what they want to monitor in their own language and get notified when matching news or market updates appear.",
    role: "AI Backend Engineer",
    cardImpact:
      "Automates monitoring across news, markets, and crypto in multiple languages, with real-time notifications and a coin-metered mobile ad system.",
    hiring: {
      headline: "Turn natural-language monitoring requests into timely, relevant alerts.",
      summary:
        "Users create natural-language tasks — in any supported language — such as tracking news about a person, company, market, or cryptocurrency, and the platform notifies them when relevant updates are found.",
      problem:
        "Important updates are scattered across news sites, market feeds, and crypto sources. People should not need to check every source manually.",
      why:
        "Monitoring needs to understand intent, choose the right sources, filter noise, and deliver alerts quickly enough to be useful.",
      role:
        "Built the entire product end-to-end — backend services, multi-language natural-language task parsing, source routing, collection, relevance filtering, deduplication, notification processing, frontend, and a Google Ads–style mobile ad system — integrating third-party AI models rather than training custom ones.",
      contributions: [
        "Multi-language natural-language task parsing and intent classification.",
        "Category-based provider routing for news, markets, and crypto.",
        "Multi-source collection with fallback and parallel processing.",
        "Deduplication, relevance filtering, and alert delivery.",
        "Google Ads–style in-app ad system — coin-metered pricing where an ad impression deducts one coin amount while opening the ad link deducts a different amount, driven by per-action campaign rules.",
        "Background workers and realtime notification delivery.",
      ],
      howItWorks: [
        "A user creates a monitoring task in their preferred language.",
        "The system classifies the topic, category, and intent.",
        "Relevant sources are selected, such as news, market, or crypto providers.",
        "New results are collected, filtered, and deduplicated.",
        "Matching alerts are sent to the user in real time.",
      ],
      value:
        "Users can monitor complex topics without manually checking multiple sources, while the platform controls noise and source reliability.",
      achievements: [
        "Real-time alerts across news, markets, and crypto categories.",
        "Category-specific provider routing including CoinGecko for crypto/price data.",
        "Parallel collection with source fallback for reliability.",
        "Multi-language task parsing — users monitor in their own language, not just English.",
        "Google Ads–style mobile ad system with differentiated coin pricing for ad impressions versus ad-link clicks.",
      ],
    },
    team: {
      summary:
        "AI-driven monitoring pipeline with task classification, provider routing, Playwright/Perplexity/Gemini collection, CoinGecko streaming for crypto/price categories, PostgreSQL/Redis state, and realtime notifications.",
      stack: [
        { name: "Python", why: "Pipeline and service language." },
        { name: "FastAPI", why: "Task, monitor, and notification APIs." },
        { name: "Playwright", why: "Browser-based source collection." },
        { name: "Perplexity", why: "AI-assisted research/source discovery." },
        { name: "Gemini", why: "AI-assisted classification and processing." },
        { name: "CoinGecko Streaming", why: "Crypto and price category data." },
        { name: "PostgreSQL", why: "Tasks, results, and alert state." },
        { name: "Redis", why: "Queue/state for background monitoring." },
        { name: "WebSockets", why: "Realtime client notifications." },
        { name: "Background workers", why: "Parallel collection and retries." },
      ],
      architecture: {
        title: "Monitoring and alert pipeline",
        columns: [
          {
            title: "Users",
            nodes: [
              { id: "user", label: "Alert subscriber", kind: "user" },
              { id: "sources", label: "News / market / crypto", kind: "external" },
            ],
          },
          {
            title: "Task Intelligence",
            nodes: [
              { id: "api", label: "FastAPI task APIs", kind: "api" },
              { id: "parser", label: "Intent/category parser", kind: "api" },
              { id: "router", label: "Provider router", kind: "api" },
            ],
          },
          {
            title: "Collection",
            nodes: [
              { id: "web", label: "Playwright collectors", kind: "worker" },
              { id: "ai", label: "Perplexity / Gemini", kind: "worker" },
              { id: "coingecko", label: "CoinGecko stream", kind: "worker" },
            ],
          },
          {
            title: "Decision & Delivery",
            nodes: [
              { id: "filter", label: "Relevance/dedupe", kind: "worker" },
              { id: "db", label: "PostgreSQL / Redis", kind: "data" },
              { id: "notify", label: "Realtime alerts", kind: "api" },
            ],
          },
        ],
        edges: [
          { from: "user", to: "api", label: "create task" },
          { from: "api", to: "parser", label: "parse request" },
          { from: "parser", to: "router", label: "classify intent" },
          { from: "router", to: "web", label: "news tasks" },
          { from: "router", to: "ai", label: "research tasks" },
          { from: "router", to: "coingecko", label: "crypto/price tasks" },
          { from: "sources", to: "web", label: "public pages" },
          { from: "web", to: "filter", label: "candidate results" },
          { from: "ai", to: "filter", label: "candidate results" },
          { from: "coingecko", to: "filter", label: "market updates" },
          { from: "filter", to: "db", label: "store matches" },
          { from: "filter", to: "notify", label: "send alert" },
          { from: "notify", to: "user", label: "real-time update" },
        ],
      },
      modules: [
        { name: "Task parser", responsibility: "Extract topic, entities, category, and alert intent from natural language." },
        { name: "Provider router", responsibility: "Choose news, market, crypto, or AI research sources per task." },
        { name: "Source collectors", responsibility: "Gather candidate updates through web, AI, and market data providers." },
        { name: "Relevance engine", responsibility: "Score candidates and remove duplicates or weak matches." },
        { name: "Alert dispatcher", responsibility: "Deliver notifications through realtime channels." },
        { name: "Monitoring workers", responsibility: "Run scheduled checks, retries, and fallback collection." },
        { name: "Ad & coin metering", responsibility: "Serve in-app ads and deduct differentiated coin amounts for impressions versus ad-link clicks." },
      ],
      workflowTitle: "Alert lifecycle",
      workflow: [
        { title: "Create task", detail: "User describes what should be monitored in their own language." },
        { title: "Classify intent", detail: "System determines category, entities, and source requirements." },
        { title: "Select providers", detail: "Router chooses web, AI, market, or crypto sources." },
        { title: "Collect updates", detail: "Workers gather results in parallel with fallback handling." },
        { title: "Filter and dedupe", detail: "Relevance scoring removes noise and repeated stories." },
        { title: "Notify user", detail: "Matching alerts are pushed through realtime channels." },
      ],
      sequenceTitle: "Task to alert delivery",
      sequence: {
        actors: ["User", "API", "Classifier", "Collectors", "Filter", "Notifier"],
        messages: [
          { from: 0, to: 1, label: "Create alert task", kind: "request" },
          { from: 1, to: 2, label: "Classify topic/category", kind: "request" },
          { from: 2, to: 3, label: "Select source providers", kind: "response" },
          { from: 3, to: 4, label: "Send candidate updates", kind: "event" },
          { from: 4, to: 5, label: "Approved matches", kind: "event" },
          { from: 5, to: 0, label: "Realtime alert", kind: "response" },
        ],
      },
      apis: [
        "Alert task creation, update, pause, and deletion.",
        "Monitor run status and source health endpoints.",
        "Notification preferences and delivery history.",
      ],
      auth: [
        "User-scoped alert tasks and notification delivery.",
        "Secure access to monitor configuration and results.",
      ],
      data: [
        "Alert tasks, monitor runs, source results, relevance scores, and notification records.",
        "Redis supports queueing and ephemeral monitoring state.",
        "PostgreSQL stores durable task and alert history.",
      ],
      async: [
        "Background workers run scheduled monitoring independent of API requests.",
        "Parallel collectors reduce dependency on any single source.",
        "Retries and fallback providers improve reliability when sources fail.",
      ],
      challenges: [
        {
          title: "Source reliability",
          problem: "News, market, and crypto sources vary in availability, structure, and latency.",
          solution: "Provider routing, parallel collection, fallback sources, and retries.",
        },
        {
          title: "Alert relevance",
          problem: "Keyword matching produces noise; users need intent-aware results.",
          solution: "AI-assisted classification, entity extraction, relevance scoring, and deduplication.",
        },
        {
          title: "Duplicate stories",
          problem: "The same event appears across multiple sources with different wording.",
          solution: "Deduplication and canonical matching before notification delivery.",
        },
      ],
      contribution: [
        "Multi-language task parsing, intent classification, and provider routing.",
        "Multi-source collection with Playwright, Perplexity, Gemini, and CoinGecko.",
        "Deduplication, relevance filtering, retries, and realtime notifications.",
        "Google Ads–style ad serving with differentiated coin deductions for impressions and link clicks.",
      ],
      database: {
        title: "Core data domains",
        note: "Monitoring quality depends on task intent, source provenance, and deduplicated alert history.",
        entities: [
          { name: "AlertTask", fields: ["query", "category", "entities", "schedule"], relations: ["has many MonitorRuns", "has many Notifications"] },
          { name: "MonitorRun", fields: ["status", "started", "completed", "source mix"], relations: ["belongs to AlertTask", "has many SourceResults"] },
          { name: "SourceResult", fields: ["url", "provider", "relevance score", "fingerprint"], relations: ["belongs to MonitorRun"] },
          { name: "Notification", fields: ["channel", "status", "sent at"], relations: ["belongs to AlertTask"] },
        ],
      },
    },
  },
  {
    id: "ecommerce-admin",
    index: "07",
    title: "E-Commerce Admin Panel",
    cardDescription:
      "A full-stack e-commerce admin panel covering role management, vendor management, inventory, order and payment tracking, live notifications, in-app chat, and announcement management.",
    role: "Full Stack Developer",
    cardImpact:
      "One admin system covering all eight operational domains — roles, vendors, inventory, orders, payments, real-time notifications, staff-to-customer chat, and announcements.",
    hiring: {
      headline: "Built a full e-commerce admin system covering every operational domain — roles, vendors, inventory, orders, payments, notifications, chat, and announcements.",
      summary:
        "A full-stack admin panel I built for e-commerce operations. It covers granular role and permission management, vendor onboarding and scoped data isolation, product catalog and inventory tracking with low-stock alerts, order and payment lifecycle with refund workflows, real-time notifications and in-app chat via WebSockets, and admin announcement management targeted by role.",
      problem:
        "E-commerce operations typically span disconnected tools — a separate dashboard for inventory, another for orders, manual communication for support, and no unified permission layer. That creates permission risk, missed low-stock situations, slow customer support, and no single view of what is happening.",
      why:
        "A platform selling through multiple vendors needs strong role boundaries, vendor-scoped data isolation, real-time visibility into stock and orders, and fast communication channels between staff and customers — none of which work well when scattered across separate systems.",
      role:
        "Independently developed all eight modules — full backend, APIs, and frontend: authentication, role management, vendor management, inventory, order and payment workflows, Django Channels real-time notifications and chat, and announcement management.",
      contributions: [
        "Granular RBAC system with custom roles, per-resource permissions, and role assignment APIs.",
        "Vendor onboarding, profile management, and scoped data isolation so vendors only see their own products and orders.",
        "Product catalog and inventory management with stock tracking, low-stock threshold alerts, and warehouse assignment.",
        "Order lifecycle management: placed → confirmed → shipped → delivered → returned, with status history.",
        "Payment tracking with transaction records, payment-status updates, and refund workflow APIs.",
        "Real-time notifications using Django Channels and WebSockets — order events, stock alerts, and system messages.",
        "In-app live chat between admin/support staff and customers over WebSockets with message history.",
        "Announcement management system allowing admins to create, target by role, and schedule announcements.",
        "JWT authentication and social login (Google OAuth) with secure token handling and refresh flows.",
      ],
      howItWorks: [
        "A staff member or vendor logs in with credentials or Google OAuth and receives a JWT.",
        "RBAC determines which modules and actions they can access — a vendor sees only their own inventory and orders.",
        "Admins manage the product catalog, adjust stock, set low-stock thresholds, and assign items to warehouses.",
        "Orders flow through a tracked lifecycle; payment status and refund requests are handled through dedicated APIs.",
        "Notifications arrive in real time via WebSocket — order updates, stock alerts, and admin messages reach the right users immediately.",
        "Support staff open live chat sessions with customers through the WebSocket chat system.",
        "Admins publish announcements targeted to specific roles — vendors, staff, or all users.",
      ],
      value:
        "Every operational domain — roles, vendors, inventory, orders, payments, notifications, chat, announcements — runs from one system with consistent permission boundaries and real-time visibility.",
      achievements: [
        "Eight operational domains in one system: role management, vendor management, inventory, orders, payments, notifications, chat, and announcements.",
        "Real-time notifications and live chat delivered over Django Channels and WebSockets.",
        "Vendor-scoped data isolation ensures one vendor cannot view or modify another vendor's data.",
        "Order and payment lifecycle tracked end-to-end with refund workflows.",
      ],
    },
    team: {
      summary:
        "Full-stack Django/DRF backend with PostgreSQL for transactional data, Redis as channel layer for Django Channels WebSocket connections, JWT and Google OAuth auth, granular RBAC, vendor-scoped data isolation, and eight domain modules covering all core e-commerce admin operations.",
      stack: [
        { name: "Python", why: "Backend language across all APIs and business logic." },
        { name: "Django / DRF", why: "Core framework for all REST APIs, admin logic, and ORM-backed data operations." },
        { name: "Django Channels", why: "Extends Django to handle WebSocket connections for real-time notifications and live chat." },
        { name: "PostgreSQL", why: "Primary database: users, roles, vendors, catalog, inventory, orders, payments, chat history, and announcements." },
        { name: "Redis", why: "Channel layer for Django Channels — routes WebSocket messages between server instances and handles pub/sub for notifications." },
        { name: "WebSockets", why: "Bidirectional real-time channel for live notifications and staff-to-customer chat." },
        { name: "JWT", why: "Stateless token authentication with access and refresh token flows." },
        { name: "Social Login", why: "Google OAuth integration for staff and vendor login." },
        { name: "RBAC", why: "Custom role and permission system with per-resource access boundaries." },
        { name: "REST APIs", why: "All module operations exposed as versioned REST endpoints consumed by the frontend." },
      ],
      architecture: {
        title: "Admin panel architecture — eight domain modules",
        columns: [
          {
            title: "Clients",
            nodes: [
              { id: "browser", label: "Admin / vendor browser", kind: "user" },
              { id: "social", label: "Google OAuth", kind: "external" },
            ],
          },
          {
            title: "API & Auth Layer",
            nodes: [
              { id: "api", label: "Django / DRF API", kind: "api" },
              { id: "jwt", label: "JWT auth", kind: "api" },
              { id: "rbac", label: "RBAC middleware", kind: "api" },
            ],
          },
          {
            title: "Domain Modules",
            nodes: [
              { id: "vendor", label: "Vendor & catalog", kind: "api" },
              { id: "orders", label: "Orders & payments", kind: "api" },
              { id: "realtime", label: "Channels / chat", kind: "api" },
            ],
          },
          {
            title: "Data & Realtime",
            nodes: [
              { id: "db", label: "PostgreSQL", kind: "data" },
              { id: "redis", label: "Redis channel layer", kind: "data" },
              { id: "ws", label: "WebSocket clients", kind: "user" },
            ],
          },
        ],
        edges: [
          { from: "browser", to: "api",      label: "HTTP requests" },
          { from: "social",  to: "api",      label: "OAuth callback" },
          { from: "api",     to: "jwt",      label: "authenticate" },
          { from: "jwt",     to: "rbac",     label: "check role" },
          { from: "rbac",    to: "vendor",   label: "scoped access" },
          { from: "rbac",    to: "orders",   label: "scoped access" },
          { from: "rbac",    to: "realtime", label: "scoped access" },
          { from: "vendor",  to: "db",       label: "read / write" },
          { from: "orders",  to: "db",       label: "read / write" },
          { from: "realtime", to: "redis",   label: "publish event" },
          { from: "redis",   to: "ws",       label: "push to client" },
        ],
      },
      modules: [
        { name: "Authentication", responsibility: "JWT access/refresh token flow and Google OAuth login with secure account linking to internal roles." },
        { name: "Role & permission management", responsibility: "Custom roles with granular per-resource permissions. Role assignment APIs for admins to manage staff and vendor access boundaries." },
        { name: "Vendor management", responsibility: "Vendor onboarding, profile management, and query-level data isolation so each vendor can only read and write their own products and orders." },
        { name: "Inventory management", responsibility: "Product catalog with SKU, pricing, and status. Stock tracking per warehouse, low-stock threshold alerts, and reservation handling for active orders." },
        { name: "Order management", responsibility: "Full order lifecycle: placed → confirmed → shipped → delivered → returned. Status history, item-level tracking, and customer visibility APIs." },
        { name: "Payment tracking", responsibility: "Transaction records per order, payment status updates, and refund request and approval workflows." },
        { name: "Real-time notifications", responsibility: "Django Channels consumers push order events, stock alerts, and system messages to connected WebSocket clients scoped by user role." },
        { name: "Live chat", responsibility: "WebSocket-based chat between support staff and customers. Message history stored in PostgreSQL; active sessions routed through Redis channel layer." },
        { name: "Announcement management", responsibility: "Admins create announcements with title, body, target role (vendor, staff, all), and optional schedule. Delivered via notification channel on publish." },
      ],
      workflowTitle: "Order placed through to admin visibility",
      workflow: [
        { title: "Login and role check", detail: "Staff or vendor authenticates with JWT or Google OAuth. RBAC middleware scopes all subsequent requests to their role." },
        { title: "Vendor lists inventory", detail: "Vendor manages their product catalog, adjusts stock levels, and sets low-stock thresholds. Alerts fire via WebSocket when thresholds are crossed." },
        { title: "Customer places order", detail: "Order is created and enters the lifecycle pipeline. Payment record is created and linked to the order." },
        { title: "Admin processes order", detail: "Admin confirms the order, updates status to shipped, and links a shipment record with carrier tracking." },
        { title: "Payment resolved", detail: "Payment status updates to captured or refunded via the payment tracking module. Refund requests go through an approval workflow." },
        { title: "Real-time events fire", detail: "Order status changes, stock alerts, and payment events are published to Redis and pushed via WebSocket to relevant role groups." },
        { title: "Support chat", detail: "Customer opens a chat session. Support staff respond via the live chat module. Full message history is stored and retrievable." },
        { title: "Announcement published", detail: "Admin creates an announcement targeted to a role group. It publishes immediately or on schedule and is delivered via the notification channel." },
      ],
      sequenceTitle: "Order event triggering real-time notification",
      sequence: {
        actors: ["Admin", "Django API", "Order Module", "Channels", "WebSocket Client"],
        messages: [
          { from: 0, to: 1, label: "Update order status", kind: "request" },
          { from: 1, to: 2, label: "Validate & persist", kind: "request" },
          { from: 2, to: 3, label: "Publish order event", kind: "event" },
          { from: 3, to: 4, label: "Push notification", kind: "event" },
          { from: 2, to: 1, label: "Return updated order", kind: "response" },
          { from: 1, to: 0, label: "Confirm status change", kind: "response" },
        ],
      },
      apis: [
        "Auth: JWT obtain/refresh, Google OAuth callback, and logout.",
        "Role management: create, update, and assign roles; list permissions per role.",
        "Vendor management: onboarding, profile, product scope, and vendor status APIs.",
        "Inventory: product CRUD, stock adjustment, low-stock threshold, and warehouse assignment.",
        "Orders: order lifecycle status updates, item-level detail, and status history.",
        "Payments: transaction records, payment status updates, and refund request/approval.",
        "Notifications: WebSocket consumer for real-time event delivery by role group.",
        "Chat: WebSocket consumer for live sessions; REST endpoints for message history.",
        "Announcements: create, schedule, target by role, and publish or retract.",
      ],
      auth: [
        "JWT access and refresh tokens for all API calls.",
        "Google OAuth with secure token exchange and account linking to internal user records.",
        "RBAC middleware validates role and permission on every protected endpoint.",
        "Vendor queries are filtered at the ORM level — vendor users cannot query outside their own data scope.",
      ],
      data: [
        "User, Role, Permission, and RoleAssignment tables manage the access control layer.",
        "Vendor, Product, InventoryItem, and Warehouse tables cover catalog and stock.",
        "Order, OrderItem, Shipment, Payment, and Refund tables cover the commerce pipeline.",
        "ChatSession, Message, and Notification tables cover the real-time communication layer.",
        "Announcement and AnnouncementTarget tables cover the broadcast system.",
        "Redis acts as Django Channels channel layer — no persistent data stored there.",
      ],
      async: [
        "Django Channels handles WebSocket lifecycle — connection, group membership, and message routing — asynchronously.",
        "Order and payment events are published to Redis channel groups after each state change, so connected clients receive updates without polling.",
        "Low-stock alerts are triggered synchronously on stock-adjustment writes and published to the relevant vendor's WebSocket group.",
        "Chat messages are persisted to PostgreSQL before being forwarded to the recipient's WebSocket connection.",
      ],
      challenges: [
        {
          title: "Vendor data isolation at query level",
          problem: "Multiple vendors share the same database tables. A poorly scoped query could expose one vendor's products, orders, or customer data to another.",
          solution: "All vendor-scoped querysets are filtered by the authenticated vendor's ID at the ORM level. RBAC middleware rejects any request where the user role does not match the resource's vendor scope.",
        },
        {
          title: "Granular RBAC across eight modules",
          problem: "Different staff roles need different access within each module — a warehouse manager can adjust stock but cannot process refunds; a support agent can open chat but cannot modify the catalog.",
          solution: "Custom permission objects are defined per module action. Role assignment maps roles to permission sets. Each API view checks the specific permission, not just the role name.",
        },
        {
          title: "Real-time delivery to the right role groups",
          problem: "Order events, stock alerts, chat messages, and announcements must reach the correct users without broadcasting to everyone on the WebSocket layer.",
          solution: "Django Channels group names encode the user's role and scope (e.g., vendor_{id}_alerts, support_chat_{session_id}). Consumers join the right groups on connect based on their JWT claims.",
        },
        {
          title: "Order and payment state consistency",
          problem: "Payment capture, refund approval, and order status changes touch multiple tables. A partial failure could leave payment and order state out of sync.",
          solution: "Order and payment state changes are wrapped in database transactions. Status transitions are validated against allowed state machine paths before writing.",
        },
        {
          title: "Chat message ordering and delivery guarantee",
          problem: "WebSocket messages can arrive out of order or be lost if a client disconnects mid-session.",
          solution: "Messages are written to PostgreSQL first, then forwarded to the WebSocket group. Clients that reconnect fetch message history from the REST endpoint to fill any gap.",
        },
      ],
      contribution: [
        "Full Django/DRF backend for all eight modules end to end.",
        "Custom RBAC system with per-resource permissions and role assignment APIs.",
        "Vendor onboarding and ORM-level query isolation for multi-vendor data safety.",
        "Product catalog, inventory stock tracking, low-stock alerts, and warehouse management.",
        "Order lifecycle state machine with status history and shipment integration.",
        "Payment transaction tracking and refund request/approval workflow.",
        "Django Channels WebSocket consumers for real-time notifications and live chat.",
        "Announcement management with role targeting and scheduling.",
        "JWT and Google OAuth authentication with secure token handling.",
      ],
      database: {
        title: "Core data domains",
        note: "Nine entity groups map to the eight operational modules plus the auth layer. Vendor isolation is enforced at query time, not by separate schemas.",
        entities: [
          { name: "User / Role / Permission", fields: ["role", "permission set", "auth provider", "token version"], relations: ["User belongs to Role", "Role has many Permissions", "Vendor is a User subtype"] },
          { name: "Vendor", fields: ["business name", "status", "contact", "approval state"], relations: ["has many Products", "has many Orders (scoped)"] },
          { name: "Product / InventoryItem", fields: ["sku", "price", "status", "stock", "warehouse", "low-stock threshold"], relations: ["Product has many InventoryItems", "InventoryItem belongs to Warehouse"] },
          { name: "Order / OrderItem", fields: ["status", "customer", "total", "status history"], relations: ["Order has many OrderItems", "Order has one Payment", "Order has many Shipments"] },
          { name: "Payment / Refund", fields: ["transaction id", "amount", "status", "gateway response"], relations: ["Payment belongs to Order", "Refund belongs to Payment"] },
          { name: "Shipment", fields: ["carrier", "tracking number", "status", "estimated delivery"], relations: ["belongs to Order"] },
          { name: "Notification", fields: ["type", "payload", "target role", "read state"], relations: ["belongs to User", "triggered by Order/Stock/Announcement events"] },
          { name: "ChatSession / Message", fields: ["participants", "status", "message text", "sent at", "read state"], relations: ["ChatSession has many Messages", "linked to Order or support context"] },
          { name: "Announcement", fields: ["title", "body", "target role", "scheduled at", "published state"], relations: ["has many AnnouncementTargets"] },
        ],
      },
    },
  },
  {
    id: "image-to-video",
    index: "08",
    title: "Agentic Image-to-Video Generation Platform",
    cardDescription:
      "An AI tool that turns a still image into a short video by detecting elements like water, smoke, or clouds and animating them realistically.",
    role: "AI Pipeline Engineer",
    cardImpact:
      "Turns static images into realistic animated videos using multiple AI models in one platform.",
    hiring: {
      headline: "Create motion from still images without manual video editing.",
      summary:
        "Users upload an image, the system detects animatable elements such as water, smoke, or clouds, and generates a finished video through an automated pipeline.",
      problem:
        "Creating realistic motion from a still image usually requires manual masking, animation, and rendering work.",
      why:
        "Creators and businesses need faster ways to turn static visuals into engaging video content while preserving image quality.",
      role:
        "Built the detection, segmentation, motion-generation, parallel rendering, and output pipeline.",
      contributions: [
        "Custom dataset and training workflow for motion-sensitive image elements.",
        "YOLO-based detection and Segment Anything segmentation.",
        "Custom displacement pipeline for natural motion.",
        "Parallel frame generation and post-processing.",
        "End-to-end FastAPI job pipeline for video output.",
      ],
      howItWorks: [
        "A user uploads a still image.",
        "The system detects and segments elements that should move.",
        "A motion plan generates frame-by-frame displacement.",
        "Frames are rendered in parallel and assembled into video.",
        "The finished video is returned for download or further use.",
      ],
      value:
        "Static images can become animated content quickly, reducing manual production effort while keeping the original scene intact.",
      achievements: [
        "Multiple AI models coordinated in one pipeline.",
        "Parallel processing for higher throughput.",
        "Custom motion pipeline for natural-looking animation.",
      ],
    },
    team: {
      summary:
        "AI media pipeline using FastAPI, YOLOv3 Large detection, Segment Anything segmentation, a custom displacement pipeline, OpenCV/NumPy processing, and parallel frame rendering.",
      stack: [
        { name: "Python", why: "Pipeline language." },
        { name: "FastAPI", why: "Upload, job status, and output APIs." },
        { name: "YOLOv3 Large", why: "Object/element detection." },
        { name: "Segment Anything Model", why: "Precise region segmentation." },
        { name: "Custom displacement pipeline", why: "Natural motion generation." },
        { name: "OpenCV", why: "Image/frame processing." },
        { name: "NumPy", why: "Numerical frame operations." },
        { name: "Parallel processing", why: "Throughput for frame rendering." },
        { name: "Agentic routing", why: "Coordinates model stages and processing decisions." },
      ],
      architecture: {
        title: "Image-to-video rendering pipeline",
        columns: [
          {
            title: "Input",
            nodes: [
              { id: "user", label: "User upload", kind: "user" },
              { id: "api", label: "FastAPI job API", kind: "api" },
            ],
          },
          {
            title: "Vision Models",
            nodes: [
              { id: "detect", label: "YOLO detection", kind: "ai" },
              { id: "segment", label: "SAM segmentation", kind: "ai" },
              { id: "plan", label: "Motion planner", kind: "worker" },
            ],
          },
          {
            title: "Render Workers",
            nodes: [
              { id: "frames", label: "Frame workers", kind: "worker" },
              { id: "opencv", label: "OpenCV / NumPy", kind: "worker" },
              { id: "parallel", label: "Parallel scheduler", kind: "worker" },
            ],
          },
          {
            title: "Output",
            nodes: [
              { id: "assemble", label: "Video assembler", kind: "worker" },
              { id: "store", label: "Rendered video", kind: "data" },
              { id: "download", label: "User download", kind: "user" },
            ],
          },
        ],
        edges: [
          { from: "user", to: "api", label: "upload image" },
          { from: "api", to: "detect", label: "preprocess" },
          { from: "detect", to: "segment", label: "candidate regions" },
          { from: "segment", to: "plan", label: "masks/regions" },
          { from: "plan", to: "frames", label: "motion plan" },
          { from: "frames", to: "opencv", label: "render frames" },
          { from: "parallel", to: "frames", label: "schedule jobs" },
          { from: "opencv", to: "assemble", label: "frame batches" },
          { from: "assemble", to: "store", label: "encode video" },
          { from: "store", to: "download", label: "return output" },
        ],
      },
      modules: [
        { name: "Upload/job API", responsibility: "Accept images, track render jobs, and return video output." },
        { name: "Detection", responsibility: "Find motion-sensitive objects and regions in the image." },
        { name: "Segmentation", responsibility: "Create precise masks so motion affects only target elements." },
        { name: "Motion planning", responsibility: "Generate displacement fields and frame-level motion." },
        { name: "Parallel renderer", responsibility: "Process independent regions/frames concurrently." },
        { name: "Video assembly", responsibility: "Encode frames into a downloadable video output." },
      ],
      workflowTitle: "Render lifecycle",
      workflow: [
        { title: "Upload image", detail: "User submits a still image for animation." },
        { title: "Detect elements", detail: "YOLO-style detection finds candidate motion regions." },
        { title: "Segment regions", detail: "SAM-style masks isolate objects such as water, smoke, or clouds." },
        { title: "Plan motion", detail: "Custom displacement logic defines how regions should move." },
        { title: "Render frames", detail: "Workers generate frames in parallel with OpenCV/NumPy." },
        { title: "Assemble video", detail: "Frames are encoded into the final downloadable video." },
      ],
      sequenceTitle: "Render job flow",
      sequence: {
        actors: ["User", "API", "Vision Models", "Render Workers", "Storage"],
        messages: [
          { from: 0, to: 1, label: "Upload image", kind: "request" },
          { from: 1, to: 2, label: "Run detection/segmentation", kind: "request" },
          { from: 2, to: 3, label: "Return motion plan", kind: "response" },
          { from: 3, to: 4, label: "Store frame batches", kind: "event" },
          { from: 4, to: 1, label: "Report progress", kind: "event" },
          { from: 1, to: 0, label: "Return video", kind: "response" },
        ],
      },
      apis: [
        "Image upload and render-job creation endpoints.",
        "Job status and progress endpoints for long-running renders.",
        "Video output retrieval and download endpoints.",
      ],
      auth: [
        "User-scoped access to uploaded images and generated videos.",
        "Job ownership checks before returning outputs.",
      ],
      data: [
        "Image assets, detection results, motion plans, render jobs, frame batches, and video outputs.",
        "Job state must survive retries and partial worker failures.",
      ],
      async: [
        "Frame generation is parallelized across independent regions/tasks.",
        "Render jobs should be resumable or retryable at batch boundaries.",
        "Progress events keep long-running video jobs observable.",
      ],
      challenges: [
        {
          title: "Realistic motion",
          problem: "Naive warping creates artifacts and breaks the surrounding image.",
          solution: "Segmentation masks plus a custom displacement pipeline preserve static regions.",
        },
        {
          title: "Model coordination",
          problem: "Detection, segmentation, motion, and rendering must agree on regions and timing.",
          solution: "Agentic routing coordinates model outputs into a single render plan.",
        },
        {
          title: "Compute throughput",
          problem: "Frame-by-frame rendering is expensive for high-resolution video.",
          solution: "Parallel processing across regions and batches reduces total render time.",
        },
      ],
      contribution: [
        "Custom dataset and training workflow for motion-sensitive elements.",
        "Detection/segmentation integration with YOLO and SAM.",
        "Displacement pipeline, parallel rendering, and video assembly.",
      ],
      database: {
        title: "Core data domains",
        note: "Render reliability depends on tracking assets, model outputs, jobs, and final media.",
        entities: [
          { name: "ImageAsset", fields: ["upload", "dimensions", "owner"], relations: ["has many DetectionResults", "produces RenderJobs"] },
          { name: "DetectionResult", fields: ["region", "confidence", "mask reference"], relations: ["belongs to ImageAsset", "belongs to MotionPlan"] },
          { name: "MotionPlan", fields: ["displacement", "duration", "parameters"], relations: ["belongs to RenderJob"] },
          { name: "RenderJob", fields: ["status", "progress", "worker"], relations: ["has many FrameBatches", "produces VideoOutput"] },
          { name: "VideoOutput", fields: ["file", "duration", "status"], relations: ["belongs to RenderJob"] },
        ],
      },
    },
  },
  {
    id: "namo-sewa",
    index: "09",
    title: "Haryana Namo Sewa Portal",
    cardDescription:
      "A civic platform that helps volunteers and beneficiaries discover events, receive notifications, and get AI-assisted matching for sewa activities.",
    role: "Full Stack Developer",
    cardImpact:
      "Supports 10,000+ active volunteers and beneficiaries.",
    links: [
      { label: "Live Site", href: "https://bjpharyananamosewa.com" },
    ],
    hiring: {
      headline: "Coordinate civic service at scale with events, notifications, and AI assistance.",
      summary:
        "A civic engagement platform that connects volunteers and beneficiaries, manages events, sends real-time notifications, and uses AI to assist matching and support.",
      problem:
        "Civic programs depend on many people finding the right events and receiving timely updates. Manual coordination does not scale.",
      why:
        "A reliable platform can increase participation, reduce missed communications, and help organizers match volunteers to events more effectively.",
      role:
        "Built secure APIs, authentication, real-time notifications, and AI-assisted workflows for the portal.",
      contributions: [
        "Secure REST APIs for OTP auth, JWT token versioning, and RBAC.",
        "Volunteer, beneficiary, event, and assignment workflows.",
        "Django Channels and Firebase FCM real-time notifications.",
        "DeepInfra-powered RAG assistant for contextual help.",
        "AI-assisted event matching and volunteer ranking.",
      ],
      howItWorks: [
        "A user registers or logs in with OTP/password authentication.",
        "Their role determines access to volunteer, beneficiary, or admin features.",
        "Users browse events, register, or receive relevant notifications.",
        "AI-assisted matching helps connect volunteers to suitable events.",
        "Real-time updates keep participants informed across web and mobile.",
      ],
      value:
        "The platform makes civic participation easier to coordinate, helps people discover relevant service opportunities, and improves communication at scale.",
      achievements: [
        "10,000+ active volunteers and beneficiaries supported.",
        "Real-time notifications through Django Channels and Firebase FCM.",
        "AI-assisted matching and context-aware Sewa Mitra assistance.",
      ],
    },
    team: {
      summary:
        "Monolithic Django 5 platform with DRF APIs, PostgreSQL, Redis, Django Channels, Firebase FCM, JWT token versioning, RBAC, DeepInfra AI, and RAG-powered assistance.",
      stack: [
        { name: "Django 5", why: "Core monolithic platform." },
        { name: "Django REST Framework", why: "Secure REST APIs." },
        { name: "PostgreSQL", why: "Users, events, assignments, and notifications." },
        { name: "Redis", why: "Cache/channel layer support." },
        { name: "Django Channels", why: "Real-time web updates." },
        { name: "Firebase FCM", why: "Mobile push notifications." },
        { name: "JWT", why: "Token-based auth with versioning." },
        { name: "RBAC", why: "Role boundaries for users and admins." },
        { name: "DeepInfra AI", why: "LLM backend for assistance." },
        { name: "RAG", why: "Context-aware knowledge retrieval." },
      ],
      architecture: {
        title: "Civic platform architecture",
        columns: [
          {
            title: "Clients",
            nodes: [
              { id: "web", label: "Web portal", kind: "user" },
              { id: "mobile", label: "Mobile app", kind: "user" },
            ],
          },
          {
            title: "Django Platform",
            nodes: [
              { id: "drf", label: "DRF APIs", kind: "api" },
              { id: "auth", label: "OTP/JWT/RBAC", kind: "api" },
              { id: "events", label: "Event/assignment engine", kind: "api" },
            ],
          },
          {
            title: "Realtime & AI",
            nodes: [
              { id: "channels", label: "Django Channels", kind: "api" },
              { id: "fcm", label: "Firebase FCM", kind: "external" },
              { id: "rag", label: "DeepInfra RAG", kind: "ai" },
            ],
          },
          {
            title: "Data",
            nodes: [
              { id: "pg", label: "PostgreSQL", kind: "data" },
              { id: "redis", label: "Redis", kind: "data" },
              { id: "kb", label: "Knowledge base", kind: "data" },
            ],
          },
        ],
        edges: [
          { from: "web", to: "drf", label: "browse/join events" },
          { from: "mobile", to: "drf", label: "app actions" },
          { from: "drf", to: "auth", label: "verify access" },
          { from: "auth", to: "events", label: "role-scoped request" },
          { from: "events", to: "pg", label: "persist state" },
          { from: "events", to: "channels", label: "live updates" },
          { from: "events", to: "fcm", label: "push alerts" },
          { from: "channels", to: "web", label: "socket updates" },
          { from: "fcm", to: "mobile", label: "mobile push" },
          { from: "rag", to: "kb", label: "retrieve context" },
          { from: "drf", to: "rag", label: "assistant queries" },
        ],
      },
      modules: [
        { name: "Authentication", responsibility: "OTP/password login, JWT token versioning, and role-based access." },
        { name: "Event management", responsibility: "Create, publish, register, and manage civic events." },
        { name: "Volunteer matching", responsibility: "AI-assisted assignment and ranking based on participation and criteria." },
        { name: "Notifications", responsibility: "Realtime web updates and mobile push alerts." },
        { name: "Sewa Mitra assistant", responsibility: "RAG-powered contextual help with session history." },
        { name: "Admin workflows", responsibility: "Beneficiary, volunteer, event, and super-admin management." },
      ],
      workflowTitle: "Volunteer participation flow",
      workflow: [
        { title: "Register/login", detail: "User authenticates with OTP/password and receives a versioned JWT." },
        { title: "Choose role", detail: "Volunteer, beneficiary, or admin access is determined by RBAC." },
        { title: "Discover events", detail: "User browses public camps or receives targeted notifications." },
        { title: "Join or assist", detail: "Registration, assignment, and AI-assisted matching connect people to events." },
        { title: "Stay updated", detail: "Channels and FCM deliver live updates and push notifications." },
      ],
      sequenceTitle: "Authenticated event update",
      sequence: {
        actors: ["Client", "Django API", "Auth/RBAC", "Event Engine", "Notify"],
        messages: [
          { from: 0, to: 1, label: "Login / action", kind: "request" },
          { from: 1, to: 2, label: "Validate JWT + role", kind: "request" },
          { from: 2, to: 3, label: "Authorize event access", kind: "response" },
          { from: 3, to: 4, label: "Create update/assignment", kind: "event" },
          { from: 4, to: 0, label: "Realtime/push alert", kind: "response" },
        ],
      },
      apis: [
        "OTP/password authentication and JWT token refresh/versioning.",
        "Beneficiary, volunteer, event, assignment, and notification APIs.",
        "Sewa Mitra assistant endpoints backed by DeepInfra RAG.",
      ],
      auth: [
        "OTP-based authentication with JWT access control.",
        "JWT token versioning for server-side invalidation.",
        "RBAC for beneficiary, volunteer, admin, and super-admin roles.",
      ],
      data: [
        "Users, beneficiaries, volunteers, events, assignments, notifications, and assistant conversations.",
        "PostgreSQL stores civic operational data; Redis supports cache/channel state.",
        "Knowledge-base content supports RAG-assisted responses.",
      ],
      async: [
        "Django Channels handles realtime updates.",
        "Firebase FCM delivers mobile push notifications.",
        "AI-assisted matching runs as part of event/volunteer workflows.",
      ],
      challenges: [
        {
          title: "Scale and participation",
          problem: "The platform supports thousands of active volunteers and beneficiaries.",
          solution: "Monolithic Django architecture, PostgreSQL, Redis, and efficient API workflows.",
        },
        {
          title: "Secure access",
          problem: "Civic data and event actions require strong role boundaries.",
          solution: "OTP auth, JWT token versioning, and RBAC across user types.",
        },
        {
          title: "Realtime coordination",
          problem: "Users need timely event updates across web and mobile.",
          solution: "Django Channels for live updates and Firebase FCM for push alerts.",
        },
        {
          title: "Context-aware assistance",
          problem: "Generic chatbot answers are not enough for civic workflows.",
          solution: "DeepInfra RAG with a custom knowledge base and session history.",
        },
      ],
      contribution: [
        "Secure REST APIs, OTP/JWT auth, token versioning, and RBAC.",
        "Event, volunteer, beneficiary, assignment, and notification workflows.",
        "Django Channels and Firebase FCM realtime delivery.",
        "DeepInfra RAG assistant and AI-assisted matching/ranking.",
      ],
      database: {
        title: "Core data domains",
        note: "Civic operations depend on role-safe user data, event state, assignments, and notification history.",
        entities: [
          { name: "User", fields: ["role", "auth method", "token version"], relations: ["has many Sessions", "linked to Volunteer/Beneficiary"] },
          { name: "Volunteer", fields: ["skills", "level", "participation"], relations: ["assigned to Events"] },
          { name: "Beneficiary", fields: ["needs", "location", "status"], relations: ["linked to Events"] },
          { name: "Event", fields: ["date", "location", "capacity", "status"], relations: ["has many Assignments", "has many Notifications"] },
          { name: "Assignment", fields: ["volunteer", "event", "role", "status"], relations: ["belongs to Event and Volunteer"] },
          { name: "Notification", fields: ["channel", "payload", "status"], relations: ["belongs to User/Event"] },
        ],
      },
    },
  },
  {
    id: "rag-chatbot",
    index: "10",
    title: "AI-Powered Chatbot & RAG Platform",
    cardDescription:
      "A private AI assistant where users can chat, upload knowledge, search past conversations, and get answers grounded in their own documents.",
    role: "Full-Stack AI Engineer",
    cardImpact:
      "Context-aware responses with semantic search up to 40% faster.",
    links: [
      { label: "GitHub", href: "https://github.com/python-coder-nikhil/Production-ready-AI-chatbot" },
    ],
    hiring: {
      headline: "A private AI assistant that answers from the user's own knowledge.",
      summary:
        "A full-stack chatbot platform where users can chat, manage conversation history, upload knowledge, search past messages, and receive context-aware answers.",
      problem:
        "Generic AI assistants do not know a user's private documents or past conversations, so answers can be shallow or unsafe for business use.",
      why:
        "Users need an assistant that can retrieve relevant context, remember sessions, and keep each person's data isolated.",
      role:
        "Built the full-stack platform, including React frontend, Django APIs, authentication, semantic search, conversation management, and model integration.",
      contributions: [
        "React frontend for chat, conversations, search, and account flows.",
        "Django/DRF backend APIs for auth, conversations, messages, and search.",
        "JWT and Google OAuth authentication.",
        "Sentence-transformer embeddings with pgvector semantic search.",
        "Conversation history, user memory, and tenant-safe data isolation.",
      ],
      howItWorks: [
        "A user signs in with email/password, JWT, or Google OAuth.",
        "They create conversations, upload knowledge, or ask questions.",
        "The system retrieves relevant context using semantic search.",
        "The model generates an answer using memory and recent history.",
        "Conversations, embeddings, and memory are stored for future retrieval.",
      ],
      value:
        "Users get more accurate, personalized assistance while keeping knowledge bases and conversation data private.",
      achievements: [
        "Semantic search with pgvector for context-aware retrieval.",
        "Up to 40% faster query response times through vector search.",
        "Multi-user platform with isolated conversations and knowledge data.",
      ],
    },
    team: {
      summary:
        "Production-style full-stack AI app: React/Vite frontend, Django 5.2/DRF backend, PostgreSQL with pgvector, SimpleJWT/Google OAuth, sentence-transformer embeddings, and Hugging Face inference.",
      stack: [
        { name: "React 19 / Vite", why: "Frontend chat and account experience." },
        { name: "Django 5.2 / DRF", why: "Backend APIs, auth, and business logic." },
        { name: "PostgreSQL + pgvector", why: "Transactional data and vector similarity search." },
        { name: "SimpleJWT", why: "Token authentication and refresh." },
        { name: "Google OAuth", why: "External login option." },
        { name: "Sentence Transformers", why: "all-MiniLM-L6-v2 embeddings." },
        { name: "Hugging Face Inference", why: "Model response generation in inspected code." },
      ],
      architecture: {
        title: "RAG request path",
        columns: [
          {
            title: "Client",
            nodes: [
              { id: "react", label: "React frontend", kind: "user" },
              { id: "oauth", label: "Google OAuth", kind: "external" },
            ],
          },
          {
            title: "API Layer",
            nodes: [
              { id: "drf", label: "DRF endpoints", kind: "api" },
              { id: "jwt", label: "SimpleJWT", kind: "api" },
              { id: "search", label: "Search service", kind: "api" },
            ],
          },
          {
            title: "Data & Retrieval",
            nodes: [
              { id: "pg", label: "PostgreSQL", kind: "data" },
              { id: "vector", label: "pgvector embeddings", kind: "data" },
              { id: "memory", label: "User memory", kind: "data" },
            ],
          },
          {
            title: "Model Layer",
            nodes: [
              { id: "embed", label: "Sentence transformer", kind: "ai" },
              { id: "hf", label: "Hugging Face", kind: "ai" },
            ],
          },
        ],
        edges: [
          { from: "react", to: "drf", label: "chat/search requests" },
          { from: "oauth", to: "drf", label: "external auth" },
          { from: "drf", to: "jwt", label: "validate token" },
          { from: "drf", to: "search", label: "semantic query" },
          { from: "search", to: "embed", label: "embed query" },
          { from: "embed", to: "vector", label: "similarity search" },
          { from: "vector", to: "pg", label: "messages/conversations" },
          { from: "pg", to: "memory", label: "load user memory" },
          { from: "drf", to: "hf", label: "generate response" },
          { from: "hf", to: "react", label: "assistant reply" },
        ],
      },
      modules: [
        { name: "Authentication", responsibility: "Email/password login, JWT token obtain/refresh, and Google OAuth." },
        { name: "Conversation APIs", responsibility: "Create, rename, delete, and list user-scoped conversations." },
        { name: "Message APIs", responsibility: "Store user/assistant messages with embeddings and conversation context." },
        { name: "Semantic search", responsibility: "Combine keyword matching with pgvector cosine similarity." },
        { name: "Memory extraction", responsibility: "Capture simple user facts such as name into UserMemory." },
        { name: "Model integration", responsibility: "Build prompts from memory/history and call the configured Hugging Face model." },
      ],
      workflowTitle: "Ask-to-answer flow",
      workflow: [
        { title: "Authenticate", detail: "User obtains JWT through login, token, refresh, or Google OAuth." },
        { title: "Create context", detail: "User starts a conversation or selects an existing chat." },
        { title: "Send message", detail: "User input is stored and embedded for retrieval." },
        { title: "Retrieve context", detail: "System loads recent history, user memory, and semantic matches." },
        { title: "Generate answer", detail: "Model returns a response using the assembled prompt." },
        { title: "Persist result", detail: "Assistant message and embeddings are saved for future search/history." },
      ],
      sequenceTitle: "Semantic chat request",
      sequence: {
        actors: ["React", "DRF API", "PostgreSQL/pgvector", "Embedding Model", "LLM"],
        messages: [
          { from: 0, to: 1, label: "POST ai-response", kind: "request" },
          { from: 1, to: 2, label: "Load conversation/history", kind: "request" },
          { from: 1, to: 3, label: "Embed user input", kind: "request" },
          { from: 3, to: 2, label: "Cosine similarity search", kind: "event" },
          { from: 1, to: 4, label: "Prompt with memory/history", kind: "request" },
          { from: 4, to: 1, label: "Assistant response", kind: "response" },
          { from: 1, to: 2, label: "Store assistant message", kind: "event" },
        ],
      },
      apis: [
        "JWT token authentication, refresh, and Google OAuth endpoints.",
        "Conversation management: list, create, rename, and delete.",
        "Message endpoints for chat history and new turns.",
        "AI-response generation backed by conversation memory and semantic retrieval.",
        "Keyword and semantic search across user messages.",
      ],
      auth: [
        "SimpleJWT access/refresh token flow.",
        "Custom login endpoint and Google OAuth support in frontend.",
        "DRF IsAuthenticated permissions on user data endpoints.",
        "User-scoped queries isolate conversations, messages, and memory.",
      ],
      data: [
        "CustomUser stores UUID, phone, token credits, and user token fields.",
        "Conversation uses UUID primary keys, title, soft-delete flag, and timestamps.",
        "Message stores role, text, 384-dimensional pgvector embedding, and conversation index.",
        "UserMemory stores per-user key/value facts with unique user+key constraints.",
        "TokenHistory records credit-token changes for billing-style accounting.",
      ],
      async: [
        "The inspected backend performs embedding and model calls inside request handlers.",
        "Bounded history (MAX_HISTORY = 3 exchanges) limits prompt size.",
        "Moving embedding/model calls to workers would be a natural scale optimization.",
      ],
      challenges: [
        {
          title: "Semantic relevance",
          problem: "Keyword search misses paraphrased user intent.",
          solution: "Sentence-transformer embeddings with pgvector cosine similarity complement keyword search.",
        },
        {
          title: "Tenant isolation",
          problem: "Users must never access each other's chats, memory, or knowledge.",
          solution: "All queries are scoped by request.user and conversation ownership is enforced.",
        },
        {
          title: "Context quality",
          problem: "Large histories increase latency and dilute relevant context.",
          solution: "Recent-history window, user memory extraction, and semantic retrieval shape the prompt.",
        },
        {
          title: "Model latency",
          problem: "External inference calls can be slow or unavailable.",
          solution: "Timeouts and explicit error responses for model availability.",
        },
      ],
      contribution: [
        "End-to-end React and Django/DRF implementation in the public repository.",
        "JWT/Google OAuth authentication and user-scoped data access.",
        "pgvector semantic search, embeddings, conversation memory, and model integration.",
      ],
      database: {
        title: "Verified schema from repository",
        note: "Models inspected from the public Production-ready-AI-chatbot repository.",
        entities: [
          { name: "CustomUser", fields: ["uuid", "phone_number", "token_credits", "user_token"], relations: ["has many Conversations", "has many UserMemory", "has many TokenHistory"] },
          { name: "TokenHistory", fields: ["credit_token", "recharge_id", "created_at"], relations: ["belongs to CustomUser"] },
          { name: "Conversation", fields: ["uuid", "title", "is_deleted", "created_at"], relations: ["belongs to CustomUser", "has many Messages"] },
          { name: "Message", fields: ["uuid", "role", "text", "embedding[384]", "created_at"], relations: ["belongs to Conversation", "indexed by conversation+created_at"] },
          { name: "UserMemory", fields: ["key", "value", "created_at", "updated_at"], relations: ["belongs to CustomUser", "unique user+key"] },
        ],
      },
    },
  },
  {
    id: "video-automation",
    index: "11",
    title: "AI-Powered Video Automation Platform",
    cardDescription:
      "An automation pipeline that finds vehicle listings, creates marketing content and voiceovers, and publishes videos without manual editing.",
    role: "Automation Pipeline Engineer",
    cardImpact:
      "Reduced manual content production effort by approximately 70%.",
    hiring: {
      headline: "Turn vehicle listings into marketing videos automatically.",
      summary:
        "A pipeline that collects vehicle listings from many websites, processes images and details, generates AI content and voiceovers, and publishes videos automatically.",
      problem:
        "Producing marketing videos for hundreds of vehicle listings manually is slow, repetitive, and hard to keep consistent.",
      why:
        "Automation can increase content volume, reduce production time, and keep listings fresh across many sources.",
      role:
        "Built the scraping, media processing, content generation, rendering, and publishing automation.",
      contributions: [
        "Site-specific scraping for 150+ client-provided websites.",
        "Parallel processing that tolerates individual site failures.",
        "Media normalization, AI titles/descriptions, and marketing content.",
        "English voiceover generation and video rendering.",
        "YouTube publishing automation on AWS infrastructure.",
      ],
      howItWorks: [
        "The system schedules scraping runs across configured websites.",
        "Listing details and images are extracted and stored.",
        "Media is processed and AI-generated content is created.",
        "Voiceovers and video assets are assembled into finished videos.",
        "Completed videos are published and status is tracked.",
      ],
      value:
        "Businesses can produce far more vehicle marketing content with less manual effort while maintaining consistent quality across many sources.",
      achievements: [
        "150+ client websites automated in the pipeline.",
        "Approximately 70% reduction in manual content production effort.",
        "End-to-end flow from scraping to YouTube publishing.",
      ],
    },
    team: {
      summary:
        "Automated media pipeline using FastAPI orchestration, Playwright/BeautifulSoup scrapers, PostgreSQL state, AI content generation, voiceover/render jobs, AWS EC2 compute, S3 media storage, and YouTube API publishing.",
      stack: [
        { name: "FastAPI", why: "Orchestration and job APIs." },
        { name: "Python", why: "Pipeline and automation language." },
        { name: "Playwright", why: "Browser automation for dynamic sites." },
        { name: "BeautifulSoup", why: "HTML parsing for listing extraction." },
        { name: "AI models", why: "Titles, descriptions, and marketing content." },
        { name: "PostgreSQL", why: "Listings, jobs, and publish state." },
        { name: "AWS EC2", why: "Compute for scraping/render workloads." },
        { name: "AWS S3", why: "Media and video asset storage." },
        { name: "YouTube API", why: "Publishing automation." },
      ],
      architecture: {
        title: "Listing-to-video pipeline",
        columns: [
          {
            title: "Sources",
            nodes: [
              { id: "sites", label: "150+ websites", kind: "external" },
              { id: "scheduler", label: "Scheduler/orchestrator", kind: "api" },
            ],
          },
          {
            title: "Ingestion",
            nodes: [
              { id: "scrape", label: "Playwright/BS4 scrapers", kind: "worker" },
              { id: "drivers", label: "Site-specific drivers", kind: "worker" },
              { id: "db", label: "PostgreSQL listings", kind: "data" },
            ],
          },
          {
            title: "Content Generation",
            nodes: [
              { id: "media", label: "Media processor", kind: "worker" },
              { id: "ai", label: "AI content/voice", kind: "ai" },
              { id: "render", label: "Video renderer", kind: "worker" },
            ],
          },
          {
            title: "Publishing",
            nodes: [
              { id: "s3", label: "AWS S3", kind: "data" },
              { id: "youtube", label: "YouTube API", kind: "external" },
              { id: "status", label: "Publish tracking", kind: "data" },
            ],
          },
        ],
        edges: [
          { from: "scheduler", to: "scrape", label: "run jobs" },
          { from: "sites", to: "scrape", label: "listing pages" },
          { from: "drivers", to: "scrape", label: "site rules" },
          { from: "scrape", to: "db", label: "store listings/media" },
          { from: "db", to: "media", label: "available vehicles" },
          { from: "media", to: "ai", label: "images/details" },
          { from: "ai", to: "render", label: "script/voice/assets" },
          { from: "render", to: "s3", label: "store video" },
          { from: "s3", to: "youtube", label: "publish video" },
          { from: "youtube", to: "status", label: "confirm publish" },
        ],
      },
      modules: [
        { name: "Scheduler/orchestrator", responsibility: "Coordinate scraping, processing, rendering, and publishing jobs." },
        { name: "Site scrapers", responsibility: "Extract vehicle details and images across heterogeneous websites." },
        { name: "Media processing", responsibility: "Download, normalize, and prepare images/video assets." },
        { name: "Content generation", responsibility: "Create titles, descriptions, marketing copy, and voiceovers." },
        { name: "Renderer", responsibility: "Assemble images, copy, voice, and branding into videos." },
        { name: "Publisher", responsibility: "Upload videos to YouTube and track publication state." },
      ],
      workflowTitle: "Vehicle content pipeline",
      workflow: [
        { title: "Schedule run", detail: "Orchestrator selects sites and vehicles for processing." },
        { title: "Scrape listing", detail: "Site-specific drivers extract details, images, and availability." },
        { title: "Process media", detail: "Images are downloaded, normalized, and prepared for rendering." },
        { title: "Generate content", detail: "AI creates titles, descriptions, scripts, and voiceovers." },
        { title: "Render video", detail: "Assets are assembled into a finished video." },
        { title: "Publish and track", detail: "Video is uploaded to YouTube and status is recorded." },
      ],
      sequenceTitle: "Listing to published video",
      sequence: {
        actors: ["Scheduler", "Scraper", "PostgreSQL", "Generator", "YouTube"],
        messages: [
          { from: 0, to: 1, label: "Start scrape job", kind: "request" },
          { from: 1, to: 2, label: "Store listing/media", kind: "event" },
          { from: 2, to: 3, label: "Queue content job", kind: "event" },
          { from: 3, to: 4, label: "Upload rendered video", kind: "request" },
          { from: 4, to: 2, label: "Confirm publish", kind: "response" },
        ],
      },
      apis: [
        "Orchestration endpoints for scrape, render, and publish jobs.",
        "Listing and media status endpoints for operations.",
        "YouTube publishing integration with retry/status tracking.",
      ],
      auth: [
        "Service-to-service authentication for internal jobs.",
        "Scoped credentials for YouTube and AWS integrations.",
      ],
      data: [
        "Vehicle listings, media assets, generated content, render jobs, videos, and publish records.",
        "PostgreSQL stores pipeline state; S3 stores media outputs.",
      ],
      async: [
        "Parallel scraping and processing across many sites.",
        "Fault-tolerant jobs continue when individual sites or vehicles fail.",
        "AWS EC2 handles compute-heavy scraping/render workloads.",
      ],
      challenges: [
        {
          title: "Heterogeneous websites",
          problem: "Each client site has different markup, navigation, and media structure.",
          solution: "Site-specific drivers plus Playwright/BeautifulSoup extraction workflows.",
        },
        {
          title: "Partial failures",
          problem: "One broken site or vehicle should not stop the entire pipeline.",
          solution: "Fault-tolerant parallel jobs with per-item retries and status tracking.",
        },
        {
          title: "Media workload",
          problem: "Downloading, processing, rendering, and uploading video is resource-intensive.",
          solution: "AWS EC2 compute, S3 storage, and asynchronous job boundaries.",
        },
      ],
      contribution: [
        "End-to-end scraping and processing pipeline.",
        "AI content, voiceover, media, and render workflows.",
        "YouTube publishing automation and AWS deployment.",
      ],
      database: {
        title: "Core data domains",
        note: "Pipeline reliability depends on tracking listings, media, jobs, and publish outcomes.",
        entities: [
          { name: "Listing", fields: ["source site", "vehicle details", "availability"], relations: ["has many MediaAssets", "produces RenderJobs"] },
          { name: "MediaAsset", fields: ["image/video", "processed path", "status"], relations: ["belongs to Listing"] },
          { name: "GeneratedContent", fields: ["title", "description", "script", "voiceover"], relations: ["belongs to Listing"] },
          { name: "RenderJob", fields: ["status", "progress", "output"], relations: ["belongs to Listing", "produces Video"] },
          { name: "PublishRecord", fields: ["platform", "url", "status"], relations: ["belongs to Video"] },
        ],
      },
    },
  },
  {
    id: "marketplace-automation",
    index: "12",
    title: "Multi-Browser Marketplace Posting Automation",
    cardDescription:
      "Browser extensions I built for Chrome, Firefox, and Edge — sellers manage inventory in a React dashboard, and the extensions authenticate against a Node.js API and handle all marketplace posting automatically.",
    role: "Full-Stack Extension & API Engineer",
    cardImpact:
      "End-to-end system: React inventory dashboard, Node.js API, and three browser extensions handling posting across categories, countries, and localized marketplace interfaces.",
    links: [
      { label: "Live Site", href: "https://zenlitepro.com" },
    ],
    hiring: {
      headline: "Built the full system: React inventory dashboard, Node.js API, and browser extensions for Chrome, Firefox, and Edge that automate marketplace posting.",
      summary:
        "I built a React web app where sellers manage their inventory, a Node.js API that serves listing data and handles authentication, and browser extensions for Chrome, Firefox, and Edge that authenticate against that API, fetch listings, and post them to marketplace platforms automatically.",
      problem:
        "Sellers managing inventory across online marketplaces have to fill the same forms repeatedly across different browsers, categories, and countries. Manual posting is slow, inconsistent, and hard to scale.",
      why:
        "The system needed a web UI for inventory management, an API that the extensions could authenticate against and fetch data from, and extensions that could actually drive the marketplace UI — all three pieces had to work together reliably.",
      role:
        "Built the React inventory dashboard, the Node.js REST API, and the Chrome, Firefox, and Edge extension clients end to end.",
      contributions: [
        "React.js web app for inventory management — sellers create, edit, and organise listings before posting.",
        "Node.js REST API for authentication, listing data, posting status, and category workflow configuration.",
        "Chrome (MV3), Firefox (WebExtensions), and Edge extension clients — all authenticating against and fetching from the same Node.js API.",
        "IndexedDB usage inside the extension for local listing state, offline resilience, and job queue management.",
        "Category-specific form-filling workflows for vehicles, furniture, properties, and other listing types.",
        "Centralized publish, update, unpublish, and delete operations with per-listing status visible in the React dashboard.",
        "Safe posting intervals and rate controls inside the extension to prevent duplicate posts and account risk.",
      ],
      howItWorks: [
        "A seller logs into the React web app and creates or imports their inventory listings.",
        "The Node.js API stores listing data and exposes it to authenticated extension clients.",
        "The seller installs the browser extension in Chrome, Firefox, or Edge.",
        "The extension authenticates against the Node.js API and fetches the inventory ready for posting.",
        "The extension fills marketplace forms using category-specific workflows and submits listings.",
        "Post status is sent back to the API and reflected in the React dashboard.",
      ],
      value:
        "Sellers manage inventory once in the web app and let the extension handle the repetitive posting work across any supported browser, category, and country.",
      achievements: [
        "Full-stack system: React dashboard, Node.js API, and three browser extensions from one build.",
        "IndexedDB in the extension keeps job state available offline and survives service worker restarts.",
        "Category and country-specific posting workflows handle localized marketplace interfaces.",
      ],
    },
    team: {
      summary:
        "Full-stack browser automation system: React.js inventory dashboard, Node.js REST API for auth and listing data, Chrome (MV3) + Firefox (WebExtensions) + Edge extension clients, IndexedDB for local extension state, and category-specific form-filling workflows per marketplace.",
      stack: [
        { name: "JavaScript", why: "Primary language across the React app, Node.js API, and all three browser extension clients." },
        { name: "React.js", why: "Inventory management dashboard — sellers create, edit, categorise, and queue listings for posting." },
        { name: "Node.js", why: "REST API backend: authentication, listing data, category workflows, posting status, and extension configuration." },
        { name: "Chrome Extensions (MV3)", why: "Manifest V3 service worker + content scripts for Chrome and Edge. Authenticates against the Node API, fetches listings from IndexedDB, and drives the marketplace UI." },
        { name: "Firefox WebExtensions", why: "WebExtensions-compatible extension for Firefox using the same API surface and IndexedDB schema." },
        { name: "Microsoft Edge Extensions", why: "MV3-based Edge extension sharing the Chrome codebase with Edge-specific store packaging." },
        { name: "IndexedDB", why: "Client-side storage inside the extension for listing state, job queue, auth tokens, and offline resilience — avoids repeated API calls during active posting." },
        { name: "REST APIs", why: "Extension calls the Node.js API to authenticate, fetch inventory, receive category workflows, and post status updates back." },
      ],
      architecture: {
        title: "React dashboard → Node API → extension → marketplace",
        columns: [
          {
            title: "Extension Clients",
            nodes: [
              { id: "chrome", label: "Chrome extension", kind: "user" },
              { id: "firefox", label: "Firefox extension", kind: "user" },
              { id: "edge", label: "Edge extension", kind: "user" },
            ],
          },
          {
            title: "Node.js API",
            nodes: [
              { id: "auth", label: "Auth endpoint", kind: "api" },
              { id: "api", label: "Listings / workflows", kind: "api" },
              { id: "status", label: "Status receiver", kind: "api" },
            ],
          },
          {
            title: "Extension Runtime",
            nodes: [
              { id: "idb", label: "IndexedDB store", kind: "data" },
              { id: "worker", label: "Service worker", kind: "worker" },
              { id: "content", label: "Content script", kind: "worker" },
            ],
          },
          {
            title: "Frontend & Marketplace",
            nodes: [
              { id: "react", label: "React dashboard", kind: "user" },
              { id: "market", label: "Marketplace UI", kind: "external" },
            ],
          },
        ],
        edges: [
          { from: "chrome",   to: "auth",    label: "authenticate" },
          { from: "firefox",  to: "auth",    label: "authenticate" },
          { from: "edge",     to: "auth",    label: "authenticate" },
          { from: "auth",     to: "api",     label: "issue token" },
          { from: "api",      to: "idb",     label: "cache listings" },
          { from: "idb",      to: "worker",  label: "load job queue" },
          { from: "worker",   to: "content", label: "trigger post" },
          { from: "content",  to: "market",  label: "fill & submit" },
          { from: "market",   to: "content", label: "post result" },
          { from: "content",  to: "status",  label: "report outcome" },
          { from: "status",   to: "react",   label: "update dashboard" },
          { from: "react",    to: "api",     label: "manage inventory" },
        ],
      },
      modules: [
        { name: "React inventory dashboard", responsibility: "Web UI where sellers create, edit, categorise, and queue listings. Displays posting status per listing in real time." },
        { name: "Node.js REST API", responsibility: "Handles authentication, serves listing data and category workflow config to extensions, and receives posting status updates." },
        { name: "Chrome / Edge extension (MV3)", responsibility: "MV3 service worker manages the job queue from IndexedDB. Content script injects into the marketplace page, reads the job, fills the form, and reports the result." },
        { name: "Firefox extension (WebExtensions)", responsibility: "Same logic as the Chrome extension, adapted for Firefox's background page lifecycle and WebExtensions permission model." },
        { name: "IndexedDB store", responsibility: "Local storage inside the extension. Caches listing data, auth token, job queue, and posting state so the extension works without a live API call during each post." },
        { name: "Category workflows", responsibility: "Per-category field mapping and selector definitions fetched from the API. Defines how each listing type maps to a marketplace form." },
      ],
      workflowTitle: "From inventory to posted listing",
      workflow: [
        { title: "Create inventory", detail: "Seller logs into the React dashboard and creates or imports listings with all required fields and images." },
        { title: "Install extension", detail: "Seller installs the extension in Chrome, Firefox, or Edge." },
        { title: "Authenticate", detail: "Extension calls the Node.js auth endpoint. Token and listing data are stored in IndexedDB." },
        { title: "Fetch listings", detail: "Extension pulls inventory and category workflow config from the API into IndexedDB." },
        { title: "Post listing", detail: "Service worker picks the next job from IndexedDB. Content script fills and submits the marketplace form using the category workflow." },
        { title: "Report status", detail: "Content script sends the post outcome back to the Node.js API. Dashboard reflects the updated status." },
        { title: "Handle retries", detail: "Failed jobs stay in IndexedDB with their error state. Extension retries with safe intervals to avoid rate limits." },
      ],
      sequenceTitle: "Extension authentication and posting flow",
      sequence: {
        actors: ["Extension", "Node.js API", "IndexedDB", "Content Script", "Marketplace"],
        messages: [
          { from: 0, to: 1, label: "Authenticate", kind: "request" },
          { from: 1, to: 0, label: "Return token + listings", kind: "response" },
          { from: 0, to: 2, label: "Cache listings & jobs", kind: "event" },
          { from: 2, to: 3, label: "Load next job", kind: "event" },
          { from: 3, to: 4, label: "Fill & submit form", kind: "request" },
          { from: 4, to: 3, label: "Post result", kind: "response" },
          { from: 3, to: 1, label: "Report post status", kind: "event" },
        ],
      },
      apis: [
        "Auth endpoint: extension POSTs credentials, receives a scoped token.",
        "Listings endpoint: extension GETs inventory and category workflow config using the token.",
        "Status endpoint: extension POSTs posting outcome per listing so the React dashboard stays in sync.",
        "React dashboard calls the same Node.js API for inventory CRUD and status display.",
      ],
      auth: [
        "Extension authenticates against the Node.js API and stores the token in IndexedDB.",
        "Every API call from the extension includes the token in the Authorization header.",
        "Tokens are scoped per seller account — one extension install cannot access another seller's inventory.",
      ],
      data: [
        "IndexedDB (inside extension): auth token, listing drafts, category workflow config, job queue, and per-listing post status.",
        "Node.js API (server-side): authoritative listing data, category workflow definitions, posting history, and account state.",
        "React dashboard reads and writes through the Node.js API — it is the source of truth for inventory.",
        "IndexedDB is a local cache and job queue — it syncs from the API on login and after each post.",
      ],
      async: [
        "MV3 service worker manages the posting job queue from IndexedDB independently of the popup UI.",
        "Content script runs in the context of the marketplace page — the service worker triggers it per job.",
        "Safe posting intervals between jobs are tracked in IndexedDB to prevent rate limit triggers.",
        "Failed jobs update their IndexedDB record with the error and are retried on the next extension cycle.",
      ],
      challenges: [
        {
          title: "MV3 service worker termination and IndexedDB",
          problem: "Chrome and Edge MV3 service workers terminate after a short idle period. Any job state held in memory is lost — the posting loop needs to survive restarts.",
          solution: "All job state lives in IndexedDB, not memory. When the service worker restarts, it reads the queue from IndexedDB and resumes from the last unfinished job.",
        },
        {
          title: "Firefox vs Chrome API differences",
          problem: "Firefox's WebExtensions API differs from Chrome's MV3 in background lifecycle, storage events, and promise vs callback patterns — a single codebase breaks silently on one browser.",
          solution: "Thin browser-detect shim wraps the diverging APIs. The core extension logic is shared; browser-specific behaviour is isolated to the shim and build targets.",
        },
        {
          title: "Keeping IndexedDB in sync with the API",
          problem: "If the seller updates inventory in the React dashboard while the extension is mid-session, the extension might post with stale data.",
          solution: "Extension re-fetches listings from the API on each new session start and after completing a batch, so IndexedDB stays a fresh local copy rather than a permanent store.",
        },
        {
          title: "Marketplace form variation across categories and countries",
          problem: "Each marketplace category and country uses different form fields, selectors, and validation rules — hardcoded mappings break frequently.",
          solution: "Category workflow definitions are stored in the Node.js API and fetched by the extension on login. Updating a selector in the API takes effect immediately without a new extension release.",
        },
        {
          title: "Safe posting intervals",
          problem: "Posting too quickly triggers marketplace rate limits or account flags, but the interval logic must survive service worker restarts.",
          solution: "Last-post timestamps are stored in IndexedDB. The service worker reads these before dispatching the next job and waits if the minimum interval has not elapsed.",
        },
      ],
      contribution: [
        "Built the React.js inventory management dashboard end to end.",
        "Built the Node.js REST API: auth, listing data, category workflow config, and status ingestion.",
        "Built the Chrome (MV3), Firefox (WebExtensions), and Edge extension clients sharing one API surface.",
        "Designed the IndexedDB schema inside the extension for token storage, job queue, listing cache, and status tracking.",
        "Built category-specific form-filling workflows configurable from the API.",
        "Wrote the browser-compatibility shim normalising Chrome/Firefox/Edge API differences.",
        "Implemented safe posting intervals and retry logic using IndexedDB-persisted timestamps.",
      ],
      database: {
        title: "IndexedDB (extension) + Node.js API (server)",
        note: "No traditional server-side relational database. The extension uses IndexedDB as a local job store. The Node.js API holds authoritative listing and account data.",
        entities: [
          { name: "AuthToken (IndexedDB)", fields: ["token", "expiry", "seller id"], relations: ["used by all API calls from extension"] },
          { name: "ListingCache (IndexedDB)", fields: ["listing id", "category", "fields", "images", "sync timestamp"], relations: ["populated from Node.js API on login", "source for PostingJob"] },
          { name: "PostingJob (IndexedDB)", fields: ["listing id", "status", "attempts", "last attempt timestamp", "error"], relations: ["driven by service worker", "result reported to Node.js API"] },
          { name: "CategoryWorkflow (IndexedDB)", fields: ["marketplace", "category", "country", "field selectors", "version"], relations: ["fetched from Node.js API", "used by content script"] },
          { name: "Listing (Node.js API)", fields: ["id", "title", "category", "fields", "images", "post status"], relations: ["managed via React dashboard", "served to extension clients"] },
        ],
      },
    },
  },
];
