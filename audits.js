// Generated from case-studies/results/0.5/*/results.json in the prune repository. Do not edit by hand.
window.AUDITS = [
 {
  "id": "game_builder",
  "name": "CrewAI game builder",
  "quality": 0.975,
  "costPer1000": 1.084,
  "tasks": 60,
  "runs": 180,
  "agents": [
   {
    "id": "senior_software_engineer",
    "name": "Senior engineer",
    "verdict": "safe_to_cut",
    "share": 0.2566,
    "q": [
     -0.0056,
     -0.0314,
     0.021
    ],
    "cost": -40.8,
    "tasks": 60,
    "runs": 120
   },
   {
    "id": "software_quality_control_engineer",
    "name": "QA engineer",
    "verdict": "insufficient",
    "share": 0.327,
    "q": [
     -0.0142,
     -0.0502,
     0.0171
    ],
    "cost": -38.1,
    "tasks": 60,
    "runs": 150
   },
   {
    "id": "chief_software_quality_control_engineer",
    "name": "Chief QA engineer",
    "verdict": "safe_to_cut",
    "share": 0.4164,
    "q": [
     -0.0014,
     -0.0369,
     0.0293
    ],
    "cost": -41.8,
    "tasks": 60,
    "runs": 120
   }
  ],
  "cut": {
   "ids": [
    "senior_software_engineer",
    "chief_software_quality_control_engineer"
   ],
   "verdict": "safe_to_cut",
   "q": [
    -0.0084,
    -0.0439,
    0.0228
   ],
   "cost": -74.7,
   "tasks": 60,
   "runs": 180
  }
 },
 {
  "id": "langgraph_supervisor",
  "name": "LangGraph supervisor",
  "quality": 0.55,
  "costPer1000": 0.199,
  "tasks": 60,
  "runs": 180,
  "agents": [
   {
    "id": "supervisor",
    "name": "Supervisor",
    "verdict": "not_removable",
    "share": 0.4307,
    "q": null,
    "cost": null,
    "tasks": 0,
    "runs": 0
   },
   {
    "id": "research_expert",
    "name": "Research expert",
    "verdict": "keep",
    "share": 0.5037,
    "q": [
     -0.75,
     -0.9375,
     -0.5625
    ],
    "cost": -40.6,
    "tasks": 16,
    "runs": 31
   },
   {
    "id": "math_expert",
    "name": "Math expert",
    "verdict": "improves",
    "share": 0.0656,
    "q": [
     0.2944,
     0.1778,
     0.4167
    ],
    "cost": 3.5,
    "tasks": 60,
    "runs": 180
   }
  ],
  "cut": {
   "ids": [
    "math_expert"
   ],
   "verdict": "improves",
   "q": [
    0.2944,
    0.1778,
    0.4167
   ],
   "cost": 3.5,
   "tasks": 60,
   "runs": 180
  }
 },
 {
  "id": "screenplay_writer",
  "name": "CrewAI screenplay writer",
  "quality": 0.951,
  "costPer1000": 0.598,
  "tasks": 60,
  "runs": 180,
  "agents": [
   {
    "id": "analyse",
    "name": "Analyst",
    "verdict": "keep",
    "share": 0.4258,
    "q": [
     -0.8667,
     -0.9333,
     -0.7633
    ],
    "cost": -75.3,
    "tasks": 15,
    "runs": 30
   },
   {
    "id": "scriptwriter",
    "name": "Scriptwriter",
    "verdict": "safe_to_cut",
    "share": 0.2691,
    "q": [
     -0.0092,
     -0.0444,
     0.0203
    ],
    "cost": -34.0,
    "tasks": 60,
    "runs": 180
   },
   {
    "id": "formatter",
    "name": "Formatter",
    "verdict": "keep",
    "share": 0.3051,
    "q": [
     -0.495,
     -0.5367,
     -0.4567
    ],
    "cost": -31.6,
    "tasks": 15,
    "runs": 30
   }
  ],
  "cut": {
   "ids": [
    "scriptwriter"
   ],
   "verdict": "safe_to_cut",
   "q": [
    -0.0092,
    -0.0444,
    0.0203
   ],
   "cost": -34.0,
   "tasks": 60,
   "runs": 180
  }
 },
 {
  "id": "langgraph_swarm",
  "name": "LangGraph swarm",
  "quality": 1.0,
  "costPer1000": 0.05,
  "tasks": 60,
  "runs": 120,
  "agents": [
   {
    "id": "Alice",
    "name": "Alice",
    "verdict": "not_removable",
    "share": 1.0,
    "q": null,
    "cost": null,
    "tasks": 0,
    "runs": 0
   },
   {
    "id": "Bob",
    "name": "Bob",
    "verdict": "never_ran",
    "share": 0.0,
    "q": null,
    "cost": null,
    "tasks": 0,
    "runs": 0
   }
  ],
  "cut": null
 }
];
