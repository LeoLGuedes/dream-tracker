import type {
    ApplicationWithRequirements,
    AtRiskApplication,
    Requirement,
    RequirementStatus,
} from './types'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`/api${path}`, init)
    if (!res.ok) {
        throw new Error(`Erro ${res.status} ao chamar ${path}`)
    }
    return res.json() as Promise<T>
}

export function fetchAtRisk(mentorId: number, windowDays = 14) {
    return request<AtRiskApplication[]>(
        `/mentors/${mentorId}/at-risk?window_days=${windowDays}`,
    )
}

export function fetchStudentApplications(studentId: number){
    return request<ApplicationWithRequirements[]>(`/students/${studentId}/applications`)
}

export function updateRequirementStatus(requirementId: number, status: RequirementStatus) {
    return request<Requirement>(`/requirements/${requirementId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
    })
}