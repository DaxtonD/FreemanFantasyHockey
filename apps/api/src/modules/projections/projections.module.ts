import { Module } from '@nestjs/common';

/**
 * Bounded context #7 — Projection Engine: read API over player/category/weekly/draft/keeper
 * projections. Compute lives in packages/analytics and workers/projections; this module exposes
 * results. See docs/02-domain-model.md.
 * Implementation lands in docs/11-roadmap-mvp.md Phase 3.
 */
@Module({})
export class ProjectionsModule {}
