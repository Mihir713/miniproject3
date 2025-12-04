
// Assignment Class
class Assignment {
  constructor(assignmentName) {
    this.assignmentName = assignmentName;
    this.status = 'released';
    let _grade = null;

    this.setGrade = function(grade) {
      _grade = grade;
      this.status = grade >= 50 ? 'pass' : 'fail';
    };

    this.getGrade = function() {
      return _grade;
    };
  }
}

// Student Class
class Student {
  constructor(fullName, email, observer) {
    this.fullName = fullName;
    this.email = email;
    this.assignmentStatuses = [];
    this.observer = observer;
  }

  setFullName(fullName) {
    this.fullName = fullName;
  }

  setEmail(email) {
    this.email = email;
  }

  updateAssignmentStatus(name, grade) {
    let assignment = this.assignmentStatuses.find(a => a.assignmentName === name);
    if (!assignment) {
      assignment = new Assignment(name);
      this.assignmentStatuses.push(assignment);
      assignment.status = 'released';
    }
    if (grade !== undefined) {
      assignment.setGrade(grade);
    }
  }

  getAssignmentStatus(name) {
    const assignment = this.assignmentStatuses.find(a => a.assignmentName === name);
    if (!assignment) {
      return 'Hasn't been assigned';
    }
    return assignment.status;
  }

  startWorking(name) {
    const assignment = this.assignmentStatuses.find(a => a.assignmentName === name);
    if (assignment) {
      assignment.status = 'working';
      this.observer.notify(this, name, 'working');
      setTimeout(() => this.submitAssignment(name), 500);
    }
  }

  submitAssignment(name) {
    const assignment = this.assignmentStatuses.find(a => a.assignmentName === name);
    if (assignment) {
      assignment.status = 'submitted';
      this.observer.notify(this, name, 'submitted');
      setTimeout(() => {
        const grade = Math.floor(Math.random() * 101); // Random grade between 0 and 100
        assignment.setGrade(grade);
        this.observer.notify(this, name, grade >= 50 ? 'passed' : 'failed');
      }, 500);
    }
  }

  getGrade() {
    const total = this.assignmentStatuses.reduce((acc, assignment) => {
      if (assignment.getGrade() !== null) {
        return acc + assignment.getGrade();
      }
      return acc;
    }, 0);
    const count = this.assignmentStatuses.filter(a => a.getGrade() !== null).length;
    return count > 0 ? total / count : 0;
  }
}

// Observer Class
class Observer {
  notify(student, assignmentName, status) {
    console.log(`Observer → ${student.fullName}, ${assignmentName} has ${status}.`);
  }
}

// ClassList to Manage Students
class ClassList {
  constructor(observer) {
    this.classList = [];
    this.observer = observer;
  }

  addStudent(student) {
    this.classList.push(student);
    console.log(`${student.fullName} has been added to the classlist.`);
  }

  removeStudent(student) {
    const index = this.classList.indexOf(student);
    if (index !== -1) {
      this.classList.splice(index, 1);
    }
  }

  findStudentByName(fullName) {
    return this.classList.find(student => student.fullName === fullName);
  }

  findOutstandingAssignments(assignmentName) {
    return this.classList.filter(student => {
      const assignment = student.assignmentStatuses.find(a => a.assignmentName === assignmentName);
      return !assignment || assignment.status !== 'submitted';
    }).map(student => student.fullName);
  }

  releaseAssignmentsParallel(assignmentNames) {
    return Promise.all(assignmentNames.map(name => {
      return new Promise(resolve => {
        this.classList.forEach(student => {
          student.updateAssignmentStatus(name);
          this.observer.notify(student, name, 'released');
        });
        resolve();
      });
    }));
  }

  sendReminder(assignmentName) {
    this.classList.forEach(student => {
      const assignment = student.assignmentStatuses.find(a => a.assignmentName === assignmentName);
      if (!assignment || assignment.status !== 'submitted') {
        student.updateAssignmentStatus(assignmentName, null);
        this.observer.notify(student, assignmentName, 'final reminder');
        student.submitAssignment(assignmentName);
      }
    });
  }
}

// === Example Usage ===
const observer = new Observer();
const classList = new ClassList(observer);

const s1 = new Student("Alice Smith", "alice@example.com", observer);
const s2 = new Student("Bob Jones", "bob@example.com", observer);

classList.addStudent(s1);
classList.addStudent(s2);

classList.releaseAssignmentsParallel(["A1", "A2"]).then(() => {
  s1.startWorking("A1");
  s2.startWorking("A2");

  setTimeout(() => classList.sendReminder("A1"), 200);
});
