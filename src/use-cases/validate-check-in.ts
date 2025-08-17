import dayjs from 'dayjs'
import { LateCheckInValidationError } from '../errors/late-check-in-validation-error.ts'
import { ResourceNotFoundError } from '../errors/resource-not-found-error.ts'
import type { CheckIn } from '../generated/prisma/client.ts'
import type { CheckInsRepository } from '../repositories/check-ins-repository.ts'

interface ValidateCheckInUseCaseRequest {
  checkInId: string
}

interface ValidateCheckInUseCaseResponse {
  checkIn: CheckIn
}

export class ValidateCheckInUseCase {
  constructor(private readonly checkInsRepository: CheckInsRepository) {}

  async execute({
    checkInId,
  }: ValidateCheckInUseCaseRequest): Promise<ValidateCheckInUseCaseResponse> {
    const checkIn = await this.checkInsRepository.findById(checkInId)

    if (!checkIn) {
      throw new ResourceNotFoundError()
    }

    const distanceInMinutesFromCheckInCreation = dayjs(new Date()).diff(
      checkIn.created_at,
      'minutes'
    )

    if (distanceInMinutesFromCheckInCreation > 20) {
      throw new LateCheckInValidationError()
    }

    checkIn.validated_at = new Date() // Set the validated_at field to the current date

    await this.checkInsRepository.save(checkIn) // Save the updated check-in

    return {
      checkIn,
    }
  }
}
