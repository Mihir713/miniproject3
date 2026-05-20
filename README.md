# 📝 Assignment Workflow Observer

> A student assignment management system implementing the **Observer design pattern** in JavaScript. Models the full lifecycle of course assignments — released → working → submitted → graded — with real-time notifications across a class roster.

![Language](https://img.shields.io/badge/language-JavaScript-F7DF1E?style=flat-square)
![Pattern](https://img.shields.io/badge/pattern-Observer-DD0031?style=flat-square)
![Async](https://img.shields.io/badge/async-Promises-009688?style=flat-square)

---

## 🔍 What It Does

This project simulates a real classroom workflow:

1. **Instructor releases assignments** to all students at once
2. **Students pick up assignments** and start working
3. **Students submit** their work (simulated with `setTimeout`)
4. **Assignments are auto-graded** with random scores
5. **An Observer logs every status change** in real-time
6. **Reminders** are sent to students who haven't submitted

## 🏗️ Architecture — Observer Pattern

```
┌──────────────┐       ┌───────────────┐       ┌──────────────┐
│   Student    │───────│   Observer    │───────│   ClassList  │
├──────────────┤       ├───────────────┤       ├──────────────┤
│ fullName     │       │ notify()      │       │ addStudent() │
│ email        │       └──────┬────────┘       │ release()    │
│ assignments[]│              │                 │ reminder()   │
├──────────────┤       ┌──────┴────────┐       └──────────────┘
│ startWork()  │       │  Console Log  │
│ submit()     │       └───────────────┘
│ getGrade()   │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Assignment  │
├──────────────┤
│ name         │
│ status       │ ← released / working / submitted / pass / fail
│ _grade (priv)│
├──────────────┤
│ setGrade()   │
│ getGrade()   │
└──────────────┘
```

## 🚀 Run It

```bash
git clone https://github.com/Mihir713/assignment-workflow-observer.git
cd assignment-workflow-observer
node assignmentManager.js
```

### Sample Output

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

## 🧠 Concepts Demonstrated

### Design Patterns
- **Observer Pattern** — `Observer` class decoupled from `Student`, subscribes to status changes across the entire `ClassList`
- **Encapsulation** — `_grade` is private via closure (setter/getter pattern in `Assignment`)

### Async JavaScript
- **`Promise.all()`** — releases multiple assignments in parallel
- **`setTimeout` chains** — simulates real-world timing: working → submitting → grading
- **Callback-driven notifications** — observer fires on every state transition

### OOP Design
- **Composition** — `Student` holds an array of `Assignment` objects
- **Abstraction** — `ClassList` manages all students; individual students don't know about each other
- **State machine** — each assignment transitions through a lifecycle:
  ```
  released → working → submitted → pass / fail
  ```

## 📁 Project Structure

```
assignment-workflow-observer/
└── assignmentManager.js    # All classes + example usage in one file
```

That's it. One file. Zero dependencies.

## 🧪 Extending

Try adding:
- **A `Teacher` class** that triggers releases and reviews grades
- **A `GradeBook` class** that persists scores
- **Multiple observers** (e.g., email notification, SMS, parent portal)
- **Strict state transitions** that prevent invalid changes (e.g., can't grade something not submitted)
- **Weighted grades** instead of simple averages

## 🎯 Use Case

This was built as a design patterns exercise but maps directly to real systems:
- **LMS platforms** (Canvas, Brightspace) — assignment lifecycle, grade notifications
- **CI/CD pipelines** — workflow state machines with webhook observers
- **Project management** — task assignment with status tracking

## 📄 License

MIT