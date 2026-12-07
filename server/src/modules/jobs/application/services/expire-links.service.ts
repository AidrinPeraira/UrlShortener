import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { IExpiredLinkRepository } from '../interfaces/repositories/expired-link-repository.interface.js';

/**
 * Scheduled job that deactivates expired links at midnight.
 */
@Injectable()
export class ExpireLinksService {
  private readonly logger = new Logger(ExpireLinksService.name);

  constructor(private readonly expiredLinkRepository: IExpiredLinkRepository) {}

  /** Runs every day at midnight UTC. */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleExpiredLinks(): Promise<void> {
    const count = await this.expiredLinkRepository.deactivateExpired();
    if (count > 0) {
      this.logger.log(`Deactivated ${count} expired link(s)`);
    }
  }
}
