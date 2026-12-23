// Shared Firestore helper for course enrollment records.
// Students get into a course only when an administrator adds them; there is no self-enrollment.
// Security is enforced by Firestore rules, not by this client-side module.
export async function readCourseEnrollment({ db, firestore, uid, courseId }) {
  const ref = firestore.doc(db, "enrollments", `${uid}__${courseId}`);
  const snapshot = await firestore.getDoc(ref);
  return snapshot.exists() ? snapshot.data() : null;
}

/* Course assignments on the admin allowlist, allowedUsers/{email}.
   `courses` lists every course the student may open. Records made before 2026-12-23 hold one `course` instead,
   which still counts until the record is next saved. firestore.rules (isAssigned) reads both the same way. */
export function assignedCourses(record) {
  if (Array.isArray(record?.courses)) return record.courses;
  return record?.course ? [record.course] : [];
}

const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// One tick box per course. `courseInfo` is [[id, label], …].
export function coursePicker(courseInfo, selected, legend) {
  return `<fieldset data-course-picker style="border:0;padding:0;margin:8px 0 0;min-width:0;display:flex;flex-wrap:wrap;gap:6px 14px"><legend style="font-size:.8rem;padding:0;margin-bottom:4px">${escapeHtml(legend)}</legend>${courseInfo.map(([id, label]) => `<label style="font-size:.85rem;display:inline-flex;align-items:center;gap:6px;min-height:28px"><input type="checkbox" value="${escapeHtml(id)}"${selected.includes(id) ? " checked" : ""}> ${escapeHtml(label)}</label>`).join("")}</fieldset>`;
}

export function pickedCourses(picker) {
  return [...picker.querySelectorAll("input:checked")].map(box => box.value);
}
