"use client";

import { forwardRef } from "react";
import { format } from "date-fns";
import { calculateAge } from "@/lib/utils";

interface StudentData {
    id?: string;
    firstName?: string;
    lastName?: string;
    studentCode?: string;
    email?: string;
    dob?: string;
    gender?: string;
    photoUrl?: string;
    address?: string;
    guardianName?: string;
    guardianPhone?: string;
    guardianRelation?: string;
    secondaryPhone?: string;
    createdAt?: string;
    enrolledAt?: string;
    school?: { name?: string; logoUrl?: string };
    class?: { name?: string; grade?: { name?: string } };
}

interface GradeRecord {
    score?: string | number;
    exam?: { title?: string; totalMarks?: number };
    subject?: { name?: string };
    createdAt?: string;
}

interface AttendanceData {
    total?: number;
    present?: number;
    late?: number;
    absent?: number;
    history?: { date: string; status: string }[];
}

interface StudentDossierPrintProps {
    student?: StudentData;
    grades?: GradeRecord[];
    assignments?: any[];
    attendance?: AttendanceData;
    remarks?: { content?: string; teacher?: { name?: string }; createdAt?: string }[];
}

function safeFormat(dateVal: any, fmt: string, fallback = "—"): string {
    if (!dateVal) return fallback;
    try {
        const d = new Date(dateVal);
        if (isNaN(d.getTime())) return fallback;
        return format(d, fmt);
    } catch {
        return fallback;
    }
}

