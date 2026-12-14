import { ANTHROPOMETRY_PARAMS } from '@/features/anthropometry'
const keys = ['systolicBp', 'diastolicBp', 'heartRate', 'weightKg', 'bmi', 'fatMassPct', 'fatMassKg', 'leanMassKg', 'skeletalMuscleMassKg', 'appendicularLeanMassIndex', 'abdominalCircCm', 'gripRightKg', 'gripLeftKg']
export const SUMMARY_MEASUREMENT_PARAMS = keys.flatMap((key) => ANTHROPOMETRY_PARAMS.filter((param) => param.key === key))
