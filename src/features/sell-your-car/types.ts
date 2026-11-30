import type { FuelType, Transmission } from '@/features/vehicles/types'

export const saleOptions = [
  {
    value: 'direct',
    label: 'Sell directly to us',
    description: 'JOSTECAHAAN MOTORS considers buying your vehicle outright.',
  },
  {
    value: 'consignment',
    label: 'Offer on consignment',
    description: 'We consider listing and selling your vehicle on your behalf.',
  },
] as const
export type SaleOption = (typeof saleOptions)[number]['value']

/** Raw form values, exactly as typed (strings), before validation. */
export type SellFormValues = {
  saleOption: SaleOption | ''
  name: string
  phone: string
  email: string
  make: string
  model: string
  year: string
  mileageKm: string
  transmission: Transmission | ''
  fuelType: FuelType | ''
  askingPriceKsh: string
  description: string
  acceptedTerms: boolean
}

/** Clean, validated submission. This is the shape a future server endpoint will accept. */
export type SellRequest = {
  saleOption: SaleOption
  name: string
  /** Normalised to +254… */
  phone: string
  email: string | null
  make: string
  model: string
  year: number
  mileageKm: number
  transmission: Transmission
  fuelType: FuelType
  askingPriceKsh: number
  description: string | null
}

export const emptySellForm: SellFormValues = {
  saleOption: '',
  name: '',
  phone: '',
  email: '',
  make: '',
  model: '',
  year: '',
  mileageKm: '',
  transmission: '',
  fuelType: '',
  askingPriceKsh: '',
  description: '',
  acceptedTerms: false,
}
