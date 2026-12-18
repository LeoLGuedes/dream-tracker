import type { ApplicationStatus, RequirementStatus, Round } from './types'

export const ROUND_LABEL: Record<Round, string> = {
  ED: 'Early Decision',
  EA: 'Early Action',
  RD: 'Regular Decision',
}

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  planning: 'Em preparação',
  submitted: 'Enviada',
  accepted: 'Aceita',
  rejected: 'Recusada',
  waitlisted: 'Lista de espera',
}

export const REQUIREMENT_STATUS_LABEL: Record<RequirementStatus, string> = {
  pending: 'Pendente',
  in_progress: 'Em andamento',
  done: 'Concluído',
}

export const REQUIREMENT_TYPE_LABEL: Record<string, string> = {
  essay: 'Redação',
  recommendation: 'Carta de recomendação',
  test_score: 'Nota de teste',
  transcript: 'Histórico escolar',
  financial_docs: 'Documentos financeiros',
}
