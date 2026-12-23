// Shared Firestore helper for course enrollment records.
// Students get into a course only when an administrator adds them; there is no self-enrollment.
// Security is enforced by Firestore rules, not by this client-side module.
export async function readCourseEnrollment({ db, firestore, uid, courseId }) {
  const ref = firestore.doc(db, "enrollments", `${uid}__${courseId}`);
  const snapshot = await firestore.getDoc(ref);
  return snapshot.exists() ? snapshot.data() : null;
}
