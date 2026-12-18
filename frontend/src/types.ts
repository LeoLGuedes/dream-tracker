export type Round = 'ED' | 'EA' | 'RD'
export type RequirementStatus = 'pending' | 'in_progress' | 'done'
export type ApplicationStatus = 'planning' | 'submitted' | 'accepted' | 'rejected' | 'waitlisted'


export interface AtRiskApplication {
    application_id: number
    student_id: number
    student_name: string
    university_name: string
    round: Round
    deadline: string
    days_left: number
    pending_requirements: number
}



export interface Requirement {
    id: number
    application_id: number
    type: string
    description: string
    status: RequirementStatus
    due_date: string | null
}

export interface ApplicationWithRequirements {
    id: number
    university_name: string
    round: Round
    deadline: string
    status: ApplicationStatus
    days_left: number
    requirements: Requirement[]
}





