# Assignment Workflow Observer

> Event-driven assignment lifecycle engine implementing the Observer pattern. Orchestrates a state machine across a distributed roster — release, work, submit, grade — with decoupled notification channels.

![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript)
![Node](https://img.shields.io/badge/Node-%3E%3D14-339933?style=flat-square&logo=node.js)
![Pattern](https://img.shields.io/badge/pattern-Observer-FF6F00?style=flat-square)
![Async](https://img.shields.io/badge/async-Promises-009688?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-9742FF?style=flat-square)

---

## Overview

A self-contained workflow engine that manages the full assignment lifecycle across a class roster. Built on three primitives — `Student`, `Assignment`, `ClassList` — wired together through the Observer pattern for decoupled, real-time status propagation.

Designed for environments where assignment state transitions must be tracked, broadcast, and acted upon without tight coupling between the actors and the monitoring infrastructure.

## System Architecture

```
┌─────────────────────────────────────────────────┐
│                   Observer                       │
│          notify(student, assignment, event)      │
└────────────────────┬────────────────────────────┘
                     │  ┌────────────────────┐
                     │  │    ConsoleLogger   │
                     │  └────────────────────┘
                     │  (subscribes to all events)
┌────────────────────┴────────────────────────────┐
│                   ClassList                      │
│  ┌──────────────────────────────────────────┐   │
│  │  Student[]                               │   │
│  │  releaseAssignmentsParallel()            │   │
│  │  findOutstandingAssignments()            │   │
│  │  sendReminder()                          │   │
│  └──────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
         │                        │
    ┌────▼────┐            ┌──────▼──────┐
    │ Student │───has──▶  │ Assignment  │
    │         │           │             │
    │ start() │           │ status:     │
    │ submit()│           │  released   │
    │ grade() │           │  working    │
    └─────────┘           │  submitted  │
                          │  pass/fail  │
                          └─────────────┘
```

### State Machine

Each Assignment transitions through a deterministic lifecycle:

```
released ──▶ working ──▶ submitted ──▶ pass
                                      └──▶ fail
```

Transitions are triggered by `Student.startWorking()`, `Student.submitAssignment()`, and `Assignment.setGrade()`. Invalid transitions (e.g., grading an unsubmitted assignment) are blocked by the encapsulation boundary around `_grade`.

## Features

- **Parallel release pipeline** — `Promise.all()` broadcasts assignments across all students concurrently
- **Observer-based notification** — status changes propagate to any subscribed listener without modifying the emitter
- **Private grade encapsulation** — `_grade` is closure-scoped inside the `Assignment` constructor, exposed only through explicit getter/setter
- **Automated grading** — simulated scoring with a random distribution, classifying results as pass/fail
- **Outstanding assignment detection** — `findOutstandingAssignments()` identifies students who haven't reached `submitted` for a given deliverable
- **Reminder system** — `sendReminder()` force-triggers submission for any student still in a non-terminal state

## Usage

```bash
git clone https://github.com/Mihir713/assignment-workflow-observer.git
cd assignment-workflow-observer
node assignmentManager.js
```

### Output

```
Alice Smith has been added to the classlist.
Bob Jones has been added to the classlist.
Observer → Alice Smith, A1 has released.
Observer → Alice Smith, A2 has released.
Observer → Bob Jones, A1 has released.
Observer → Bob Jones, A2 has released.
Observer → Alice Smith, A1 has working.
Observer → Bob Jones, A2 has working.
Observer → Alice Smith, A1 has submitted.
Observer → Alice Smith, A1 has passed.
Observer → Bob Jones, A2 has submitted.
Observer → Bob Jones, A2 has passed.
Observer → Bob Jones, A1 has final reminder.
Observer → Bob Jones, A1 has submitted.
Observer → Bob Jones, A1 has passed.
```

## Implementation

### Core Classes

| Class | Responsibility |
|-------|---------------|
| `Assignment` | Encapsulates state machine + private grade. Exposes `setGrade()` (guarded) and `getGrade()` |
| `Student` | Actor that transitions assignments. Holds an array of `Assignment` references. |
| `ClassList` | Aggregate root. Manages roster, parallel releases, reminder dispatch, and outstanding-item queries. |
| `Observer` | Abstract notification interface. Can be subclassed for different channels (console, email, Slack, etc.). |

### Key Design Decisions

- **Encapsulation via closure** — `_grade` is not a property of the instance; it's a local variable in the `Assignment` constructor, accessible only through the privileged `setGrade()`/`getGrade()` methods. This prevents external tampering with grades.
- **Decoupled notifications** — `Observer` is passed at construction time, not hard-coded. Swapping observers (e.g., from console to HTTP webhook) requires zero changes to `Student` or `ClassList`.
- **Concurrent release** — `releaseAssignmentsParallel()` uses `Promise.all()` over the assignment list, enabling true parallel dispatch when I/O-bound observers are attached.

## Integration

To attach a custom observer:

```javascript
class SlackObserver extends Observer {
  notify(student, assignmentName, status) {
    postToSlack(`${student.fullName}: ${assignmentName} → ${status}`);
  }
}

const observer = new SlackObserver();
const classList = new ClassList(observer);
```

To add weighted grading:

```javascript
class WeightedAssignment extends Assignment {
  constructor(name, weight = 1.0) {
    super(name);
    this.weight = weight;
  }
  getWeightedGrade() {
    return (this.getGrade() || 0) * this.weight;
  }
}
```

## Tech Specs

| Property | Value |
|----------|-------|
| Files | 1 (`.js`) |
| Total LOC | ~167 |
| Dependencies | 0 |
| Runtime | Node.js ≥ 14 / Deno / Bun |
| Async model | Promises + `setTimeout` simulation |
| Pattern | Observer (push-based, 1:N) |
| State isolation | Closure-encapsulated private fields |

## License

MIT