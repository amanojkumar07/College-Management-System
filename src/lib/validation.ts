export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[\s\-+()]/g, '');
  return /^\d{10,13}$/.test(digits);
}

export function isValidTimeRange(startTime: string, endTime: string): boolean {
  if (!startTime || !endTime) return false;
  return startTime < endTime;
}

export function hasTimeOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && startB < endA;
}

export function calculateGrade(totalMarks: number): {
  grade: string;
  resultStatus: 'Pass' | 'Fail';
} {
  if (totalMarks >= 90) return { grade: 'A+', resultStatus: 'Pass' };
  if (totalMarks >= 80) return { grade: 'A', resultStatus: 'Pass' };
  if (totalMarks >= 70) return { grade: 'B+', resultStatus: 'Pass' };
  if (totalMarks >= 60) return { grade: 'B', resultStatus: 'Pass' };
  if (totalMarks >= 50) return { grade: 'C', resultStatus: 'Pass' };
  if (totalMarks >= 40) return { grade: 'D', resultStatus: 'Pass' };
  return { grade: 'F', resultStatus: 'Fail' };
}
