import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Redirect,
  Req,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import type { Request } from 'express';

import { IResolveRedirectUseCase } from '../application/interfaces/use-cases/resolve-redirect.usecase.interface.js';
import { shortCodeSchema } from './schemas/short-code.schema.js';

/**
 * Handles short URL redirects at the root level.
 */
@Controller()
export class RedirectController {
  constructor(
    private readonly resolveRedirectUseCase: IResolveRedirectUseCase,
  ) {}

  /**
   * Resolves a short code and redirects to the long URL.
   * @param shortCode - The Base62-encoded short code from the URL path
   * @param req - The incoming request (for referrer, user agent, IP)
   * @returns 301 redirect with Location header
   */
  @Get(':shortCode')
  @Public()
  @HttpCode(HttpStatus.MOVED_PERMANENTLY)
  @Redirect()
  async redirect(
    @Param('shortCode', { schema: shortCodeSchema }) shortCode: string,
    @Req() req: Request,
  ): Promise<{ url: string; statusCode: number }> {
    const result = await this.resolveRedirectUseCase.execute({
      shortCode,
      referrer: (req.headers['referer'] as string) ?? null,
      userAgent: (req.headers['user-agent'] as string) ?? null,
      ipAddress: req.ip ?? null,
    });

    return { url: result.longUrl, statusCode: HttpStatus.MOVED_PERMANENTLY };
  }
}
