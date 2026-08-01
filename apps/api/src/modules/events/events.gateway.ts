import { Logger } from '@nestjs/common';
import {
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';

function leagueRoom(leagueId: string): string {
  return `league:${leagueId}`;
}

/**
 * Real-Time Event System (bounded context #10, docs/02-domain-model.md). Fans out domain events
 * (injuries, line changes, transactions, ...) published by workers/* to connected clients scoped
 * to a league room — see docs/09-background-workers.md ("Event-driven triggering"). This gateway
 * only manages connections/rooms; it does not detect or compute events itself.
 */
@WebSocketGateway({ namespace: 'events', cors: true })
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(EventsGateway.name);

  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket): void {
    this.logger.debug(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.debug(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('league:join')
  handleJoinLeague(@ConnectedSocket() client: Socket, @MessageBody() leagueId: string): void {
    void client.join(leagueRoom(leagueId));
  }

  @SubscribeMessage('league:leave')
  handleLeaveLeague(@ConnectedSocket() client: Socket, @MessageBody() leagueId: string): void {
    void client.leave(leagueRoom(leagueId));
  }

  /** Called by whatever consumes the Redis pub/sub domain-event stream (wired in a later phase). */
  broadcastToLeague(leagueId: string, event: string, payload: unknown): void {
    this.server.to(leagueRoom(leagueId)).emit(event, payload);
  }
}
