import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ok, type ApiResponse, type LinkStatus } from '@url-shortener/shared';

import { ICreateLinkUseCase } from '../application/interfaces/use-cases/create-link.usecase.interface.js';
import { IGetLinksUseCase } from '../application/interfaces/use-cases/get-links.usecase.interface.js';
import { IGetLinkByIdUseCase } from '../application/interfaces/use-cases/get-link-by-id.usecase.interface.js';
import { IActivateLinkUseCase } from '../application/interfaces/use-cases/activate-link.usecase.interface.js';
import { IDeactivateLinkUseCase } from '../application/interfaces/use-cases/deactivate-link.usecase.interface.js';
import { IDeleteLinkUseCase } from '../application/interfaces/use-cases/delete-link.usecase.interface.js';
import type { CreateLinkOutput } from '../application/dtos/create-link.dto.js';
import type { GetLinksOutput } from '../application/dtos/get-links.dto.js';
import type { LinkDetailOutput } from '../application/dtos/get-link-by-id.dto.js';
import type { UpdateLinkStatusOutput } from '../application/dtos/update-link-status.dto.js';
import { createLinkSchema } from './schemas/create-link.schema.js';
import { getLinksSchema } from './schemas/get-links.schema.js';
import { getLinkByIdQuerySchema } from './schemas/get-link-by-id.schema.js';
import { linkIdSchema } from './schemas/link-id.schema.js';

/**
 * Handles URL shortening CRUD endpoints.
 */
@Controller('api/urls')
export class UrlController {
  constructor(
    private readonly createLinkUseCase: ICreateLinkUseCase,
    private readonly getLinksUseCase: IGetLinksUseCase,
    private readonly getLinkByIdUseCase: IGetLinkByIdUseCase,
    private readonly activateLinkUseCase: IActivateLinkUseCase,
    private readonly deactivateLinkUseCase: IDeactivateLinkUseCase,
    private readonly deleteLinkUseCase: IDeleteLinkUseCase,
  ) {}

  /**
   * Shortens a new URL.
   * @param userId - The authenticated user's ID (from JWT)
   * @param body - Long URL and optional expiration
   * @returns The created link with its short code and short URL
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser('id') userId: string,
    @Body({ schema: createLinkSchema }) body: { longUrl: string; expiresAt?: string },
  ): Promise<ApiResponse<CreateLinkOutput>> {
    const result = await this.createLinkUseCase.execute({ userId, ...body });
    return ok('URL shortened successfully', result);
  }

  /**
   * Lists all URLs for the authenticated user.
   * @param userId - The authenticated user's ID (from JWT)
   * @param query - Pagination and filter options
   * @returns Paginated list of links
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async list(
    @CurrentUser('id') userId: string,
    @Query({ schema: getLinksSchema }) query: { page: number; limit: number; status?: LinkStatus; search?: string },
  ): Promise<ApiResponse<GetLinksOutput>> {
    const result = await this.getLinksUseCase.execute({ userId, ...query });
    return ok('Links retrieved successfully', result);
  }

  /**
   * Gets details and analytics for a single URL.
   * @param userId - The authenticated user's ID (from JWT)
   * @param id - The link's database ID
   * @param query - Optional date range and granularity for analytics
   * @returns The link's details with analytics breakdown
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getById(
    @CurrentUser('id') userId: string,
    @Param('id', { schema: linkIdSchema }) id: string,
    @Query({ schema: getLinkByIdQuerySchema }) query: { from?: string; to?: string; granularity?: 'day' | 'hour' },
  ): Promise<ApiResponse<LinkDetailOutput>> {
    const result = await this.getLinkByIdUseCase.execute({ id, userId, ...query });
    return ok('Link retrieved successfully', result);
  }

  /**
   * Activates a deactivated URL.
   * @param userId - The authenticated user's ID (from JWT)
   * @param id - The link's database ID
   * @returns The updated link ID and status
   */
  @Patch(':id/activate')
  @HttpCode(HttpStatus.OK)
  async activate(
    @CurrentUser('id') userId: string,
    @Param('id', { schema: linkIdSchema }) id: string,
  ): Promise<ApiResponse<UpdateLinkStatusOutput>> {
    const result = await this.activateLinkUseCase.execute({ id, userId });
    return ok('Link activated successfully', result);
  }

  /**
   * Deactivates an active URL.
   * @param userId - The authenticated user's ID (from JWT)
   * @param id - The link's database ID
   * @returns The updated link ID and status
   */
  @Patch(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  async deactivate(
    @CurrentUser('id') userId: string,
    @Param('id', { schema: linkIdSchema }) id: string,
  ): Promise<ApiResponse<UpdateLinkStatusOutput>> {
    const result = await this.deactivateLinkUseCase.execute({ id, userId });
    return ok('Link deactivated successfully', result);
  }

  /**
   * Soft-deletes a URL.
   * @param userId - The authenticated user's ID (from JWT)
   * @param id - The link's database ID
   * @returns Success message
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(
    @CurrentUser('id') userId: string,
    @Param('id', { schema: linkIdSchema }) id: string,
  ): Promise<ApiResponse<never>> {
    await this.deleteLinkUseCase.execute({ id, userId });
    return ok('Link deleted successfully');
  }
}
