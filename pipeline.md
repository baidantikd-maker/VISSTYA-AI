VISSTYA-AI-2.O/
│
├── client/                         ← FRONTEND
│   └── ...
│
├── server/                         ← APP/API INFRASTRUCTURE
│   │
│   ├── routers.ts                  ← tRPC API entry point
│   ├── verification.ts             ← BRIDGE to verification engine
│   ├── db.ts                       ← database
│   ├── storage.ts                  ← file/storage handling
│   │
│   └── _core/                      
│       ├── context.ts
│       ├── cookies.ts
│       ├── dataApi.ts
│       ├── env.ts
│       ├── gemini.ts
│       ├── heartbeat.ts
│       ├── imageGeneration.ts
│       ├── index.ts
│       ├── llm.ts
│       ├── map.ts
│       ├── notification.ts
│       ├── oauth.ts
│       ├── sdk.ts
│       ├── storageProxy.ts
│       ├── systemRouter.ts
│       ├── trpc.ts
│       ├── vite.ts
│       └── voiceTranscription.ts
│
├── services/                       ← YOUR FORENSIC ENGINE(from branch anupam-backend)
│   │
│   ├── index.ts                    ← service exports/entry
│   ├── verification.ts             ← MAIN ORCHESTRATOR
│   │
│   ├── metadata.ts                 ← E
│   ├── vision.ts                   ← V
│   ├── weather.ts                  ← W
│   ├── evidence.ts                 ← C
│   │
│   ├── trust.ts                    ← TRUST CALCULATION
│   ├── scoring.ts                  ← SCORING HELPERS
│   ├── summary.ts                  ← AI SUMMARY
│   │
│   ├── gemini.ts                   ← Gemini integration
│   ├── llm.ts                      ← LLM integration
│   ├── mediaBytes.ts               ← URL/upload → bytes
│   │
│   ├── types.ts                    ← SHARED TYPES
│   └── env.ts                      ← YOUR ENV CONFIG
│
├── shared/
│   ├── const.ts
│   ├── types.ts
│   └── _core/
│       └── errors.ts
│
├── package.json
├── tsconfig.json
└── ...