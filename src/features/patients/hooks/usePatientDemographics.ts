import { useCountries, useCivilStatuses } from '@/features/catalogs'
import { useIntakeResponsesByPatient, useIntakeResponseDetail } from '@/features/intake-responses'
import type { Patient } from '../types'

const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase()
export function usePatientDemographics(patient: Patient) {
  const countries = useCountries()
  const statuses = useCivilStatuses()
  const responses = useIntakeResponsesByPatient(patient.id)
  const im1 = [...(responses.data ?? [])].sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))
    .find((item) => item.completed && /\bim\s*1\b|ingreso medico|ingreso médico/i.test(item.intakeName ?? ''))
  const detail = useIntakeResponseDetail(im1?.id ?? null)
  const questions = detail.data?.groups.flatMap((group) => group.questions) ?? []
  const answer = (pattern: RegExp) => {
    const question = questions.find((item) => pattern.test(normalize(item.text)))
    return question?.answer?.text || question?.options?.find((option) => question.answer?.selectedOptionIds.includes(option.id))?.text || ''
  }
  const sexAnswer = normalize(answer(/^sexo$/))
  const nationalityAnswer = answer(/^nacionalidad$/)
  const residenceAnswer = answer(/^pais de residencia/)
  const civilAnswer = answer(/estado civil/)
  const suggestions = {
    sex: sexAnswer === 'masculino' ? 'male' as const : sexAnswer === 'femenino' ? 'female' as const : undefined,
    occupation: answer(/ocupacion|profesion/),
    nationalityCountryId: nationalityAnswer ? countries.data?.find((country) => [country.name, country.nationalityName ?? ''].some((name) => normalize(name) === normalize(nationalityAnswer)))?.id : undefined,
    residenceCountryId: countries.data?.find((country) => normalize(country.name) === normalize(residenceAnswer))?.id,
    civilStatusId: statuses.data?.find((status) => normalize(status.name) === normalize(civilAnswer))?.id,
  }
  const values = {
    sex: patient.sex ?? suggestions.sex,
    occupation: patient.occupation ?? suggestions.occupation,
    nationalityCountryId: patient.nationalityCountryId ?? suggestions.nationalityCountryId,
    residenceCountryId: patient.residenceCountryId ?? suggestions.residenceCountryId,
    civilStatusId: patient.civilStatusId ?? suggestions.civilStatusId,
  }
  const nationality = countries.data?.find((country) => country.id === values.nationalityCountryId)
  return {
    values, suggestions, countries, statuses, im1,
    isLoading: countries.isLoading || statuses.isLoading || responses.isLoading || (!!im1 && detail.isLoading),
    isError: countries.isError || statuses.isError || responses.isError || detail.isError,
    error: countries.error ?? statuses.error ?? responses.error ?? detail.error,
    labels: {
      sex: values.sex === 'male' ? 'Masculino' : values.sex === 'female' ? 'Femenino' : '—',
      occupation: values.occupation || '—',
      nationality: (nationality?.nationalityName ?? nationality?.name ?? nationalityAnswer) || '—',
      residence: (countries.data?.find((country) => country.id === values.residenceCountryId)?.name ?? residenceAnswer) || '—',
      civilStatus: (statuses.data?.find((status) => status.id === values.civilStatusId)?.name ?? civilAnswer) || '—',
    },
  }
}