export const StudentDossierPrint = forwardRef<HTMLDivElement, StudentDossierPrintProps>(
    ({ student = {}, grades = [], assignments = [], attendance, remarks = [] }, ref) => {
        const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim() || "Student Dossier";
        const att = attendance || { total: 0, present: 0, late: 0, absent: 0, history: [] };
        const attTotal = att.total || 0;
        const attPresent = att.present || 0;
        const attAbsent = att.absent || 0;
        const attLate = att.late || 0;
        const attHistory = Array.isArray(att.history) ? att.history : [];
        const attendancePct = attTotal > 0 ? Math.round((attPresent / attTotal) * 100) : 0;
        const schoolName = student.school?.name || "LUCY ACADEMY";
        const schoolLogo = student.school?.logoUrl;
        const now = new Date();

        const gradeList = Array.isArray(grades) ? grades : [];
        const assignList = Array.isArray(assignments) ? assignments : [];
        const remarkList = Array.isArray(remarks) ? remarks : [];

        const bySubject = gradeList.reduce((acc: Record<string, GradeRecord[]>, g: GradeRecord) => {
            const key = g.subject?.name || "General";
            if (!acc[key]) acc[key] = [];
            acc[key].push(g);
            return acc;
        }, {});

        const getGrade = (pct: number) => {
            if (pct >= 90) return { letter: "A+", color: "#16a34a" };
            if (pct >= 80) return { letter: "A", color: "#22c55e" };
            if (pct >= 70) return { letter: "B", color: "#3b82f6" };
            if (pct >= 60) return { letter: "C", color: "#ca8a04" };
            if (pct >= 50) return { letter: "D", color: "#ea580c" };
            return { letter: "F", color: "#dc2626" };
        };

        const overallPct = gradeList.length > 0
            ? Math.round(gradeList.reduce((acc: number, g: GradeRecord) => {
                const scoreNum = typeof g.score === 'number' ? g.score : parseFloat(String(g.score || 0)) || 0;
                const p = g.exam?.totalMarks ? (scoreNum / g.exam.totalMarks) * 100 : scoreNum;
                return acc + p;
            }, 0) / gradeList.length)
            : null;

        const overall = overallPct !== null ? getGrade(overallPct) : null;

        const TH: React.CSSProperties = {
            padding: "4px 8px",
            fontSize: "7pt",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "#666",
            textAlign: "left",
            background: "#f0f0f0",
            borderBottom: "1px solid #ddd",
            whiteSpace: "nowrap",
        };
        const TD: React.CSSProperties = {
            padding: "4px 8px",
            fontSize: "8pt",
            borderBottom: "1px solid #f0f0f0",
            verticalAlign: "middle",
        };

        return (
            <div ref={ref}>
                {/* A4 print CSS */}
                <style>{`
                    @page {
                        size: A4 portrait;
                        margin: 12mm 14mm;
                    }
                    @media print {
                        html, body {
                            width: 210mm;
                            margin: 0;
                            padding: 0;
                            -webkit-print-color-adjust: exact;
                            print-color-adjust: exact;
                        }
                        * {
                            box-sizing: border-box;
                        }
                        table { page-break-inside: auto; }
                        tr { page-break-inside: avoid; page-break-after: auto; }
                        thead { display: table-header-group; }
                        .no-break { page-break-inside: avoid; }
                    }
                `}</style>

                <div style={{ fontFamily: "'SF Pro Text', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", color: "#111", background: "#fff", width: "100%", fontSize: "9pt", lineHeight: 1.45 }}>

                    {/* ── HEADER ── */}
                    <div className="no-break" style={{ background: "#09090b", color: "#fff", padding: "8mm 10mm", display: "flex", alignItems: "center", gap: "6mm", marginBottom: "5mm" }}>
                        {/* School logo */}
                        <div style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 8, overflow: "hidden", background: "#1c1c1e", border: "1px solid #22c55e30", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            {schoolLogo
                                ? <img src={schoolLogo} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                                : <span style={{ color: "#22c55e", fontWeight: 900, fontSize: "18pt" }}>L</span>}
                        </div>

                        {/* Student photo */}
                        <div style={{ width: 52, height: 52, flexShrink: 0, borderRadius: 8, overflow: "hidden", background: "#27272a", border: "1px solid #3f3f46", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            {student.photoUrl
                                ? <img src={student.photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                : <span style={{ fontSize: "18pt", fontWeight: 900, color: "#3f3f46" }}>{student.firstName?.[0] || 'S'}{student.lastName?.[0] || 'T'}</span>}
                        </div>

                        {/* Name + meta */}
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: "15pt", fontWeight: 900, letterSpacing: "-0.02em", textTransform: "uppercase", lineHeight: 1 }}>
                                {student.firstName || "Student"} <span style={{ color: "#52525b" }}>{student.lastName || ""}</span>
                            </div>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: 5 }}>
                                {[
                                    ["ID", student.studentCode || "—"],
                                    ["Class", `${student.class?.grade?.name || "—"} · ${student.class?.name || "—"}`],
                                    ["Gender", student.gender || "—"],
                                    ["Age", student.dob ? `${calculateAge(student.dob)}Y` : "—"],
                                    ["Enrolled", safeFormat(student.enrolledAt || student.createdAt, "MMM yyyy")],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <div style={{ fontSize: "5.5pt", color: "#71717a", letterSpacing: "0.15em", textTransform: "uppercase" }}>{label}</div>
                                        <div style={{ fontSize: "7.5pt", fontWeight: 700, color: "#e4e4e7" }}>{value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Overall badge */}
                        {overall && (
                            <div style={{ textAlign: "center", flexShrink: 0 }}>
                                <div style={{ width: 50, height: 50, borderRadius: 8, background: "#18181b", border: `1px solid ${overall.color}50`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                                    <span style={{ fontSize: "17pt", fontWeight: 900, color: overall.color, lineHeight: 1 }}>{overall.letter}</span>
                                    <span style={{ fontSize: "6pt", color: "#71717a" }}>{overallPct}%</span>
                                </div>
                                <div style={{ fontSize: "5.5pt", color: "#555", textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 2 }}>Overall</div>
                            </div>
                        )}

                        {/* Right stamps */}
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                            <div style={{ fontSize: "5.5pt", color: "#71717a", textTransform: "uppercase", letterSpacing: "0.12em" }}>{schoolName}</div>
                            <div style={{ fontSize: "6pt", fontWeight: 700, color: "#a1a1aa", marginTop: 2 }}>{safeFormat(now, "dd MMM yyyy")}</div>
                            <div style={{ marginTop: 4, display: "inline-block", padding: "1px 7px", background: "#22c55e15", border: "1px solid #22c55e40", borderRadius: 99, fontSize: "5pt", color: "#22c55e", letterSpacing: "0.15em", textTransform: "uppercase" }}>Confidential</div>
                        </div>
                    </div>

                    {/* ── STAT BAR ── */}
                    <div className="no-break" style={{ display: "flex", background: "#f5f5f5", border: "1px solid #e5e5e5", borderRadius: 6, marginBottom: "5mm" }}>
                        {[
                            ["Attendance", `${attendancePct}%`, `${attPresent}/${attTotal} days`],
                            ["Completeness", assignList.length > 0 ? `${Math.round((assignList.filter((a: any) => ['SUBMITTED', 'GRADED', 'LATE'].includes(a.status)).length / assignList.length) * 100)}%` : "100%", "Homework completion"],
                            ["Faculty Remarks", String(remarkList.length), "Written observations"],
                            ["Guardian", student.guardianName || "—", student.guardianPhone || ""],
                        ].map(([label, value, sub], i) => (
                            <div key={i} style={{ flex: 1, padding: "5px 10px", borderLeft: i > 0 ? "1px solid #e0e0e0" : "none" }}>
                                <div style={{ fontSize: "5.5pt", textTransform: "uppercase", letterSpacing: "0.15em", color: "#888" }}>{label}</div>
                                <div style={{ fontSize: "12pt", fontWeight: 900, color: "#111", lineHeight: 1.1 }}>{value}</div>
                                <div style={{ fontSize: "5.5pt", color: "#aaa" }}>{sub}</div>
                            </div>
                        ))}
                    </div>

                    {/* ── PERSONAL INFO ── */}
                    <div className="no-break" style={{ marginBottom: "5mm" }}>
                        <SectionHeader title="Personal Information" color="#22c55e" />
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "3px 16px" }}>
                            <F label="Full Name" value={fullName} />
                            <F label="Email" value={student.email || "—"} />
                            <F label="Date of Birth" value={safeFormat(student.dob, "dd MMM yyyy")} />
                            <F label="Address" value={student.address || "—"} />
                            <F label="Guardian" value={`${student.guardianName || "—"} (${student.guardianRelation || "Guardian"})`} />
                            <F label="Phone" value={`${student.guardianPhone || "—"}${student.secondaryPhone ? ` / ${student.secondaryPhone}` : ""}`} />
                        </div>
                    </div>

                    {/* ── ACADEMIC PERFORMANCE ── */}
                    <div style={{ marginBottom: "5mm" }}>
                        <SectionHeader title="Academic Performance" color="#3b82f6" />
                        {gradeList.length === 0 ? (
                            <p style={{ fontSize: "7.5pt", color: "#aaa", fontStyle: "italic" }}>No academic records available.</p>
                        ) : (
                            <>
                                {/* Subject summary */}
                                <div className="no-break" style={{ marginBottom: 8 }}>
                                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                        <thead>
                                            <tr>
                                                <th style={TH}>Subject</th>
                                                <th style={TH}>Count</th>
                                                <th style={{ ...TH, width: "40%" }}>Avg %</th>
                                                <th style={TH}>Grade</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Object.entries(bySubject).map(([subj, gs], i) => {
                                                const avg = Math.round(gs.reduce((acc: number, g: GradeRecord) => {
                                                    const scoreNum = typeof g.score === 'number' ? g.score : parseFloat(String(g.score || 0)) || 0;
                                                    const p = g.exam?.totalMarks ? (scoreNum / g.exam.totalMarks) * 100 : scoreNum;
                                                    return acc + p;
                                                }, 0) / (gs.length || 1));
                                                const g = getGrade(avg);
                                                return (
                                                    <tr key={subj} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                                                        <td style={{ ...TD, fontWeight: 700 }}>{subj}</td>
                                                        <td style={TD}>{gs.length}</td>
                                                        <td style={TD}>
                                                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                                                <div style={{ flex: 1, height: 4, background: "#e8e8e8", borderRadius: 2, overflow: "hidden" }}>
                                                                    <div style={{ width: `${avg}%`, height: "100%", background: g.color, borderRadius: 2 }} />
                                                                </div>
                                                                <span style={{ fontWeight: 700, minWidth: 28 }}>{avg}%</span>
                                                            </div>
                                                        </td>
                                                        <td style={{ ...TD, fontWeight: 900, color: g.color }}>{g.letter}</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Detailed records */}
                                <div style={{ fontSize: "6pt", textTransform: "uppercase", letterSpacing: "0.15em", color: "#999", marginBottom: 4 }}>Detailed Assessment Records</div>
                                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                    <thead>
                                        <tr>
                                            <th style={TH}>Assessment</th>
                                            <th style={TH}>Subject</th>
                                            <th style={TH}>Score</th>
                                            <th style={TH}>Max</th>
                                            <th style={TH}>%</th>
                                            <th style={TH}>Grade</th>
                                            <th style={TH}>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {gradeList.map((g, i) => {
                                            const scoreNum = typeof g.score === 'number' ? g.score : parseFloat(String(g.score || 0)) || 0;
                                            const pct = g.exam?.totalMarks ? Math.round((scoreNum / g.exam.totalMarks) * 100) : null;
                                            const gr = pct !== null ? getGrade(pct) : null;
                                            return (
                                                <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                                                    <td style={{ ...TD, fontWeight: 600 }}>{g.exam?.title || "Assessment"}</td>
                                                    <td style={TD}>{g.subject?.name || "Subject"}</td>
                                                    <td style={{ ...TD, fontWeight: 700 }}>{String(g.score ?? "—")}</td>
                                                    <td style={{ ...TD, color: "#888" }}>{g.exam?.totalMarks || "—"}</td>
                                                    <td style={{ ...TD, fontWeight: 700, color: gr?.color || "#111" }}>{pct !== null ? `${pct}%` : "—"}</td>
                                                    <td style={{ ...TD, fontWeight: 900, color: gr?.color || "#111" }}>{gr?.letter || "—"}</td>
                                                    <td style={{ ...TD, color: "#888" }}>{safeFormat(g.createdAt, "dd MMM yy")}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </>
                        )}
                    </div>

                    {/* ── HOMEWORK & PROJECTS ── */}
                    <div style={{ marginBottom: "5mm" }}>
                        <SectionHeader title="Formative Progress & Homework" color="#10b981" />
                        {assignList.length === 0 ? (
                            <p style={{ fontSize: "7.5pt", color: "#aaa", fontStyle: "italic" }}>No continuous assessment records available.</p>
                        ) : (
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr>
                                        <th style={TH}>Task/Assignment</th>
                                        <th style={TH}>Subject</th>
                                        <th style={TH}>Score</th>
                                        <th style={TH}>Status</th>
                                        <th style={TH}>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {assignList.map((a, i) => (
                                        <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                                            <td style={{ ...TD, fontWeight: 600 }}>{a.assignment?.title || "Assignment"}</td>
                                            <td style={TD}>{a.assignment?.subject?.name || "General"}</td>
                                            <td style={{ ...TD, fontWeight: 700 }}>
                                                {a.score !== null ? `${a.score}${a.assignment?.maxPoints ? ` / ${a.assignment.maxPoints}` : ''}` : '—'}
                                            </td>
                                            <td style={TD}>
                                                <span style={{ 
                                                    fontSize: "6pt", 
                                                    fontWeight: 900, 
                                                    padding: "1px 5px", 
                                                    borderRadius: 4,
                                                    background: a.status === 'GRADED' ? '#10b98115' : a.status === 'LATE' ? '#f59e0b15' : '#f4f4f5',
                                                    color: a.status === 'GRADED' ? '#10b981' : a.status === 'LATE' ? '#f59e0b' : '#71717a',
                                                    border: `1px solid ${a.status === 'GRADED' ? '#10b98130' : a.status === 'LATE' ? '#f59e0b30' : '#e4e4e7'}`,
                                                    textTransform: "uppercase"
                                                }}>
                                                    {a.status || 'PENDING'}
                                                </span>
                                            </td>
                                            <td style={{ ...TD, color: "#888" }}>{safeFormat(a.submittedAt, "dd MMM yy", "Pending")}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* ── ATTENDANCE ── */}
                    <div style={{ marginBottom: "5mm" }}>
                        <SectionHeader title="Attendance" color="#f59e0b" />
                        <div className="no-break" style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                            {([
                                ["Total", attTotal, "#111"],
                                ["Present", attPresent, "#22c55e"],
                                ["Absent", attAbsent, "#dc2626"],
                                ["Late", attLate, "#ea580c"],
                                ["Rate", `${attendancePct}%`, attendancePct >= 80 ? "#22c55e" : attendancePct >= 60 ? "#ca8a04" : "#dc2626"],
                            ] as [string, string | number, string][]).map(([lbl, val, col]) => (
                                <div key={lbl} style={{ flex: 1, padding: "6px 8px", background: "#f8f8f8", border: "1px solid #ebebeb", borderRadius: 6, textAlign: "center" }}>
                                    <div style={{ fontSize: "13pt", fontWeight: 900, color: col, lineHeight: 1 }}>{val}</div>
                                    <div style={{ fontSize: "5.5pt", textTransform: "uppercase", letterSpacing: "0.12em", color: "#999", marginTop: 2 }}>{lbl}</div>
                                </div>
                            ))}
                        </div>

                        {attHistory.length > 0 && (
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr>
                                        <th style={TH}>Date</th>
                                        <th style={TH}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {attHistory.map((rec: any, i: number) => (
                                        <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                                            <td style={TD}>{safeFormat(rec.date, "EEE, dd MMM yyyy")}</td>
                                            <td style={{ ...TD, fontWeight: 700, color: rec.status === "PRESENT" ? "#22c55e" : rec.status === "ABSENT" ? "#dc2626" : "#ea580c" }}>{rec.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* ── REMARKS ── */}
                    {remarkList.length > 0 && (
                        <div style={{ marginBottom: "5mm" }}>
                            <SectionHeader title="Faculty Remarks" color="#8b5cf6" />
                            {remarkList.map((r: any, i: number) => (
                                <div className="no-break" key={i} style={{ marginBottom: 5, padding: "5px 8px", background: "#fafafa", borderLeft: "3px solid #8b5cf650", borderRadius: "0 5px 5px 0" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                                        <span style={{ fontSize: "6.5pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#555" }}>{r.teacher?.name || "Faculty"}</span>
                                        <span style={{ fontSize: "6pt", color: "#aaa" }}>{safeFormat(r.createdAt, "dd MMM yyyy", "")}</span>
                                    </div>
                                    <p style={{ fontSize: "7.5pt", color: "#444", margin: 0, fontStyle: "italic" }}>&ldquo;{r.content}&rdquo;</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* ── FOOTER ── */}
                    <div style={{ marginTop: "6mm", paddingTop: "4mm", borderTop: "1px solid #e8e8e8", display: "flex", justifyContent: "space-between", fontSize: "6pt", color: "#bbb", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                        <span>{schoolName} · Official Academic Dossier · Confidential</span>
                        <span>Generated {safeFormat(now, "dd MMM yyyy, HH:mm")} · LUCY OS</span>
                    </div>
                </div>
            </div>
        );
    }
);

StudentDossierPrint.displayName = "StudentDossierPrint";

function SectionHeader({ title, color }: { title: string; color: string }) {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
            <div style={{ width: 3, height: 12, background: color, borderRadius: 2, flexShrink: 0 }} />
            <div style={{ fontSize: "6.5pt", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.2em", color: "#222" }}>{title}</div>
            <div style={{ flex: 1, height: 1, background: "#e8e8e8" }} />
        </div>
    );
}

function F({ label, value }: { label: string; value: string }) {
    return (
        <div style={{ marginBottom: 4 }}>
            <div style={{ fontSize: "5.5pt", textTransform: "uppercase", letterSpacing: "0.12em", color: "#999" }}>{label}</div>
            <div style={{ fontSize: "8pt", fontWeight: 600, color: "#1a1a1a" }}>{value}</div>
        </div>
    );
}
